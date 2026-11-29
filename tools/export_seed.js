#!/usr/bin/env node
/* GoPlan: writes data/seed.sql, the rows of data/schema.sql, from the app's JavaScript data files.
   Usage (from anywhere): node tools/export_seed.js [output.sql]   (default: data/seed.sql). No dependencies.
   - Catalogs, minors, exchange partners and staff come from the data files, loaded with node's vm module into a fake
     browser window in index.html's order (config.js ... rules.js, accounts.js).
   - Students: the 48 test accounts of students.js (listed = 1) plus generated ones (listed = 0): 100 per major,
     25 per academic year. Names, minors and semesters away come from a seeded random generator: same file every run.
   - Each student's plan state comes from accounts.js (GPAccount.generate, history + plan up to the on-time graduation
     Spring), run in a context loaded for that student's major, year and minor: the generator reads the active catalog,
     the first term, the minor's courses and the rules from the globals of the context it was loaded in.
   - Every state is checked with rules.js (GPRules.evaluate) before anything is written; any problem stops the export. */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.resolve(process.argv[2] || path.join(ROOT, "data", "seed.sql"));
const FILES = ["config.js", "data.js", "programs/bscsc.js", "programs/common.js", "programs/bsems.js", "programs/bsrese.js",
  "programs/bsge.js", "minors.js", "students.js", "majors.js", "i18n.js", "exchange.js", "rules.js", "accounts.js"];
const SRC = Object.fromEntries(FILES.map(f => [f, fs.readFileSync(path.join(ROOT, f), "utf8")]));
const PER_YEAR = 25;                       // students per major and academic year
const AWAY = { off: 0.04, exchange: 0.05, intern: 0.03 };   // share of all students with one semester away
const EXCHANGE_MIX = { bilateral: 0.55, isep: 0.30, pel: 0.15 };
const AWAY_TERMS = ["F27", "S28"];         // the two semesters the University view shows

/* ---------- Fake browser window ---------- */
function storage(init) {
  const m = new Map(Object.entries(init || {}));
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => void m.set(k, String(v)), removeItem: k => void m.delete(k),
    key: i => [...m.keys()][i] ?? null, clear: () => m.clear(), get length() { return m.size; } };
}
// major: localStorage "goplan-major"; account: localStorage "goplan-account" (null: nobody signed in)
function load(major, account) {
  const ls = { "goplan-major": major };
  if (account) ls["goplan-account"] = JSON.stringify(account);
  const win = { location: { origin: "http://localhost", pathname: "/index.html", hash: "", search: "" }, navigator: { language: "en" },
    localStorage: storage(ls), sessionStorage: storage(), console };
  win.window = win; win.self = win;
  const ctx = vm.createContext(win);
  for (const f of FILES) vm.runInContext(SRC[f], ctx, { filename: f });
  if (win.GP_MAJOR !== major) throw new Error(`majors.js picked ${win.GP_MAJOR} instead of ${major}`);
  return win;
}
const copy = x => JSON.parse(JSON.stringify(x)); // also moves objects out of the vm context

