/* GoPlan API on Cloudflare Pages Functions + D1: the same routes, JSON and status codes as server.py (the reference
   implementation; see its docstring for the API). context.env.DB is the D1 binding (wrangler.toml). Every value that
   comes from a request reaches SQL as a bound parameter. Static files are not served from here: _routes.json (written
   by tools/build_cf.py) sends only /api/* to this function.

   D1 differs from server.py's SQLite in two ways that shape this file: each query is a network round trip (so the
   queries of one request go together in DB.batch, which D1 also runs as one transaction), and the free plan counts
   rows read and written per day (so a plan save rewrites only the plan_courses/plan_terms rows that changed; the rows
   that result are the ones server.py's index_plan writes, and catalog.js reads the number of plan_courses rows from
   the one-row plan_course_count table that two triggers keep exact, instead of counting every row on every page load:
   tools/d1_sql.py). plan_courses is only ever changed with DELETE and INSERT ... ON CONFLICT DO UPDATE, which fire
   those triggers exactly; never write it with INSERT OR REPLACE (a replace deletes without the delete trigger). */

const PLAN_KEYS = ["done", "inprog", "plan", "slots", "track", "off", "away", "host", "inters", "accountId"];
const PLAN_TYPES = { done: "dict", inprog: "list", plan: "dict", slots: "dict", off: "list", away: "dict", host: "dict", inters: "list" };
const AWAY_KINDS = ["intern", "bilateral", "isep", "pel"];
const COOKIE = "gp_session";
const MAX_BODY = 512 * 1024;
const JSON_TYPE = "application/json; charset=utf-8";

class BadRequest extends Error {} // server.py's ValueError: 400 {"error": message}

const isDict = v => v !== null && typeof v === "object" && !Array.isArray(v);
const get = (o, k) => (Object.hasOwn(o, k) ? o[k] : null); // Python's dict.get
// Python's `x or default`: None, False, 0, "", [] and {} are false there
const falsy = v => v === null || v === undefined || v === false || v === 0 || v === "" || (Array.isArray(v) ? !v.length : isDict(v) && !Object.keys(v).length);

// JSON as Python's json.dumps(ensure_ascii=False) writes it: ", " and ": " in API replies (compact in catalog.js,
// which is JSON.stringify's output for this data). A Map keeps its keys in insertion order, as a Python dict does.
function pyJson(v) {
  if (v instanceof Map) return "{" + [...v].map(([k, x]) => JSON.stringify(String(k)) + ": " + pyJson(x)).join(", ") + "}";
  if (Array.isArray(v)) return "[" + v.map(pyJson).join(", ") + "]";
  if (isDict(v)) return "{" + Object.entries(v).map(([k, x]) => JSON.stringify(k) + ": " + pyJson(x)).join(", ") + "}";
  return JSON.stringify(v === undefined ? null : v);
}

function reply(status, body, extra = {}) {
  return new Response(pyJson(body), { status, headers: { "Content-Type": JSON_TYPE, "Cache-Control": "no-store", ...extra } });
}

// ---------- accounts and sessions ----------
function staffName(email, name) { // "h.chakiri@aui.ma" -> "H. Chakiri"; "ah.mohammed@aui.ma" -> "A.H. Mohammed"
  if (name) return name;
  const local = email.split("@")[0];
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
  if (!local.includes(".")) return cap(local);
  const i = local.indexOf("."), ini = local.slice(0, i), fam = local.slice(i + 1);
  return [...ini.toUpperCase()].join(".") + ". " + cap(fam);
}

// server.py's user(): a staff row first, then a student row, for one email (here both in one query)
const USER_SQL = `SELECT st.email AS st_email, st.name AS st_name, st.role AS st_role, su.email AS su_email, su.name AS su_name,
  su.program_id, su.minor_id, su.year, su.created_at FROM (SELECT ? AS email) x
  LEFT JOIN staff st ON st.email = x.email LEFT JOIN students su ON su.email = x.email`;
function userOf(r) {
  if (!r) return null;
  if (r.st_email !== null) return { email: r.st_email, name: staffName(r.st_email, r.st_name), role: r.st_role };
  if (r.su_email !== null) return { email: r.su_email, name: r.su_name, role: "student", major: r.program_id, minor: r.minor_id, year: r.year, created: r.created_at };
  return null;
}
const userStmt = (DB, email) => DB.prepare(USER_SQL).bind((typeof email === "string" ? email : "").trim().toLowerCase());