/* ---------- Seeded random numbers (the same generator as accounts.js) ---------- */
const hash = s => { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const shuffle = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- Tables ---------- */
const COLS = {
  programs: ["id", "short", "name_en", "name_fr", "name_ar", "degree", "label_en", "label_fr", "label_ar", "catalog", "max_class", "min_class", "junior_sch", "position"],
  requirements: ["program_id", "category", "sch", "position", "label_en", "label_fr", "label_ar"],
  courses: ["program_id", "code", "title", "credits", "category", "offered", "placeholder", "req", "coreq", "rules", "position"],
  prerequisites: ["program_id", "course", "requires", "kind", "grp"],
  aliases: ["program_id", "old_code", "code"],
  terms: ["id", "season", "part", "year", "position", "is_current"],
  minors: ["id", "name_en", "name_fr", "name_ar", "school", "sch", "position"],
  minor_courses: ["minor_id", "code", "title", "credits", "req", "position"],
  minor_exclusions: ["minor_id", "program_id"],
  exchange_partners: ["id", "program", "name", "city", "country", "lang", "position"],
  approved_courses: ["partner_id", "code", "host_course", "position"],
  staff: ["email", "name", "role"],
  students: ["email", "name", "program_id", "minor_id", "year", "listed"],
  plans: ["email", "program_id", "state"],
  seed_plans: ["email", "program_id", "state"]
};
const T = Object.fromEntries(Object.keys(COLS).map(k => [k, []]));
const json = v => (v === undefined || v === null ? null : JSON.stringify(v));
const blank = v => (v === undefined || v === null || v === "" ? null : v);

/* ---------- Catalogs ---------- */
const base = load("BSCSC", null);
const MAJORS = base.GP_MAJORS.map(m => m.id);
const TERMS = copy(base.GP_DATA.terms);
const CUR = TERMS.findIndex(t => t.current), TINDEX = Object.fromEntries(TERMS.map((t, i) => [t.id, i]));
const CATALOG = {};

function prereqRows(program, c) {
  const rows = [], seen = new Set();
  const add = (requires, kind, grp) => { const k = requires + "|" + kind + "|" + grp; if (!seen.has(k)) { seen.add(k); rows.push([program, c.code, requires, kind, grp]); } };
  let g = 0;
  const walk = e => {
    if (!e) return;
    if (typeof e === "string") return add(e, "prereq", 0);
    if (Array.isArray(e)) return e.forEach(walk);
    if (e.any) {
      const grp = ++g;
      for (const x of e.any) {
        if (typeof x !== "string") throw new Error(`${program} ${c.code}: a condition inside "any" can't be a prerequisite row: ${JSON.stringify(x)}`);
        add(x, "one_of", grp);
      }
    }
    // {cls} (classification) and {text} conditions stay in courses.req only
  };
  walk(c.req);
  (c.coreq || []).forEach(q => add(q, "coreq", 0));
  return rows;
}

MAJORS.forEach((major, pi) => {
  const w = major === "BSCSC" ? base : load(major, null), D = w.GP_DATA, P = w.GP_PROGRAMS[major] || {};
  const M = w.GP_MAJORS.find(m => m.id === major);
  if (JSON.stringify(D.terms) !== JSON.stringify(TERMS)) throw new Error(`${major}: its semester list differs from data.js`);
  const cat = /Catalog (\d{4}-\d{4})/.exec(P.title || "");
  if (!cat) throw new Error(`${major}: no catalog years in its chart title`);
  CATALOG[major] = cat[1];
  T.programs.push([major, M.short, M.name.en, M.name.fr, M.name.ar, M.degree, D.programLabel.en, D.programLabel.fr, D.programLabel.ar,
    cat[1], D.maxClass ?? 18, D.minClass ?? 15, D.juniorSCH ?? 60, pi]);
  // Signed out, majors.js adds no minor to EMS, RESE and GE; BSCSC's required minor keeps its "min" row
  Object.entries(D.requirements).forEach(([k, sch], i) => {
    const L = (D.catLabels || {})[k] || {};
    T.requirements.push([major, k, sch, i, L.en ?? null, L.fr ?? null, L.ar ?? null]);
  });
  const own = D.courses.filter(c => c.cat !== "min" && !c.outside); // minor courses go to minor_courses
  own.forEach((c, i) => {
    T.courses.push([major, c.code, c.title, c.cr, c.cat, Array.isArray(c.offered) ? c.offered.join("") : blank(c.offered), c.placeholder ? 1 : 0,
      json(c.req), json(c.coreq), json(c.rules), i]);
    T.prerequisites.push(...prereqRows(major, c));
  });
  for (const [oldCode, code] of Object.entries(P.aliases || {})) T.aliases.push([major, oldCode, code]);
});
TERMS.forEach((t, i) => T.terms.push([t.id, t.season, t.part ?? null, t.year, i, t.current ? 1 : 0]));
const MINORS = copy(base.GP_MINORS);
MINORS.forEach((m, i) => {
  T.minors.push([m.id, m.name.en, m.name.fr, m.name.ar, m.school ?? null, m.sch || 15, i]);
  m.courses.forEach((c, j) => T.minor_courses.push([m.id, c.code, c.title, c.cr, json(c.req), j]));
  (m.notFor || []).forEach(p => T.minor_exclusions.push([m.id, p]));
});
const EXCHANGE = copy(base.GP_EXCHANGE.programs);
let pp = 0;
for (const [program, partners] of Object.entries(EXCHANGE)) for (const p of partners) {
  T.exchange_partners.push([p.id, program, p.name, blank(p.city), blank(p.country), blank(p.lang), pp++]);
  p.courses.forEach((c, j) => T.approved_courses.push([p.id, c.code, c.host, j]));
}
const STAFF = base.GP_STAFF.map(s => ({ email: s.email.toLowerCase(), name: s.name || null, role: s.role }));
STAFF.forEach(s => T.staff.push([s.email, s.name, s.role]));

/* ---------- Students ---------- */
// First names: tests-core/scripts/genstudents.js. Family names: its list and more common Moroccan ones.
const FEMALE = ["Salma", "Imane", "Kenza", "Hiba", "Nada", "Ghita", "Meryem", "Aya", "Rania", "Khadija", "Yasmine", "Lina", "Sara", "Zineb", "Houda", "Oumaima", "Douae", "Chaimae", "Basma", "Nisrine", "Hajar", "Asmae", "Wiam", "Manal"];
const MALE = ["Yassine", "Omar", "Hamza", "Mehdi", "Anas", "Ayoub", "Othmane", "Ilyas", "Reda", "Zakaria", "Amine", "Youssef", "Adam", "Karim", "Badr", "Ismail", "Hicham", "Soufiane", "Taha", "Nabil", "Walid", "Saad", "Marouane", "Achraf"];
const FAMILY = ["Benali", "El Idrissi", "Alaoui", "Bennani", "Tazi", "Berrada", "Chraibi", "El Fassi", "Lahlou", "Benjelloun", "Amrani", "Ouazzani", "Kettani", "Sqalli", "Lamrani", "Bouzidi", "Naciri", "Filali", "Rachidi", "Zniber", "El Mansouri", "Haddaoui", "Benkirane", "Tahiri", "Squalli", "Belkadi", "Ait Taleb", "Ouali", "Moussaoui", "El Amrani", "Cherkaoui", "Bensouda",
  "Alami", "Benchekroun", "Benhaddou", "Benmoussa", "Bennis", "Benslimane", "Bouazza", "Bouchikhi", "Chami", "Chaoui", "Cherradi", "Daoudi", "Doukkali", "El Ghazi", "El Hachimi", "El Kadiri", "El Khattabi", "El Malki", "Ennaji", "Essaidi", "Fikri", "Ghazali", "Guessous", "Hassani", "Jaidi", "Kabbaj", "Laraki", "Lazrak", "Marzouki", "Mekouar", "Meziane", "Mouline", "Naji", "Nejjar", "Ouahbi", "Raissouni", "Rifai", "Sabri", "Saidi", "Sebti", "Semlali", "Slaoui", "Tadlaoui", "Talbi", "Tijani", "Tounsi", "Wahbi", "Yacoubi", "Zahiri", "Zemmouri", "Zerouali",
  "Amzil", "Azzouzi", "Belhaj", "Benyahia", "Bouabid", "Chakir", "Chentoufi", "El Ouardi", "Ghanem", "Jebbari", "Karimi", "Lamrini", "Mrabet", "Nouri", "Rahmouni", "Sahraoui", "Touzani", "Yousfi", "Zaidi", "Belghiti", "Boukili", "Messaoudi", "Mokhtari", "Oubaha", "Benaïssa", "Lyoussi", "Hamdouchi", "Ait Lahcen", "Benbrahim", "Bensaid", "Akesbi", "Bennouna", "Chafik", "Jabri"];
// Full names of well-known people are never generated
const AVOID = new Set(["Youssef Amrani", "Karim Tazi", "Mehdi Bennani", "Omar Berrada", "Othmane Benjelloun", "Hicham Lahlou", "Hicham Alaoui", "Ismail Alaoui", "Zakaria Moussaoui", "Omar Kabbaj", "Yassine El Mansouri"]);
const plain = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z]/g, "");

const LISTED = base.GP_STUDENTS.map(s => ({ email: s.email.toLowerCase(), name: s.name, major: s.major, minor: s.minor || null, year: s.year, listed: 1 }));
const r = rng(hash("goplan-seed|students"));
const pick = a => a[Math.floor(r() * a.length)];
const taken = new Set([...STAFF.map(s => s.email), ...LISTED.map(s => s.email)]), names = new Set(LISTED.map(s => s.name));
function newStudent() {
  for (;;) {
    const first = r() < 0.5 ? pick(FEMALE) : pick(MALE), family = pick(FAMILY), name = first + " " + family;
    if (names.has(name) || AVOID.has(name)) continue;
    const f = plain(first), l = plain(family);
    let email = null; // first initial + family name; one more letter of the first name while the address is taken
    for (let k = 1; k <= f.length && !email; k++) if (!taken.has(f.slice(0, k) + "." + l + "@aui.ma")) email = f.slice(0, k) + "." + l + "@aui.ma";
    if (!email) continue;
    names.add(name); taken.add(email);
    return { email, name };
  }
}
const GENERATED = [];
for (const major of MAJORS) for (const year of [1, 2, 3, 4]) {
  const have = LISTED.filter(s => s.major === major && s.year === year).length;
  if (have > PER_YEAR) throw new Error(`students.js has ${have} ${major} students in year ${year}`);
  for (let i = have; i < PER_YEAR; i++) GENERATED.push({ ...newStudent(), major, year, minor: null, listed: 0 });
}
// Minors: every BSCSC student has one (half of them Business); 40% of the others, spread evenly over the minors open to them
const split = (n, ids, out) => ids.forEach((id, i) => { out[id] = (out[id] || 0) + Math.floor(n / ids.length) + (i < n % ids.length ? 1 : 0); });
for (const major of MAJORS) {
  const open = MINORS.filter(m => !(m.notFor || []).includes(major)).map(m => m.id);
  const required = (base.GP_MAJOR_DATA[major].requirements.min || 0) > 0;
  const all = [...LISTED, ...GENERATED].filter(s => s.major === major), fresh = GENERATED.filter(s => s.major === major);
  const target = {};
  if (required) { target.BUS = Math.round(all.length / 2); split(all.length - target.BUS, open.filter(id => id !== "BUS"), target); }
  else split(Math.round(all.length * 0.4), open, target);
  const pool = [];
  for (const id of open) for (let i = LISTED.filter(s => s.major === major && s.minor === id).length; i < (target[id] || 0); i++) pool.push(id);
  if (pool.length > fresh.length || (required && pool.length < fresh.length)) throw new Error(`${major}: minor quotas don't fit`);
  while (pool.length < fresh.length) pool.push(null);
  shuffle(pool, r).forEach((id, i) => { fresh[i].minor = id; });
}
GENERATED.sort((a, b) => a.email.localeCompare(b.email));
const STUDENTS = [...LISTED, ...GENERATED];
const onTime = s => "S" + String(2027 - s.year + 4).slice(2); // year 1 started in Fall 2026: on time in Spring 2030