// The first gp_session cookie with a value decides (as server.py): [token, user] or [null, null]
async function session(DB, request) {
  for (const part of (request.headers.get("Cookie") || "").split(";")) {
    const s = part.trim(), i = s.indexOf("=");
    const k = i < 0 ? s : s.slice(0, i), v = i < 0 ? "" : s.slice(i + 1);
    if (k === COOKIE && v) {
      const row = await DB.prepare(USER_SQL.replace("(SELECT ? AS email) x", "sessions x") + " WHERE x.token = ?").bind(v).first();
      return row ? [v, userOf(row)] : [null, null];
    }
  }
  return [null, null];
}

function newToken() { // secrets.token_urlsafe(24): 24 random bytes, base64url without padding
  const b = crypto.getRandomValues(new Uint8Array(24));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
const cookie = (value, maxAge, secure) => `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}` + (secure ? "; Secure" : "");

async function readBody(request) {
  if (Number(request.headers.get("Content-Length") || 0) > MAX_BODY) throw new BadRequest("too large");
  const bytes = await request.arrayBuffer();
  if (bytes.byteLength > MAX_BODY) throw new BadRequest("too large"); // a body sent without Content-Length
  if (!bytes.byteLength) return {};
  let data;
  try { data = JSON.parse(new TextDecoder().decode(bytes)); } catch (e) { throw new BadRequest(e.message); }
  if (!isDict(data)) throw new BadRequest("body"); // server.py has no answer for these (its handler fails)
  return data;
}

// ---------- catalog.js ----------
const group = (rows, key) => { const m = new Map(); for (const r of rows) { if (!m.has(r[key])) m.set(r[key], []); m.get(r[key]).push(r); } return m; };
const name3 = (en, fr, ar) => ({ en, fr: fr || en, ar: ar || en });

// Everything the app reads at start, as server.py's catalog() builds it, from one batch (one round trip to D1)
async function catalog(DB, me) {
  const q = sql => DB.prepare(sql);
  const stmts = [
    q("SELECT * FROM programs ORDER BY position"),
    q("SELECT * FROM requirements ORDER BY program_id, position, category"),
    q("SELECT * FROM courses ORDER BY program_id, position, code"),
    q("SELECT * FROM aliases ORDER BY program_id, old_code"),
    q("SELECT * FROM terms ORDER BY position"),
    q("SELECT * FROM minors ORDER BY position"),
    q("SELECT * FROM minor_exclusions ORDER BY minor_id, program_id"),
    q("SELECT * FROM minor_courses ORDER BY minor_id, position, code"),
    q("SELECT * FROM exchange_partners ORDER BY position"),
    q("SELECT * FROM approved_courses ORDER BY partner_id, position, code"),
    q("SELECT * FROM students ORDER BY listed DESC, email"),
    q("SELECT * FROM staff ORDER BY role DESC, email"),
    // plan_courses from its counter (1 row read), not COUNT(*) (one row read per plan row, ~14,700 per page load)
    q("SELECT (SELECT COUNT(*) FROM plans) AS plans, (SELECT n FROM plan_course_count WHERE id = 1) AS plan_courses"),
  ];
  const student = me && me.role === "student";
  if (student) stmts.push(q("SELECT program_id, state FROM plans WHERE email = ? ORDER BY program_id").bind(me.email));
  const [programs, requirements, courses, aliases, terms, minors, exclusions, minorCourses, partners, approved, students, staff, counts, plans] =
    (await DB.batch(stmts)).map(r => r.results);
  const reqBy = group(requirements, "program_id"), coursesBy = group(courses, "program_id"), aliasesBy = group(aliases, "program_id");
  const exclBy = group(exclusions, "minor_id"), mcBy = group(minorCourses, "minor_id"), apBy = group(approved, "partner_id");
  const out = { source: "sqlite", programs: {}, majors: [], terms: [], minors: [], exchange: { programs: {} }, students: [], staff: [], me, plans: {} };
  for (const p of programs) {
    const req = {}, labels = {};
    for (const r of reqBy.get(p.id) || []) {
      req[r.category] = r.sch;
      if (r.label_en) labels[r.category] = name3(r.label_en, r.label_fr, r.label_ar);
    }
    const list = (coursesBy.get(p.id) || []).map(c => {
      const course = { code: c.code, title: c.title, cr: c.credits, cat: c.category };
      if (c.offered) course.offered = c.offered;
      if (c.placeholder) course.placeholder = true;
      for (const key of ["req", "coreq", "rules"]) if (c[key]) course[key] = JSON.parse(c[key]);
      return course;
    });
    out.programs[p.id] = {
      programLabel: p.label_en ? name3(p.label_en, p.label_fr, p.label_ar) : null,
      catalog: p.catalog, maxClass: p.max_class, minClass: p.min_class, juniorSCH: p.junior_sch,
      requirements: req, catLabels: labels, courses: list,
      aliases: Object.fromEntries((aliasesBy.get(p.id) || []).map(a => [a.old_code, a.code])),
    };
    out.majors.push({ id: p.id, short: p.short, degree: p.degree, name: name3(p.name_en, p.name_fr, p.name_ar) });
  }
  for (const t of terms) {
    const term = { id: t.id, season: t.season, year: t.year };
    if (t.part) term.part = t.part;
    if (t.is_current) term.current = true;
    out.terms.push(term);
  }
  for (const m of minors) out.minors.push({
    id: m.id, sch: m.sch, school: m.school, name: name3(m.name_en, m.name_fr, m.name_ar),
    notFor: (exclBy.get(m.id) || []).map(r => r.program_id),
    courses: (mcBy.get(m.id) || []).map(c => Object.assign({ code: c.code, title: c.title, cr: c.credits }, c.req ? { req: JSON.parse(c.req) } : {})),
  });
  for (const x of partners) (out.exchange.programs[x.program] = out.exchange.programs[x.program] || []).push({
    id: x.id, name: x.name, city: x.city, country: x.country, lang: x.lang,
    courses: (apBy.get(x.id) || []).map(a => ({ code: a.code, host: a.host_course })),
  });
  out.students = students.map(s => ({ email: s.email, name: s.name, major: s.program_id, minor: s.minor_id, year: s.year, listed: s.listed }));
  out.staff = staff.map(s => ({ email: s.email, role: s.role, name: staffName(s.email, s.name) }));
  if (student) out.plans = Object.fromEntries(plans.map(r => [r.program_id, JSON.parse(r.state)]));
  // students, courses and exchange_partners are counted from the rows read above (same transaction, no second read)
  out.counts = { students: students.length, courses: courses.length, plans: counts[0].plans, plan_courses: counts[0].plan_courses, exchange_partners: partners.length };
  return out;
}

// ---------- University view ----------
async function university(DB, major, a, b) {
  const where = major === "all" ? "" : " AND s.program_id = ?", args = major === "all" ? [] : [major];
  const [students, demand, away, minClass] = (await DB.batch([
    DB.prepare("SELECT COUNT(*) AS n FROM students s WHERE 1 = 1" + where).bind(...args),
    DB.prepare(`SELECT pc.code AS code, MIN(c.title) AS title, SUM(pc.term = ?) AS a, SUM(pc.term = ?) AS b
      FROM plan_courses pc
      JOIN students s ON s.email = pc.email AND s.program_id = pc.program_id
      LEFT JOIN courses c ON c.program_id = pc.program_id AND c.code = pc.code
      WHERE pc.status = 'planned' AND pc.term IN (?, ?)${where}
      GROUP BY pc.code`).bind(a, b, a, b, ...args),
    DB.prepare(`SELECT pt.term AS term, pt.kind AS kind, COUNT(*) AS n
      FROM plan_terms pt JOIN students s ON s.email = pt.email AND s.program_id = pt.program_id
      WHERE pt.term IN (?, ?)${where} GROUP BY pt.term, pt.kind`).bind(a, b, ...args),
    DB.prepare("SELECT MIN(min_class) AS n FROM programs"),
  ])).map(r => r.results);
  const awayBy = new Map([[a, {}], [b, {}]]);
  for (const r of away) awayBy.get(r.term)[r.kind] = r.n;
  return { major, a, b, students: students[0].n, minClass: minClass[0].n || 15,
    demand: demand.map(r => ({ code: r.code, title: r.title || r.code, a: r.a || 0, b: r.b || 0 })), away: awayBy };
}

// ---------- plans ----------
function cleanState(state) { // only the planner's own keys, with the expected types
  if (!isDict(state)) throw new BadRequest("state");
  const out = {};
  for (const k of PLAN_KEYS) if (Object.hasOwn(state, k)) out[k] = state[k];
  for (const [k, t] of Object.entries(PLAN_TYPES)) if (k in out && !(t === "dict" ? isDict(out[k]) : Array.isArray(out[k]))) throw new BadRequest(k);
  return out;
}

// A JSON value as SQLite stores it in a TEXT column (server.py binds it as it is; numbers become text there too)
function text(v, nullable) {
  if (typeof v === "string") return v;
  if (typeof v === "number" && Number.isFinite(v)) return String(v);
  if (typeof v === "boolean") return v ? "1" : "0";
  if (nullable && v === null) return null;
  throw new BadRequest("state"); // server.py fails on these (unhashable or NULL codes)
}
// Python's `for x in (v or [])` over a JSON value: a list's items, a string's characters, a dict's keys
function items(v) {
  if (falsy(v)) return [];
  if (Array.isArray(v)) return v;
  if (typeof v === "string") return [...v];
  if (isDict(v)) return Object.keys(v);
  throw new BadRequest("state");
}

// server.py's index_plan: the plan as rows (plan_courses: code -> [term, status]; plan_terms: term -> [kind, partner])
function planRows(state, termIds, current) {
  const courses = new Map(), offTerms = new Map();
  for (const [code, term] of Object.entries(state.done || {})) courses.set(code, [termIds.has(term) ? term : null, "done"]);
  for (const code of items(state.inprog)) { const k = text(code); if (!courses.has(k)) courses.set(k, [current, "now"]); }
  for (const [term, codes] of Object.entries(state.plan || {}))
    if (termIds.has(term)) for (const code of items(codes)) { const k = text(code); if (!courses.has(k)) courses.set(k, [term, "planned"]); }
  const away = isDict(state.away) ? state.away : {}, host = isDict(state.host) ? state.host : {};
  for (const t of items(state.off)) if (termIds.has(t)) {
    const kind = Object.hasOwn(away, t) && AWAY_KINDS.includes(away[t]) ? away[t] : "off";
    offTerms.set(t, [kind, Object.hasOwn(host, t) ? text(host[t], true) : null]);
  }
  return { courses: [...courses].map(([code, [term, status]]) => [code, term, status]), terms: [...offTerms].map(([t, [kind, partner]]) => [t, kind, partner]) };
}

// Upsert plans and bring plan_courses/plan_terms to exactly planRows(), in one transaction. Rows that are already
// right are left alone (no rows written for them), which is what keeps a save cheap on D1's free plan.
function savePlanStmts(DB, email, program, stateText, rows) {
  const c = JSON.stringify(rows.courses), t = JSON.stringify(rows.terms);
  return [
    DB.prepare(`INSERT INTO plans (email, program_id, state, updated_at) VALUES (?, ?, ?, datetime('now'))
      ON CONFLICT (email, program_id) DO UPDATE SET state = excluded.state, updated_at = excluded.updated_at`).bind(email, program, stateText),
    DB.prepare(`DELETE FROM plan_courses WHERE email = ?1 AND program_id = ?2
      AND code NOT IN (SELECT json_extract(value, '$[0]') FROM json_each(?3))`).bind(email, program, c),
    DB.prepare(`INSERT INTO plan_courses (email, program_id, code, term, status)
      SELECT ?1, ?2, json_extract(value, '$[0]'), json_extract(value, '$[1]'), json_extract(value, '$[2]') FROM json_each(?3) WHERE true
      ON CONFLICT (email, program_id, code) DO UPDATE SET term = excluded.term, status = excluded.status
      WHERE plan_courses.term IS NOT excluded.term OR plan_courses.status IS NOT excluded.status`).bind(email, program, c),
    DB.prepare(`DELETE FROM plan_terms WHERE email = ?1 AND program_id = ?2
      AND term NOT IN (SELECT json_extract(value, '$[0]') FROM json_each(?3))`).bind(email, program, t),
    DB.prepare(`INSERT INTO plan_terms (email, program_id, term, kind, partner_id)
      SELECT ?1, ?2, json_extract(value, '$[0]'), json_extract(value, '$[1]'), json_extract(value, '$[2]') FROM json_each(?3) WHERE true
      ON CONFLICT (email, program_id, term) DO UPDATE SET kind = excluded.kind, partner_id = excluded.partner_id
      WHERE plan_terms.kind IS NOT excluded.kind OR plan_terms.partner_id IS NOT excluded.partner_id`).bind(email, program, t),
  ];
}
const termsStmts = DB => [DB.prepare("SELECT id FROM terms"), DB.prepare("SELECT id FROM terms WHERE is_current = 1")];
const termsOf = (all, cur) => [new Set(all.results.map(r => r.id)), cur.results.length ? cur.results[0].id : null];

// ---------- routes (in server.py's order, so every request gets server.py's status code) ----------
async function api(request, DB, url) {
  const method = request.method, path = url.pathname;
  const q = new Map(); // dict(urllib.parse.parse_qsl(query)): blank values dropped, the last value of a key wins
  for (const [k, v] of url.searchParams) if (v !== "") q.set(k, v);
  const [token, me] = await session(DB, request);
  if (method === "GET" && path.endsWith("/api/catalog.js"))
    return new Response("window.GP_DB = " + JSON.stringify(await catalog(DB, me)) + ";\n",
      { headers: { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "no-store" } });
  const secure = url.protocol === "https:";
  if (method === "POST" && path.endsWith("/api/login")) {
    const u = userOf(await userStmt(DB, get(await readBody(request), "email")).first());
    if (!u) return reply(404, { error: "unknown" });
    const tok = newToken();
    await DB.prepare("INSERT INTO sessions (token, email) VALUES (?, ?)").bind(tok, u.email).run();
    return reply(200, { me: u }, { "Set-Cookie": cookie(tok, 2592000, secure) });
  }
  if (method === "POST" && path.endsWith("/api/logout")) {
    if (token) await DB.prepare("DELETE FROM sessions WHERE token = ?").bind(token).run();
    return reply(200, { ok: true }, { "Set-Cookie": cookie("", 0, secure) });
  }
  if (!me) return reply(401, { error: "signin" });
  if (method === "GET" && path.endsWith("/api/university")) {
    if (me.role !== "faculty" && me.role !== "admin") return reply(403, { error: "faculty only" });
    const major = q.has("major") ? q.get("major") : "all";
    if (major !== "all" && !(await DB.prepare("SELECT 1 FROM programs WHERE id = ?").bind(major).first())) return reply(400, { error: "major" });
    return reply(200, await university(DB, major, q.has("a") ? q.get("a") : "F27", q.has("b") ? q.get("b") : "S28"));
  }
  if (me.role !== "student") return reply(403, { error: "students only" });
  const data = method === "PUT" || method === "POST" ? await readBody(request) : {};
  if (method === "PUT" && path.endsWith("/api/plan")) {
    const major = get(data, "major");
    const [prog, all, cur] = await DB.batch([DB.prepare("SELECT 1 FROM programs WHERE id = ?").bind(typeof major === "string" ? major : null), ...termsStmts(DB)]);
    if (!prog.results.length) return reply(400, { error: "major" });
    const state = cleanState(get(data, "state"));
    const rows = planRows(state, ...termsOf(all, cur));
    await DB.batch(savePlanStmts(DB, me.email, major, pyJson(state), rows)); // stored as server.py's json.dumps writes it
    return reply(200, { ok: true });
  }
  if (method === "POST" && path.endsWith("/api/plan/reset")) {
    const major = get(data, "major");
    const [seed, all, cur] = await DB.batch([
      DB.prepare("SELECT state FROM seed_plans WHERE email = ? AND program_id = ?").bind(me.email, typeof major === "string" ? major : null), ...termsStmts(DB)]);
    if (!seed.results.length) return reply(404, { error: "no seed" });
    const seedText = seed.results[0].state, state = JSON.parse(seedText);
    await DB.batch(savePlanStmts(DB, me.email, major, seedText, planRows(state, ...termsOf(all, cur))));
    return reply(200, { state });
  }
  if (method === "PUT" && path.endsWith("/api/me")) {
    const major = get(data, "major"), minor = get(data, "minor");
    const [prog, min] = await DB.batch([
      DB.prepare("SELECT 1 FROM programs WHERE id = ?").bind(typeof major === "string" ? major : null),
      DB.prepare("SELECT EXISTS (SELECT 1 FROM minors WHERE id = ?1) AS known, EXISTS (SELECT 1 FROM minor_exclusions WHERE minor_id = ?1 AND program_id = ?2) AS excluded")
        .bind(typeof minor === "string" ? minor : null, typeof major === "string" ? major : null),
    ]);
    if (!prog.results.length) return reply(400, { error: "major" });
    if (minor !== null && (!min.results[0].known || min.results[0].excluded)) return reply(400, { error: "minor" });
    const [, u] = await DB.batch([
      DB.prepare("UPDATE students SET program_id = ?, minor_id = ? WHERE email = ?").bind(major, minor, me.email),
      userStmt(DB, me.email),
    ]);
    return reply(200, { me: userOf(u.results[0]) });
  }
  return reply(404, { error: "not found" });
}

export async function onRequest({ request, env }) {
  const method = request.method;
  if (method === "HEAD") return new Response(null, { status: 405, headers: { "Cache-Control": "no-store" } }); // as server.py
  if (!["GET", "POST", "PUT"].includes(method)) return reply(501, { error: "unsupported method" }); // as server.py (501)
  try {
    return await api(request, env.DB, new URL(request.url));
  } catch (e) {
    if (e instanceof BadRequest) return reply(400, { error: e.message });
    console.error("GoPlan API:", e && e.stack || e);
    return reply(500, { error: "server" });
  }
}