// Semesters away (F27 or S28, inside the student's plan): exact shares of all students, drawn among those who can
const ra = rng(hash("goplan-seed|away"));
const awayOf = new Map();
{
  const can = s => AWAY_TERMS.filter(t => TINDEX[t] > CUR && TINDEX[t] <= TINDEX[onTime(s)]);
  const pool = shuffle(STUDENTS.filter(s => can(s).length), ra);
  const n = k => Math.round(AWAY[k] * STUDENTS.length);
  const kinds = [];
  for (let i = 0; i < n("off"); i++) kinds.push("off");
  const ex = n("exchange"), mix = Object.entries(EXCHANGE_MIX);
  const exKinds = mix.flatMap(([k, share], i) => Array(i === mix.length - 1 ? 0 : Math.round(share * ex)).fill(k));
  while (exKinds.length < ex) exKinds.push(mix[mix.length - 1][0]);
  kinds.push(...shuffle(exKinds, ra));
  for (let i = 0; i < n("intern"); i++) kinds.push("intern");
  if (kinds.length > pool.length) throw new Error("not enough students can have a semester away");
  kinds.forEach((kind, i) => { const s = pool[i], ts = can(s); awayOf.set(s.email, { kind, term: ts[Math.floor(ra() * ts.length)] }); });
}

/* ---------- Plans: generated per (major, year, minor), then checked ---------- */
const problems = [], stats = { done: 0, inprog: 0, planned: 0, exchangeCourses: 0, exchangeEmpty: 0, contexts: 0 };
const STATES = new Map();

// Up to 3 approved courses of the partner: in the catalog, not taken or planned, not redundant, allowed in that term
function exchangeCourses(R, st, tid, partner, rand) {
  const ti = R.tIndex[tid], trial = { ...st, plan: { ...st.plan, [tid]: [] } }, limit = R.termLimit(tid).cr;
  let cr = 0;
  for (const { code } of shuffle(partner.courses, rand)) {
    if (trial.plan[tid].length >= 3) break;
    const c = R.byCode[code];
    if (!c || R.inPlan(code, trial) || R.redundant(code, trial) || cr + c.cr > limit) continue;
    if (!R.evaluate(code, ti, trial).ok) continue;
    trial.plan[tid].push(code); cr += c.cr;
  }
  return trial.plan[tid];
}

function check(w, s, st) {
  const R = w.GPRules, D = w.GP_DATA, byCode = R.byCode, cur = D.terms[R.CUR].id, out = [];
  const where = `${s.email} (${s.major} y${s.year} ${s.minor || "-"})`;
  const placed = [...Object.entries(st.done).map(([c, t]) => [c, t]), ...st.inprog.map(c => [c, cur]), ...Object.entries(st.plan).flatMap(([t, cs]) => cs.map(c => [c, t]))];
  const seen = new Map(), load = {};
  for (const [c, t] of placed) {
    if (!byCode[c]) { out.push(`${where}: ${c} is not in the catalog`); continue; }
    const k = R.canon(c);
    if (seen.has(k)) out.push(`${where}: ${c} appears twice (${seen.get(k)} and ${t})`); else seen.set(k, t);
    if (!(t in R.tIndex)) { out.push(`${where}: ${c} in unknown term ${t}`); continue; }
    load[t] = (load[t] || 0) + byCode[c].cr;
    const ev = R.evaluate(c, R.tIndex[t], st);
    if (!ev.ok) out.push(`${where}: ${c} in ${t} fails the rules: ${JSON.stringify(ev.blocks)}`);
  }
  for (const [c, t] of Object.entries(st.done)) if (R.tIndex[t] >= R.CUR) out.push(`${where}: ${c} completed in ${t}, not before the current semester`);
  for (const t of Object.keys(st.plan)) if (R.tIndex[t] <= R.CUR || R.tIndex[t] > R.tIndex[onTime(s)]) out.push(`${where}: planned term ${t} outside the plan`);
  for (const [t, n] of Object.entries(load)) {
    const season = D.terms[R.tIndex[t]].season, max = season === "fall" || season === "spring" ? D.maxClass || 18 : R.termLimit(t).cr;
    if (n > max) out.push(`${where}: ${t} has ${n} SCH (max ${max})`);
  }
  if (st.track && !((R.program && R.program.specializations) || []).some(x => x.id === st.track)) out.push(`${where}: unknown track ${st.track}`);
  for (const t of st.off) if ((st.plan[t] || []).some(c => !R.approvedExchangeCourse(c, t, st))) out.push(`${where}: courses in ${t}, a semester away`);
  return out;
}

const groups = new Map();
for (const s of STUDENTS) { const k = `${s.major}|${s.year}|${s.minor || ""}`; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(s); }
for (const [, list] of [...groups].sort((a, b) => a[0].localeCompare(b[0]))) {
  const { major, year, minor } = list[0];
  const w = load(major, { id: "em-" + list[0].email, name: list[0].name, year, minor, data: "generated" });
  stats.contexts++;
  const R = w.GPRules, D = w.GP_DATA;
  if ((w.GP_MINOR || null) !== minor) throw new Error(`${major} y${year}: majors.js chose minor ${w.GP_MINOR}, not ${minor}`);
  if (D.student.firstTerm !== "F" + String(2027 - year).slice(2) || D.onTimeTerm !== onTime(list[0])) throw new Error(`${major} y${year}: unexpected first or on-time term`);
  for (const s of list) {
    const away = awayOf.get(s.email) || null;
    const account = { id: "em-" + s.email, name: s.name, year: s.year, minor: s.minor, data: "generated" };
    // Plans run through Spring 2027/2028 (the two semesters the University view counts) or graduation if sooner:
    // what comes after is left for the student, so "Auto-plan to graduation" still has work in a demo
    const g = copy(w.GPAccount.generate(account, major, { until: Math.min(R.tIndex[onTime(s)], R.tIndex.S28), skip: away ? [away.term] : [] }));
    const st = { done: g.done, inprog: g.inprog, plan: g.plan, slots: g.slots || {}, track: g.track || null, off: [], away: {}, host: {}, inters: [], accountId: "em-" + s.email };
    if (away) {
      const tid = away.term;
      st.off = [tid];
      if (away.kind !== "off") st.away[tid] = away.kind;
      if (EXCHANGE[away.kind]) {
        // Partner: the first (seeded order) whose approved list gives this student 2 courses or more, else the best one
        const rand = rng(hash("goplan-seed|exchange|" + s.email));
        const tries = shuffle(EXCHANGE[away.kind], rand).map(p => ({ p, codes: exchangeCourses(R, { ...st, host: { [tid]: p.id } }, tid, p, rand) }));
        const best = Math.max(...tries.map(x => x.codes.length));
        const choice = tries.find(x => x.codes.length >= Math.min(2, best));
        st.host[tid] = choice.p.id;
        if (choice.codes.length) st.plan[tid] = choice.codes; else stats.exchangeEmpty++;
        stats.exchangeCourses += choice.codes.length;
      }
      st.plan = Object.fromEntries(Object.entries(st.plan).sort((a, b) => R.tIndex[a[0]] - R.tIndex[b[0]]));
    }
    problems.push(...check(w, s, st));
    stats.done += Object.keys(st.done).length; stats.inprog += st.inprog.length; stats.planned += Object.values(st.plan).flat().length;
    STATES.set(s.email, JSON.stringify(st));
  }
}

for (const s of STUDENTS) {
  T.students.push([s.email, s.name, s.major, s.minor, s.year, s.listed]);
  T.plans.push([s.email, s.major, STATES.get(s.email)]);
  T.seed_plans.push([s.email, s.major, STATES.get(s.email)]);
}

/* ---------- Summary ---------- */
const line = (...a) => console.log(...a);
line("tables:", Object.entries(T).map(([k, rows]) => `${k} ${rows.length}`).join(", "));
line("catalogs:", MAJORS.map(m => `${m} ${CATALOG[m]}`).join(", "));
line("students per major / year:");
for (const m of MAJORS) line(`  ${m.padEnd(7)}`, [1, 2, 3, 4].map(y => `y${y} ${STUDENTS.filter(s => s.major === m && s.year === y).length}`).join("  "),
  ` listed ${STUDENTS.filter(s => s.major === m && s.listed).length}, minors: ${MINORS.map(x => `${x.id} ${STUDENTS.filter(s => s.major === m && s.minor === x.id).length}`).join(" ")} none ${STUDENTS.filter(s => s.major === m && !s.minor).length}`);
const kinds = {};
for (const [, a] of awayOf) { const k = `${a.kind} ${a.term}`; kinds[k] = (kinds[k] || 0) + 1; }
line("semesters away:", ["off", "intern", "bilateral", "isep", "pel"].map(k => `${k} ${[...awayOf.values()].filter(a => a.kind === k).length} (${AWAY_TERMS.map(t => `${t} ${kinds[`${k} ${t}`] || 0}`).join(", ")})`).join("; "));
line(`courses: completed ${stats.done}, in progress ${stats.inprog}, planned ${stats.planned} (exchange ${stats.exchangeCourses}, exchanges without an approved course ${stats.exchangeEmpty}); ${stats.contexts} contexts`);
if (problems.length) {
  line(`VALIDATION FAILED: ${problems.length} problem(s); nothing written`);
  problems.slice(0, 40).forEach(p => line("  " + p));
  process.exit(1);
}
line("validation: OK (every course in its student's catalog and allowed by GPRules.evaluate in its term, no duplicates, Fall/Spring <= 18 SCH)");

/* ---------- SQL ---------- */
const lit = v => {
  if (v === null || v === undefined) return "NULL";
  if (typeof v === "number") { if (!Number.isFinite(v)) throw new Error("bad number " + v); return String(v); }
  if (typeof v === "boolean") return v ? "1" : "0";
  const s = String(v);
  if (s.includes("\0")) throw new Error("NUL in " + JSON.stringify(s));
  return "'" + s.replace(/'/g, "''") + "'";
};
const out = ["-- GoPlan seed data for data/schema.sql. Generated by tools/export_seed.js from the app's data files: do not edit by hand.",
  `-- ${Object.entries(T).map(([k, rows]) => `${k} ${rows.length}`).join(", ")}`, "BEGIN;"];
for (const [table, rows] of Object.entries(T)) {
  out.push(`-- ${table}`);
  const head = `INSERT INTO ${table} (${COLS[table].join(", ")}) VALUES (`;
  for (const row of rows) {
    if (row.length !== COLS[table].length) throw new Error(`${table}: ${row.length} values for ${COLS[table].length} columns`);
    out.push(head + row.map(lit).join(", ") + ");");
  }
}
out.push("COMMIT;", "");
fs.writeFileSync(OUT, out.join("\n"));
line(`wrote ${path.relative(process.cwd(), OUT) || OUT} (${fs.statSync(OUT).size} bytes)`);
