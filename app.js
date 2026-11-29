/* GoPlan mockup: views, rule checks and interactions. No build step, no libraries.
   Views: #signin, #dashboard, #planner, #preferences, #university */
{
const D = window.GP_DATA, I18N = window.GP_I18N;
const MAJOR = window.GP_MAJOR || "BSCSC", MAJORS = window.GP_MAJORS || [];
// Plans are saved per major (BSCSC keeps the original key); sign-in and preferences are shared
const STORE = window.GP_STORE_KEY ? window.GP_STORE_KEY(MAJOR) : MAJOR === "BSCSC" ? "goplan-mockup-v2" : "goplan-mockup-v2-" + MAJOR;
const PREFS = "goplan-prefs", SHARED = ["signedIn", "user", "lang", "a11y", "scholarship", "theme"];
const R = window.GPRules;
const byCode = Object.fromEntries(D.courses.map(c => [c.code, c]));
const termById = Object.fromEntries(D.terms.map((t, i) => [t.id, { ...t, i }]));
const CUR = D.terms.findIndex(t => t.current);
// current + next 10 terms (summer intersessions in May are extra, so adding them does not shorten the board)
const isMay = x => x.season === "inter" && x.part === "summer";
const BOARD = [];
// The planner shows the current semester and the next 10, and further when the plan already goes further
function refreshBoard() { // called once the plan is loaded (S), and before every render
  let last = CUR;
  for (const [tid, cs] of Object.entries(S.plan || {})) if (cs && cs.length && termById[tid] && termById[tid].i > last) last = termById[tid].i;
  BOARD.length = 0;
  for (let i = CUR, n = 0; i < D.terms.length && (n <= 10 || i <= last); i++) { BOARD.push(D.terms[i].id); if (!isMay(D.terms[i])) n++; }
}
const CATS = Object.keys(D.requirements);
const LETTER = { fall: "F", spring: "S", summer: "U", inter: "I" };
const SEASON_ORDER = { inter: 0, spring: 1, summer: 2, fall: 3 };

/* ---------- State ---------- */
/* Temporary demo account (majors.js reads it before the rules load; accounts.js generates its courses) */
const ACCOUNT = window.GP_ACCOUNT || null;
// Faculty and admin (config.js GP_STAFF) see the University view only; students see their dashboard and planner
const ROLE = window.GP_ROLE || "student", IS_STAFF = ROLE === "faculty" || ROLE === "admin";
const ROUTES = IS_STAFF ? ["university", "preferences"] : ["dashboard", "planner", "preferences"];
// With server.py the data and every plan live in its SQLite database (api/catalog.js + db.js); without it, in this browser
const DB = window.GP_DB && window.GP_DB.source === "sqlite" ? window.GP_DB : null;
const PLAN_KEYS = ["done", "inprog", "plan", "slots", "track", "off", "away", "host", "inters", "accountId"];
const planOf = st => Object.fromEntries(PLAN_KEYS.filter(k => k in st).map(k => [k, st[k]]));
const api = (path, method = "GET", body) => fetch(path, { method, credentials: "same-origin", keepalive: method !== "GET",
  headers: body ? { "Content-Type": "application/json" } : {}, body: body ? JSON.stringify(body) : undefined }).then(r => r.ok ? r.json() : Promise.reject(r.status));
// A student's plan goes to the database a moment after each change (a burst of changes = one write)
let dbTimer = null;
function dbSave(now) {
  if (!DB || ROLE !== "student" || !S.signedIn || !ACCOUNT) return Promise.resolve();
  clearTimeout(dbTimer); dbTimer = null;
  const send = () => api("api/plan", "PUT", { major: MAJOR, state: planOf(S) }).catch(() => toast(t("dbDown")));
  if (now) return send();
  dbTimer = setTimeout(() => { dbTimer = null; send(); }, 300);
  return Promise.resolve();
}
window.addEventListener("pagehide", () => { if (dbTimer) dbSave(true); });
function freshState() {
  const a = window.GPAccount ? GPAccount.state(ACCOUNT, MAJOR) : { done: {}, inprog: [], plan: {}, slots: {}, track: null };
  return {
    signedIn: false, user: null, lang: "en", theme: "system",
    a11y: { hc: false, dys: false, large: false },
    pace: "full", customPace: 12, scholarship: 12,
    done: a.done, inprog: a.inprog, plan: a.plan,
    slots: a.slots || {}, track: a.track || null, view: "list", accountId: ACCOUNT ? ACCOUNT.id : null,
    off: [], away: {}, host: {}, inters: [], catOpen: false, pastOpen: null,
    f: { q: "", cat: "", lvl: "", term: "", cr: "", met: false }
  };
}
let S = freshState();
try { const saved = JSON.parse(localStorage.getItem(STORE) || "null"); if (saved && saved.done && (saved.accountId || null) === S.accountId) S = { ...S, ...saved }; } catch (e) {}
// Database mode: the student's record and plan are the database's (the browser keeps only view settings)
if (DB && ROLE === "student" && DB.plans && DB.plans[MAJOR] && (DB.plans[MAJOR].accountId || null) === S.accountId) S = { ...S, ...planOf(DB.plans[MAJOR]) };
try { const p = JSON.parse(localStorage.getItem(PREFS) || "null"); if (p) S = { ...S, ...p }; } catch (e) {}
// A new account was just created (the page reloaded with its major): sign in with it
if (ACCOUNT && ACCOUNT.pending) {
  // S already holds this account's saved plan when there is one (a test student signing in again with their ID)
  S = { ...(ACCOUNT.email ? S : freshState()), lang: S.lang, a11y: S.a11y, scholarship: S.scholarship, theme: S.theme, signedIn: true, user: { name: ACCOUNT.name, email: ACCOUNT.email || "", via: ACCOUNT.via || "demo", role: ROLE } };
  try { const a = { ...ACCOUNT }; delete a.pending; localStorage.setItem("goplan-account", JSON.stringify(a)); } catch (e) {}
  history.replaceState(null, "", IS_STAFF ? "#university" : "#dashboard");
  save();
}
// Signed in with the old shared demo (before accounts existed): sign in again with an account
if (S.signedIn && !ACCOUNT && (!S.user || S.user.via !== "microsoft")) { S.signedIn = false; S.user = null; }
// The name shown is the account's (another tab may have left a different user in the shared preferences)
if (S.signedIn && ACCOUNT && (!S.user || S.user.via !== "microsoft")) S.user = { name: ACCOUNT.name, email: ACCOUNT.email || "", via: ACCOUNT.via || "demo", role: ROLE };
// An old student-ID session (before email sign-in) signs in again
try { const old = JSON.parse(localStorage.getItem("goplan-account") || "null"); if (old && old.studentId && !old.email) { localStorage.removeItem("goplan-account"); S.signedIn = false; S.user = null; } } catch (e) {}
// A code that no catalog knows can't be shown or counted: it must not break the planner
S.inprog = (S.inprog || []).filter(c => byCode[c]);
for (const k of Object.keys(S.plan || {})) S.plan[k] = (S.plan[k] || []).filter(c => byCode[c]);
refreshBoard();
// Another tab signed in as someone else or changed the major: follow it instead of writing over it
window.addEventListener("storage", e => { if (e.key === "goplan-account" || e.key === "goplan-major") location.reload(); });
function save() {
  try { localStorage.setItem(STORE, JSON.stringify(S)); localStorage.setItem(PREFS, JSON.stringify(Object.fromEntries(SHARED.map(k => [k, S[k]])))); } catch (e) {}
  dbSave();
}

/* ---------- Helpers ---------- */
const $ = s => document.querySelector(s);
const esc = v => String(v).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
function t(key, p = {}) {
  const s = (I18N[S.lang] && I18N[S.lang][key]) ?? I18N.en[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => p[k] ?? "");
}
// Academic-year labels: Fall 2026 belongs to 2026/2027; Intersession, Spring and Summer 2027 too
const acYear = id => { const x = termById[id]; return x.season === "fall" ? `${x.year}/${x.year + 1}` : `${x.year - 1}/${x.year}`; };
const seasonName = x => x.season === "inter" ? t(x.part === "summer" ? "interSummer" : "interWinter") : t(x.season);
const termName = id => { const x = termById[id]; return `${seasonName(x)} ${acYear(id)}`; };
const seasonOf = id => termById[id].season;
const money = n => new Intl.NumberFormat(t("locale")).format(n) + (S.lang === "ar" ? " درهم" : " MAD");
const paceCredits = () => 15; // study pace setting removed: projections assume a full-time load
const isFuture = id => termById[id].i > CUR;
/* Semesters off and optional intersessions */
const isOff = id => (S.off || []).includes(id);
/* A term away from AUI classes is in S.off, with its kind in S.away. */
const AWAY_IMG = { bilateral: "img/ex-bilateral.jpg", isep: "img/ex-isep.jpg", pel: "img/ex-pel.jpg" };
const AWAY_SVG = {
  intern: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V6h4.5A1.5 1.5 0 0 1 21 7.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5v-11A1.5 1.5 0 0 1 4.5 6zm1.5 0h3V4.5h-3zM3 11.5h18M10.5 11.5v2h3v-2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  exchange: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>' };
const awayOf = id => isOff(id) ? (S.away || {})[id] || null : null;
const isExchange = id => Object.hasOwn(AWAY_IMG, awayOf(id));
const offLabel = id => { const k = awayOf(id); return k ? t("k_" + k) : t("offLabel"); };
const awayIcon = k => k === "intern" ? `<span class="away-ico">${AWAY_SVG.intern}</span>` : AWAY_IMG[k] ? `<img class="away-img ${k}" src="${AWAY_IMG[k]}" alt="">` : "";
const isRegularId = id => ["fall", "spring"].includes(termById[id].season);
// An intersession only shows once the student adds it with its "+" (or when it already has courses)
const doneIn = id => Object.keys(S.done).filter(c => S.done[c] === id && byCode[c]);
const termVisible = id => termById[id].season !== "inter" || (S.inters || []).includes(id) || (S.plan[id] || []).length > 0 || doneIn(id).length > 0;
// Semesters before the current one, from the one the student started in (intersessions only once added)
const pastTerms = () => { const f = termById[D.student.firstTerm] ? termById[D.student.firstTerm].i : CUR; return D.terms.filter((x, i) => i < CUR && (i >= f || doneIn(x.id).length) && termVisible(x.id)).map(x => x.id); };
/* Semester options (cog at the top right of each semester): semester off, internship or exchange, intersessions */
function cogMenu(tid) {
  const x = termById[tid], season = x.season, ti = x.i, past = ti < CUR, fut = ti > CUR, off = fut && isOff(tid);
  const regular = season === "fall" || season === "spring", items = [];
  const nx = D.terms[ti + 1];
  if (off) items.push(`<button type="button" role="menuitem" data-on="${tid}">${esc(t(awayOf(tid) ? "awayOff" : "onBtn"))}</button>`);
  else if (fut && regular) items.push(`<button type="button" role="menuitem" data-off="${tid}">${esc(t("offBtn"))}</button>`, `<button type="button" role="menuitem" data-away="${tid}">${esc(t("awayBtn"))}</button>`);
  else if (fut && season === "summer") items.push(`<button type="button" role="menuitem" data-away="${tid}">${esc(t("awayBtnSummer"))}</button>`);
  if (season === "inter" && !(past ? doneIn(tid) : S.plan[tid] || []).length && (S.inters || []).includes(tid)) items.push(`<button type="button" role="menuitem" data-rm-inter="${tid}">${esc(t("interRemove"))}</button>`);
  if (nx && nx.season === "inter" && !termVisible(nx.id) && (!past || termById[nx.id].i < CUR)) items.push(`<button type="button" role="menuitem" data-add-inter="${nx.id}"><span aria-hidden="true">+</span> ${esc(t("interAddLabel", { t: seasonName(nx).toLowerCase() }))}</button>`);
  if (!items.length) return "";
  return `<div class="cog-wrap"><button class="term-cog" type="button" data-cog aria-haspopup="menu" aria-expanded="false" aria-label="${esc(t("cogLabel", { t: termName(tid) }))}" title="${esc(t("cogTitle"))}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v2.6M12 18.9v2.6M21.5 12h-2.6M5.1 12H2.5M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8M18.7 18.7l-1.8-1.8M7.1 7.1 5.3 5.3"/></svg></button><div class="cog-menu" role="menu" hidden>${items.join("")}</div></div>`;
}
const addTargets = () => BOARD.filter(id => isFuture(id) && termVisible(id) && !isOff(id));
// "+ Add to" list: past semesters (completed), the current one (in progress), then the plan
const addOptions = () => {
  const opt = id => `<option value="${id}">${esc(termName(id))}</option>`, cur = D.terms[CUR].id;
  const past = pastTerms();
  return `${past.length ? `<optgroup label="${esc(t("optDone"))}">${past.map(opt).join("")}</optgroup>` : ""}<optgroup label="${esc(t("optNow"))}">${opt(cur)}</optgroup><optgroup label="${esc(t("optPlan"))}">${addTargets().map(opt).join("")}</optgroup>`;
};
function plannedTerm(code) { for (const [tid, cs] of Object.entries(S.plan)) if (cs.includes(code)) return tid; return null; }
function status(code) { return S.done[code] ? "done" : S.inprog.includes(code) ? "now" : plannedTerm(code) ? "planned" : "open"; }
const metNow = c => R.evaluate(c.code, CUR + 1, { ...S, plan: {} }).ok;
const catLabel = k => { const L = D.catLabels && D.catLabels[k]; return L ? (L[S.lang] || L.en) : t(k); };
/* Course level: the first digit of the course number (1 = freshman, 2 = sophomore, 3 = junior, 4 = senior) */
const LEVELS = ["fr", "so", "jr", "sr"];
const levelOf = c => { const m = c.code.match(/\d/); const n = m ? +m[0] : 1; return LEVELS[Math.min(4, Math.max(1, n)) - 1]; };
const levelBadge = c => `<span class="lvl lvl-${levelOf(c)}">${esc(t("lvl_" + levelOf(c)))}</span>`;
const firstName = () => ((S.user && S.user.name) || D.student.name).split(/[\s,]+/).filter(Boolean)[0] || D.student.name;

/* ---------- Rules engine ---------- */
function prereqOk(p, ti) {
  if (S.done[p] || S.inprog.includes(p)) return true;
  const pt = plannedTerm(p);
  return pt ? termById[pt].i < ti : false;
}
function analyze() {
  const warns = [], terms = {}, bad = new Set();
  for (const tid of BOARD) {
    if (!isFuture(tid)) continue;
    const ti = termById[tid].i, season = seasonOf(tid), codes = S.plan[tid] || [];
    const blockedOff = isOff(tid) ? codes.filter(c => !R.approvedExchangeCourse(c, tid, S)) : [];
    if (blockedOff.length) { warns.push({ key: "w_off", p: { t: termName(tid), k: offLabel(tid) }, sev: "rose" }); blockedOff.forEach(c => bad.add(tid + "|" + c)); }
    const cr = codes.reduce((a, c) => a + byCode[c].cr, 0);
    const tw = [];
    if (season === "inter" && codes.length > 1) tw.push({ key: "w_inter", p: { t: termName(tid), n: codes.length }, sev: "rose" });
    if ((season === "fall" || season === "spring") && cr > 18) tw.push({ key: "w_over", p: { t: termName(tid), n: cr }, sev: "rose" });
    if ((season === "fall" || season === "spring") && !isExchange(tid) && S.scholarship > 0 && cr > 0 && cr < S.scholarship) tw.push({ key: "w_min", p: { t: termName(tid), n: cr, m: S.scholarship }, sev: "rose", min: true, id: tid });
    if (season === "summer" && cr > 9) tw.push({ key: "w_summer", p: { t: termName(tid), n: cr }, sev: "rose" });
    for (const code of codes) {
      const c = byCode[code];
      for (const b of R.evaluate(code, ti, S).blocks) {
        const name = x => byCode[x] ? byCode[x].code + " " + byCode[x].title : x;
        if (b.type === "course") tw.push({ key: "w_prereq", p: { p: name(b.code), c: c.code + " " + c.title }, sev: "rose" });
        else if (b.type === "any") tw.push({ key: "w_prereq", p: { p: b.codes.join(" " + t("or") + " "), c: c.code + " " + c.title }, sev: "rose" });
        else if (b.type === "cls") tw.push({ key: "w_class", p: { c: c.code + " " + c.title, n: b.need, h: b.have }, sev: "rose" });
        else if (b.type === "coreq") tw.push({ key: "w_coreq", p: { p: name(b.code), c: c.code + " " + c.title }, sev: "rose" });
        else if (b.type === "first") tw.push({ key: "w_first", p: { c: c.code + " " + c.title }, sev: "rose" });
        else if (b.type === "offered") {
          const list = [...b.offered].map(l => t(Object.keys(LETTER).find(k => LETTER[k] === l))).join(", ");
          tw.push({ key: "w_offered", p: { c: c.title, season: t(season), list }, sev: "amber" });
        }
        else continue;
        bad.add(tid + "|" + code);
      }
    }
    terms[tid] = { cr, warns: tw };
    warns.push(...tw);
  }
  return { warns, terms, bad };
}
function creditsByCat() {
  const r = {}; CATS.forEach(k => r[k] = { done: 0, now: 0, plan: 0, req: D.requirements[k] });
  const asg = R.assign(S);
  for (const c of D.courses) { const st = status(c.code); if (st !== "open") r[R.catOf(c.code, S, asg)][st === "planned" ? "plan" : st] += c.cr; }
  return r;
}
function regIndex(season, year) { // index of fall/spring semesters, summer/intersession folded into the semester before
  if (season === "fall") return year * 2 + 1;
  if (season === "spring" || season === "summer") return year * 2;
  return (year - 1) * 2 + 1; // January intersession belongs to the previous fall
}
function projection() {
  const cats = creditsByCat();
  const remaining = CATS.reduce((a, k) => a + Math.max(0, cats[k].req - cats[k].done - cats[k].now - cats[k].plan), 0);
  let last = CUR;
  for (const [tid, cs] of Object.entries(S.plan)) if (cs.length && termById[tid].i > last) last = termById[tid].i;
  return { ...gradAfter(last, remaining), remaining, cats };
}
// Graduation semester when "remaining" SCH are still needed after term index "last" (full-time pace, semesters off skipped)
function gradAfter(last, remaining) {
  let { season, year, part } = D.terms[last];
  if (season === "inter" && part === "summer") season = "spring"; // the May intersession belongs to the spring before it
  if (remaining > 0) {
    let n = Math.ceil(remaining / paceCredits());
    while (n > 0) {
      if (season === "fall") { season = "spring"; year += 1; } else { season = "fall"; }
      if (!isOff((season === "fall" ? "F" : "S") + String(year).slice(2))) n--;
    }
  }
  const ot = termById[D.onTimeTerm];
  return { season, year, label: `${t(season)} ${year}`, extra: Math.max(0, regIndex(season, year) - regIndex(ot.season, ot.year)) };
}
function suggestions() {
  if (window.GPSuggest) return GPSuggest.suggestions(); // minor, track and exchange aware (suggest.js)
  const cats = creditsByCat();
  const left = k => cats[k].req - cats[k].done - cats[k].now - cats[k].plan;
  const asg = R.assign(S);
  return D.courses.filter(c => status(c.code) === "open" && metNow(c) && !R.redundant(c.code, S, asg) && (c.cat === "maj" || left(c.cat) > 0))
    .map(c => {
      const unlocks = D.courses.filter(o => o.pre.includes(c.code) && status(o.code) !== "done").length;
      const fill = left(c.cat) > 0;
      return { c, unlocks, fill, score: unlocks * 2 + (fill ? 3 : 0) + (c.cat === "maj" ? 2 : 0) };
    }).sort((a, b) => b.score - a.score).slice(0, 4);
}

/* ---------- Actions ---------- */
function removeFromPlan(code) { for (const tid in S.plan) S.plan[tid] = S.plan[tid].filter(c => c !== code); }
/* Undo / redo: snapshots of the plan, shared by the list view and the flowchart view */
const UNDO = [], REDO = [];
const snapshot = () => JSON.stringify({ done: S.done, inprog: S.inprog, plan: S.plan, slots: S.slots, track: S.track, off: S.off, away: S.away, host: S.host, inters: S.inters });
function snap() { UNDO.push(snapshot()); if (UNDO.length > 50) UNDO.shift(); REDO.length = 0; }
function restore(json) { const x = JSON.parse(json); if (x.done) S.done = x.done; if (x.inprog) S.inprog = x.inprog; S.plan = x.plan; S.slots = x.slots || {}; S.track = x.track || null; S.off = x.off || []; S.away = x.away || {}; S.host = x.host || {}; S.inters = x.inters || []; save(); render(); }
function undo() { if (!UNDO.length) return false; REDO.push(snapshot()); restore(UNDO.pop()); announce(t("undone")); return true; }
function redo() { if (!REDO.length) return false; UNDO.push(snapshot()); restore(REDO.pop()); announce(t("redone")); return true; }
// Put a course in a semester: before now it counts as completed, now as in progress, later as planned
function placeCourse(code, tid) {
  removeFromPlan(code); delete S.done[code]; S.inprog = S.inprog.filter(c => c !== code);
  const i = termById[tid].i;
  if (i < CUR) { S.done[code] = tid; S.pastOpen = true; } else if (i === CUR) S.inprog.push(code); else (S.plan[tid] = S.plan[tid] || []).push(code);
}
function addTo(code, tid) {
  snap();
  placeCourse(code, tid);
  save(); render();
  announce(t("announceAdd", { c: byCode[code].title, t: termName(tid) }));
}
function unplan(code) { snap(); removeFromPlan(code); delete S.done[code]; S.inprog = S.inprog.filter(c => c !== code); save(); render(); announce(t("announceRemove", { c: byCode[code].title })); }
function announce(msg) { $("#live").textContent = msg; }
let toastTimer;
function toast(msg) { const el = $("#toast"); el.textContent = msg; el.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => el.hidden = true, 2600); }

/* ---------- Shared bits ---------- */
function warnList(warns, limit) {
  if (!warns.length) return `<div class="allclear">${esc(t("allClear"))}</div>`;
  const items = (limit ? warns.slice(0, limit) : warns).map(w => `<li class="${w.sev === "amber" ? "amber" : ""}">${esc(t(w.key, w.p))}</li>`).join("");
  return `<ul class="warnlist">${items}</ul>`;
}
function courseCard(c, o = {}) {
  const meta = [`${esc(c.code)}`, esc(t("cr", { n: c.cr })), esc(catLabel(c.cat)), levelBadge(c)];
  if (o.why) meta.push(`<span class="why">${o.star ? "★ " : ""}${esc(o.why)}</span>`);
  let action = "";
  if (o.term && !o.locked) action = `<button class="x" type="button" data-remove="${esc(c.code)}" aria-label="${esc(t("remove", { c: c.title }))}">×</button>`;
  else if (!o.term) action = `<select class="add" data-add="${esc(c.code)}" aria-label="${esc(t("addTo"))}: ${esc(c.title)}"><option value="">+ ${esc(t("addTo"))}</option>${addOptions()}</select>`;
  return `<div class="course${o.star ? " star" : ""}${o.bad ? " bad" : ""}${o.locked ? " locked" : ""}" style="--c:var(--c-${c.cat})" ${o.locked ? "" : `draggable="true"`} data-code="${esc(c.code)}" data-from="${o.term || ""}">
    <div><div class="t">${esc(c.title)}</div><div class="m">${meta.map(x => `<span>${x}</span>`).join("")}</div></div>${action}</div>`;
}

/* ---------- Small dialog (same look as the flowchart pop-up) ---------- */
let dlgActions = [], dlgOpener = null;
function dialog(title, body, buttons, { content = "", panel = "", opener = document.activeElement, focus = "[data-dlg]" } = {}) {
  const old = document.querySelector(".fc-modal-root"); if (old) old.remove();
  dlgActions = buttons.map(b => b.run); dlgOpener = opener;
  const root = document.createElement("div"); root.className = "fc-modal-root";
  root.innerHTML = `<div class="fc-backdrop" data-fc-close></div><div class="fc-modal gp-dlg ${panel}" role="dialog" aria-modal="true" aria-labelledby="gp-dlg-t" tabindex="-1">
    <div class="fc-mhead"><div><h2 id="gp-dlg-t">${esc(title)}</h2></div><button class="fc-x" type="button" data-fc-close aria-label="${esc(t("close"))}">×</button></div>
    <p>${esc(body)}</p>${content}${buttons.some(b => b.card) ? `<div class="dlg-cards">${buttons.map((b, i) => b.card ? `<button class="dlg-card" type="button" data-dlg="${i}">${b.card}<b>${esc(b.label)}</b>${b.desc ? `<small>${esc(b.desc)}</small>` : ""}</button>` : "").join("")}</div>` : ""}
    <div class="fc-actions dlg-col">${buttons.map((b, i) => b.card ? "" : `<button class="btn ${b.primary ? "btn-primary" : "btn-quiet"}" type="button" data-dlg="${i}">${esc(b.label)}</button>`).join("")}</div></div>`;
  document.body.appendChild(root);
  root.addEventListener("click", e => {
    if (e.target.closest("[data-fc-close]")) { e.stopPropagation(); closeDialog(); }
  });
  root.querySelector(focus).focus();
  return root;
}
function closeDialog() { const r = document.querySelector(".fc-modal-root"); if (r) r.remove(); if (dlgOpener && document.body.contains(dlgOpener)) dlgOpener.focus(); }

/* ---------- Semester off: shift the rest of the plan one regular semester later ---------- */
function awayState(tid, mode, kind, exchange) {
  const selected = new Set(exchange?.codes.map(R.canon));
  const plan = Object.fromEntries(Object.entries(S.plan).map(([id, codes]) => [id, codes.filter(code => !selected.has(R.canon(code)))]));
  const off = [...new Set([...(S.off || []), tid])], away = { ...S.away }, host = { ...S.host };
  if (kind) away[tid] = kind; else delete away[tid];
  if (exchange) host[tid] = exchange.partner.id; else delete host[tid];
  if (mode === "shift") {
    const from = termById[tid].i;
    const seq = D.terms.filter((x, i) => i >= from && (x.season === "fall" || x.season === "spring")).map(x => x.id).filter(id => id === tid || !isOff(id));
    const groups = seq.map(id => plan[id] || []);
    seq.forEach(id => plan[id] = []);
    const targets = seq.slice(1);
    groups.forEach((cs, k) => { const to = targets[Math.min(k, targets.length - 1)]; if (to && cs.length) plan[to] = [...(plan[to] || []), ...cs]; });
  }
  plan[tid] = exchange?.codes || [];
  return { ...S, plan, off, away, host };
}
function takeOff(tid, mode, kind, exchange) {
  const next = awayState(tid, mode, kind, exchange);
  snap();
  S = next;
  save(); render();
  if (exchange) {
    const msg = mode === "shift" ? t("awayDone", { t: termName(tid), k: t("k_" + kind) }) : t("exSaved", { t: termName(tid) });
    toast(msg);
    // the semester card's button (the catalog's suggestion hint has one too, hidden while the drawer is closed)
    ($(`.term [data-exchange="${tid}"]`) || $(`[data-exchange="${tid}"]`))?.focus();
    return;
  }
  toast(kind ? t(mode === "shift" ? "awayDone" : (S.plan[tid] || []).length === 0 && mode === "none" ? "awayDone3" : "awayDone2", { t: termName(tid), k: t("k_" + kind) })
    : t(mode === "shift" ? "offDone" : "offDone2", { t: termName(tid) }));
}
/* Ask what to do with the courses already in that term, then mark it */
function confirmAway(tid, kind, exchange, opener) {
  const n = (S.plan[tid] || []).length, regular = isRegularId(tid);
  if (exchange && (!n || isExchange(tid))) return takeOff(tid, "none", kind, exchange);
  if (!regular) { if (!n) return takeOff(tid, "none", kind); return dialog(t("awayMoveTitle", { t: termName(tid) }), t("awayMoveSummer", { n, t: termName(tid), k: t("k_" + kind) }), [
    { label: t("awayCatalog"), primary: true, run: () => takeOff(tid, "catalog", kind) }, { label: t("cancel") }]); }
  const body = exchange ? t("exMoveBody", { t: termName(tid) })
    : n ? t("awayMoveBody", { n, t: termName(tid), k: t("k_" + kind) }) : t("awayMoveEmpty", { k: t("k_" + kind) });
  dialog(t("awayMoveTitle", { t: termName(tid) }), body, [
    { label: t("awayShift"), primary: true, run: () => takeOff(tid, "shift", kind, exchange) },
    ...(n ? [{ label: t("awayCatalog"), run: () => takeOff(tid, "catalog", kind, exchange) }] : []),
    { label: t("cancel") }], { opener, panel: exchange ? "ex-step" : "" });
}
function chooseExchange(tid, opener) {
  dialog(t("exTitle"), t("exBody", { t: termName(tid) }), [
    ...Object.keys(AWAY_IMG).map(k => ({ card: awayIcon(k), label: t("k_" + k), desc: t("kd_" + k), run: () => chooseApproved(tid, k, opener) })),
    { label: t("cancel") }], { opener, panel: "ex-step" });
}
function chooseAway(tid, opener) {
  if (!isRegularId(tid)) return dialog(t("awayTitle", { t: termName(tid) }), t("awayBodySummer"), [
    { card: awayIcon("intern"), label: t("k_intern"), desc: t("kd_intern"), run: () => confirmAway(tid, "intern") }, { label: t("cancel") }]);
  dialog(t("awayTitle", { t: termName(tid) }), t("awayBody"), [
    { card: awayIcon("intern"), label: t("k_intern"), desc: t("kd_intern"), run: () => confirmAway(tid, "intern") },
    { card: `<span class="away-ico">${AWAY_SVG.exchange}</span>`, label: t("k_exchange"), desc: t("kd_exchange"), run: () => chooseExchange(tid, opener) },
    { label: t("cancel") }], { opener, panel: "ex-step" });
}

/* ---------- Exchange ---------- */
const hostName = p => p.id === "your-choice" ? t("exPelPartner") : p.name;
const isolate = text => "\u2068" + text + "\u2069";
function hostLocation(p) {
  const countryKey = { USA: "exUS", Canada: "exCanada", Japan: "exJapan" }[p.country];
  return p.city ? t("exLocation", { city: isolate(p.city), country: countryKey ? t(countryKey) : p.country }) : "";
}
function exchangeStatus(code) {
  const same = c => R.canon(c) === R.canon(code);
  if (Object.keys(S.done).some(c => S.done[c] && same(c))) return t("done");
  if (S.inprog.some(same)) return t("inProgress");
  const term = R.plannedIn(code, S);
  return term ? t("exPlanned", { t: termName(term) }) : t("exNeeded");
}
function exchangeReason(block) {
  if (block.type === "course" || block.type === "coreq") return t("r_" + block.type, { p: isolate(block.code) });
  if (block.type === "any") return t("r_any", { p: block.codes.map(isolate).join(" " + t("or") + " ") });
  return t("r_" + block.type);
}
function chooseApproved(tid, kind, opener) {
  const partners = window.GP_EXCHANGE.programs[kind];
  const existing = isExchange(tid) ? S.plan[tid] || [] : [];
  const selected = new Set(existing);
  const max = R.termLimit(tid).cr;
  let partner = R.exchangePartner(tid, S) || (partners.length === 1 ? partners[0] : null);
  let rows = [], choice = null;

  const root = dialog(t("exApproved"), t("exSample"), [
    { label: t("exSave"), primary: true, run: () => { if (choice) confirmAway(tid, kind, choice, opener); } },
    { label: t("cancel") }
  ], { panel: "ex-step ex-picker", opener, focus: "#ex-partner", content: `
    <div class="ex-host">
      <label for="ex-partner">${esc(t("exPartner"))}</label>
      <select class="field" id="ex-partner"><option value="" disabled ${partner ? "" : "selected"}>${esc(t("exChoose"))}</option>
        ${partners.map(p => `<option value="${esc(p.id)}" ${p === partner ? "selected" : ""}>${esc(hostName(p))}</option>`).join("")}
      </select>
      <p class="ex-location"></p>
    </div>
    <ul class="ex-list" aria-label="${esc(t("exApproved"))}"></ul>
    <p class="ex-empty" hidden>${esc(t("exNoCourses"))}</p>
    <p class="ex-drop-note" role="status" hidden></p>
    <div class="ex-summary" aria-live="polite" aria-atomic="true" hidden>
      <strong class="ex-total"></strong><span class="ex-limit" hidden>${esc(t("exLimit", { max }))}</span>
    </div>` });
  const select = root.querySelector("#ex-partner"), list = root.querySelector(".ex-list");
  const location = root.querySelector(".ex-location"), empty = root.querySelector(".ex-empty");
  const drop = root.querySelector(".ex-drop-note"), summary = root.querySelector(".ex-summary");
  const total = root.querySelector(".ex-total"), limit = root.querySelector(".ex-limit");
  const submit = root.querySelector("[data-dlg='0']");

  function updateSelection() {
    const codes = rows.filter(row => selected.has(row.code)).map(row => row.code);
    const draft = partner ? awayState(tid, "none", kind, { partner, codes }) : null;
    let invalid = false;
    for (const { code, input, reason, remove } of rows) {
      const checked = selected.has(code), unavailable = R.has(code, S);
      // Moving this row can remove credits it previously contributed to Junior classification.
      const preview = !checked && R.plannedIn(code, draft)
        ? awayState(tid, "none", kind, { partner, codes: [...codes, code] }) : draft;
      const block = unavailable ? null : R.evaluate(code, termById[tid].i, preview).blocks[0];
      input.checked = checked;
      input.disabled = unavailable || !!block;
      reason.textContent = block ? exchangeReason(block) : "";
      reason.hidden = !block;
      remove.hidden = !checked || !input.disabled;
      if (checked && input.disabled) invalid = true;
    }
    const sch = draft ? R.termCredits(tid, draft) : 0;
    summary.hidden = !partner;
    total.textContent = t("exTotal", { n: sch, max });
    limit.hidden = sch <= max;
    choice = partner && !invalid && sch <= max ? { partner, codes } : null;
    submit.disabled = !choice;
  }

  function showPartner() {
    const courses = (partner?.courses || []).filter(c => byCode[c.code]);
    const dropped = existing.filter(code => partner && !partner.courses.some(c => c.code === code));
    location.textContent = partner ? (hostLocation(partner) || t("exPelHint")) : "";
    location.hidden = !partner;
    drop.hidden = !dropped.length;
    drop.textContent = dropped.length ? t("exDrops", { codes: isolate(dropped.join(", ")) }) : "";
    empty.hidden = !partner || !!courses.length;
    list.hidden = !courses.length;
    list.innerHTML = courses.map(({ code, host }, i) => {
      const c = byCode[code];
      return `<li class="ex-row">
        <label class="ex-course">
          <span class="ex-check"><input type="checkbox" data-ex-code="${esc(code)}" aria-labelledby="ex-course-${i}" aria-describedby="ex-status-${i} ex-reason-${i}"></span>
          <span class="ex-copy">
            <span class="ex-course-name" id="ex-course-${i}"><bdi dir="ltr"><span class="ex-code">${esc(code)}</span> ${esc(c.title)}</bdi></span>
            <span class="ex-course-host">${esc(t("exHostCourse"))}: <bdi>${esc(host.replace(" ", "\u00a0"))}</bdi></span>
            <span class="ex-status" id="ex-status-${i}">${esc(exchangeStatus(code))}</span>
            <span class="ex-reason" id="ex-reason-${i}" hidden></span>
          </span>
          <span class="ex-sch">${esc(t("exSCH", { n: c.cr }))}</span>
        </label>
        <button class="fc-x" type="button" data-ex-remove="${esc(code)}" aria-label="${esc(t("remove", { c: c.title }))}" hidden>×</button>
      </li>`;
    }).join("");
    list.scrollTop = 0;
    rows = [...list.children].map(row => {
      const input = row.querySelector("input");
      return { code: input.dataset.exCode, input, reason: row.querySelector(".ex-reason"), remove: row.querySelector("[data-ex-remove]") };
    });
    updateSelection();
  }

  select.addEventListener("change", () => {
    partner = partners.find(p => p.id === select.value);
    showPartner();
  });
  list.addEventListener("change", e => {
    const { exCode } = e.target.dataset;
    if (e.target.checked) selected.add(exCode); else selected.delete(exCode);
    updateSelection();
  });
  list.addEventListener("click", e => {
    const remove = e.target.closest("[data-ex-remove]");
    if (!remove) return;
    selected.delete(remove.dataset.exRemove);
    updateSelection();
    const row = rows.find(r => r.code === remove.dataset.exRemove);
    (row.input.disabled ? select : row.input).focus();
  });
  showPartner();
}

/* ---------- Views ---------- */
function viewDashboard() {
  const pr = projection(), a = analyze(), cats = pr.cats;
  const tot = CATS.reduce((x, k) => ({ done: x.done + cats[k].done, now: x.now + cats[k].now, req: x.req + cats[k].req }), { done: 0, now: 0, req: 0 });
  const late = pr.extra > 0;
  const rows = CATS.map(k => {
    const c = cats[k], w = v => Math.min(100, v / c.req * 100);
    const left = Math.max(0, c.req - c.done - c.now - c.plan);
    return `<div class="catrow" style="--c:var(--c-${k})">
      <div class="catname"><span class="dot"></span>${esc(catLabel(k))}</div>
      <div class="bar" role="img" aria-label="${esc(catLabel(k))}: ${c.done} ${esc(t("done"))}, ${c.now} ${esc(t("inProgress"))}, ${c.plan} ${esc(t("planned"))}, ${c.req}">
        <span class="seg-done" style="width:${w(c.done)}%"></span><span class="seg-now" style="width:${Math.min(w(c.now), 100 - w(c.done))}%"></span><span class="seg-plan" style="width:${Math.max(0, Math.min(w(c.plan), 100 - w(c.done) - w(c.now)))}%"></span></div>
      <div class="catnum"><b>${c.done + c.now}</b>/${c.req}<br><span style="color:var(--muted)">${c.done >= c.req ? esc(t("complete")) : left ? esc(t("left", { n: left })) : esc(t("covered"))}</span></div></div>`;
  }).join("");
  return `<div class="wrap">
    <div class="page-head"><div><h1>${esc(t("hello", { name: (S.user && S.user.name) || (ACCOUNT && ACCOUNT.name) || firstName() }))}</h1><p class="sub">${esc(programLabel())}</p></div>
      <a class="btn btn-primary" href="#planner">${esc(t("openPlanner"))}</a></div>
    <div class="kpis">
      <div class="card kpi kpi-grad"><div class="label">${esc(t("projGrad"))}</div><div class="big">${esc(pr.label)}</div>
        <span class="pill ${late ? "pill-late" : "pill-ok"}">${esc(late ? t(pr.extra > 1 ? "lateN" : "late", { n: pr.extra }) : t("onTime"))}</span>
        <p class="note" style="margin-top:8px">${pr.remaining ? esc(t("notCovered", { n: pr.remaining })) : ""}</p></div>
      <div class="card kpi"><div class="label">${esc(t("creditsEarned"))}</div><div class="big">${tot.done}</div><p class="note">${esc(t("ofTotal", { n: tot.req, p: tot.now }))}</p></div>
      <div class="card kpi"><div class="label">${esc(t("scholarship"))}</div><div class="big">${S.scholarship || "–"}</div><p class="note">${S.scholarship ? esc(t("perTerm", { n: S.scholarship })) : esc(t("noneSet"))}</p></div>
    </div>
    <div class="dash-grid one">
      <section class="card"><h2>${esc(t("byCategory"))}</h2><p class="sub">${esc(t("byCategorySub"))}</p>
        <div style="margin-top:10px">${rows}</div>
        <div class="legend"><span><i class="seg-done" style="background:var(--teal)"></i>${esc(t("done"))}</span><span><i class="seg-now"></i>${esc(t("inProgress"))}</span><span><i class="seg-plan"></i>${esc(t("planned"))}</span></div></section>
    </div>
  </div>`;
}

/* ---------- Flowchart view (feature flag in config.js: GP_FEATURES) ---------- */
function flowEnabled() {
  const F = window.GP_FEATURES || {};
  let force = null;
  try { force = sessionStorage.getItem("goplan-flowchart"); } catch (e) {}
  if (force === "1") return !!window.GPFlow;
  if (force === "0" || !F.flowchart || !window.GPFlow || !R.program) return false;
  const allow = F.flowchartUsers || [];
  if (!allow.length) return true;
  if (S.user && (S.user.via === "demo" || S.user.via === "email")) return F.flowchartDemo !== false;
  return !!(S.user && S.user.email && allow.map(x => x.toLowerCase()).includes(S.user.email.toLowerCase()));
}
function plannerTools() {
  if (!flowEnabled()) return "";
  const flow = S.view === "flow";
  return `<div class="view-tools">
    <div class="seg" role="group" aria-label="${esc(t("viewMode"))}">
      <button type="button" data-view="list" aria-pressed="${!flow}">${esc(t("listView"))}</button>
      <button type="button" data-view="flow" aria-pressed="${flow}">${esc(t("flowView"))}</button>
    </div>
    <button class="btn btn-quiet btn-sm" type="button" data-undo ${UNDO.length ? "" : "disabled"} title="${esc(t("undo"))}" aria-label="${esc(t("undo"))}"><span aria-hidden="true">↶</span> <span class="lbl" aria-hidden="true">${esc(t("undo"))}</span></button>
    <button class="btn btn-quiet btn-sm" type="button" data-redo ${REDO.length ? "" : "disabled"} title="${esc(t("redo"))}" aria-label="${esc(t("redo"))}"><span aria-hidden="true">↷</span> <span class="lbl" aria-hidden="true">${esc(t("redo"))}</span></button>
  </div>`;
}
// Word export (wordio.js): a button at the top right of the planner, in both views.
// The smart-planning buttons (suggest.js) go just before it, so they show in both views too.
function ioTools() {
  return `${window.GPSuggest ? GPSuggest.tools() : ""}<div class="io-tools" role="group" aria-label="${esc(t("wd_group"))}">
    <button class="btn btn-primary btn-sm" type="button" data-word-export title="${esc(t("wd_exportHint"))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7.5 8.5 12 4l4.5 4.5M5 15.5V19a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${esc(t("wd_export"))}</span></button>
  </div>`;
}
function viewPlanner() {
  if (S.view === "flow" && flowEnabled()) return window.GPFlow.view(plannerTools(), ioTools());
  const pr = projection(), a = analyze(), sug = suggestions(), sugCodes = new Set(sug.map(s => s.c.code));
  const f = S.f, q = f.q.trim().toLowerCase();
  const list = D.courses.filter(c => status(c.code) === "open" && !sugCodes.has(c.code)
    && (!q || (c.title + " " + c.code).toLowerCase().includes(q))
    && (!f.cat || c.cat === f.cat) && (!f.term || !c.offered || c.offered.includes(f.term))
    && (!f.lvl || levelOf(c) === f.lvl)
    && (!f.cr || String(c.cr) === f.cr) && (!f.met || metNow(c)))
    .sort((x, y) => LEVELS.indexOf(levelOf(x)) - LEVELS.indexOf(levelOf(y)) || x.code.localeCompare(y.code));
  const grouped = LEVELS.map(l => { const cs = list.filter(c => levelOf(c) === l); return cs.length ? `<div class="lvl-head"><span class="lvl lvl-${l}">${esc(t("lvl_" + l))}</span><span>${esc(t("lvlRange", { n: LEVELS.indexOf(l) + 1 }))}</span></div>` + cs.map(c => courseCard(c)).join("") : ""; }).join("");
  const sel = (id, val, opts) => `<select class="field" id="${id}" aria-label="${esc(opts[0][1])}">${opts.map(([v, l]) => `<option value="${v}" ${v === val ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>`;
  const why = s => s.why ? s.why : s.unlocks > 0 ? t("r_unlock", { n: s.unlocks }) : s.fill ? t("r_fill", { cat: catLabel(s.c.cat) }) : t("r_now");
  const shown = BOARD.filter(termVisible);
  // One semester card. Past semesters hold completed courses, the current one in-progress courses (both editable)
  const termCard = tid => {
    const season = seasonOf(tid), ti = termById[tid].i, past = ti < CUR, cur = ti === CUR, off = ti > CUR && isOff(tid);
    const codes = past ? doneIn(tid) : cur ? S.inprog : (S.plan[tid] || []);
    const cr = codes.reduce((x, c) => x + byCode[c].cr, 0);
    const regular = season === "fall" || season === "spring";
    const max = season === "inter" ? 4 : season === "summer" ? 9 : 18;
    const fut = !past && !cur;
    const low = regular && fut && !off && S.scholarship && cr > 0 && cr < S.scholarship;
    const high = cr > max || (season === "inter" && codes.length > 1);
    const info = fut ? a.terms[tid] : null;
    const tw = info ? info.warns.filter(w => w.key === "w_inter" || w.key === "w_min" || w.key === "w_over" || w.key === "w_summer" || w.key === "w_off") : [];
    const away = off ? awayOf(tid) : null;
    const exchange = off && isExchange(tid), host = exchange ? R.exchangePartner(tid, S) : null;
    const sub = past ? t("pastTermSub") : cur ? t("locked") : "";
    return `<section class="term ${season}${cur ? " current" : ""}${past ? " past-t" : ""}${off ? " off" : ""}${away ? " away" : ""}${exchange ? " exchange-term" : ""}" data-term="${off ? "" : tid}" aria-label="${esc(termName(tid))}">
      <div class="term-head"><h3>${esc(termName(tid))}${off ? ` <span class="pill pill-warn">${esc(offLabel(tid))}</span>` : ""}</h3><span class="term-cr ${low ? "low" : ""} ${high ? "high" : ""}">${esc(t("termCredits", { n: cr }))}</span>${cogMenu(tid)}</div>
      ${sub ? `<div class="term-sub">${esc(sub)}</div>` : ""}
      ${off ? `${away ? `<div class="away-banner">${awayIcon(away)}</div>` : ""}
        ${host ? `<div class="ex-term-host"><strong><bdi>${esc(hostName(host))}</bdi></strong>${host.city ? `<span>${esc(hostLocation(host))}</span>` : ""}</div>` : ""}
        <div class="term-sub">${esc(away ? t(exchange ? "kNote_ex" : "kNote_intern") : t("offNote"))}</div>` : ""}
      ${!past && (!off || exchange) ? `<div class="meter"><span class="${low || high ? "low" : ""}" style="width:${Math.min(100, cr / max * 100)}%"></span>${regular && S.scholarship && fut && !off ? `<i style="inset-inline-start:${S.scholarship / 18 * 100}%" title="${esc(t("scholarship"))}"></i>` : ""}</div>` : ""}
      <div class="term-courses">${codes.map(c => courseCard(byCode[c], { term: tid, bad: fut && a.bad.has(tid + "|" + c) })).join("")}
      ${!codes.length && !off ? `<div class="drop-empty">${esc(t(past ? "dropPast" : cur ? "dropNow" : "dropHere"))}</div>` : ""}</div>
      ${exchange ? `<button class="btn btn-quiet ex-term-button" type="button" data-exchange="${tid}">${esc(t("exApproved"))}</button>` : ""}
      ${tw.map(w => `<div class="term-warn">${esc(t(w.key, w.p))}</div>`).join("")}
    </section>`;
  };
  const board = shown.map(termCard).join("");
  // Past semesters: from the semester the student started in, so they can enter or correct what they took
  const pastIds = pastTerms();
  const pastCr = Object.keys(S.done).reduce((x, c) => x + (byCode[c] ? byCode[c].cr : 0), 0);
  const marked = Object.keys(S.done).filter(c => S.done[c] === "X" && byCode[c]);
  const markedCard = marked.length ? `<div class="past-term"><div class="term-head"><h3>${esc(t("markedDone"))}</h3><span class="term-cr">${esc(t("termCredits", { n: marked.reduce((x, c) => x + byCode[c].cr, 0) }))}</span></div>
      <ul>${marked.map(c => `<li><b>${esc(c)}</b> ${esc(byCode[c].title)} <span>${esc(t("cr", { n: byCode[c].cr }))}</span></li>`).join("")}</ul></div>` : "";
  const nPast = pastIds.filter(id => doneIn(id).length).length;
  const pastOpen = S.pastOpen === true || (S.pastOpen == null && !pastCr);
  const past = pastIds.length || marked.length ? `<details class="card past"${pastOpen ? " open" : ""}><summary class="past-sum"><b>${esc(t("pastTitle"))}</b> <span>${esc(pastCr ? t("pastSum", { n: nPast, c: pastCr }) : t("pastEmpty", { t: termName(pastIds[0] || D.student.firstTerm) }))}</span></summary>
      <p class="hint past-hint">${esc(t("pastHint"))}</p><div class="board past-board">${pastIds.map(termCard).join("")}</div>${markedCard ? `<div class="past-grid">${markedCard}</div>` : ""}</details>` : "";
  return `<div class="wrap">
    <div class="page-head"><div><h1>${esc(t("navPlan"))}</h1>${plannerTools()}
      <div class="plan-summary" style="margin-top:8px"><span>${esc(t("projGrad"))}: <b>${esc(pr.label)}</b></span>
      <span class="pill ${pr.extra ? "pill-late" : "pill-ok"}">${esc(pr.extra ? t(pr.extra > 1 ? "lateN" : "late", { n: pr.extra }) : t("onTime"))}</span>
</div></div>${ioTools()}</div>
    <button class="cat-tab" type="button" data-cat-toggle aria-expanded="${!!S.catOpen}" aria-controls="catalog"><span aria-hidden="true">☰</span> ${esc(t("catOpenBtn"))}</button>
    <div class="planner${S.catOpen ? " cat-open" : ""}">
      <aside class="card catalog drawer${S.catOpen ? " open" : ""}" id="catalog" aria-label="${esc(t("catalog"))}" ${S.catOpen ? "" : "inert"}>
        <div class="drawer-head"><h2>${esc(t("catalog"))}</h2><button class="fc-x" type="button" data-cat-toggle aria-label="${esc(t("catClose"))}">×</button></div>
        <div class="filters">
          <input class="field full" id="f-q" type="search" placeholder="${esc(t("search"))}" aria-label="${esc(t("search"))}" value="${esc(f.q)}">
          ${sel("f-cat", f.cat, [["", t("allCats")], ...CATS.map(k => [k, catLabel(k)])])}
          ${sel("f-term", f.term, [["", t("anyTerm")], ["F", t("fall")], ["S", t("spring")], ["U", t("summer")], ["I", t("inter")]])}
          ${sel("f-lvl", f.lvl || "", [["", t("anyLevel")], ...LEVELS.map(l => [l, t("lvl_" + l)])])}
          ${sel("f-cr", f.cr, [["", t("anyCredits")], ...[...new Set(D.courses.map(c => c.cr))].sort().map(n => [String(n), t("cr", { n })])])}
          <label class="toggle"><input type="checkbox" id="f-met" ${f.met ? "checked" : ""}>${esc(t("prereqMet"))}</label>
        </div>
        <div class="scroll-list">
          <div class="list-head"><h3>★ ${esc(t("suggested"))}</h3></div>
          <p class="hint">${esc(t("suggestedSub"))}</p>
          ${window.GPSuggest ? GPSuggest.suggestHint() : ""}
          ${sug.map(s => courseCard(s.c, { star: true, why: why(s) })).join("")}
          <div class="list-head"><h3>${esc(t("catalog"))}</h3><span>${esc(t("showing", { n: list.length }))}</span></div>
          ${list.length ? grouped : `<p class="hint">${esc(t("noResults"))}</p>`}
        </div>
      </aside>
      <div style="min-width:0">
        ${past}
        <div class="board-wrap"><div class="board">${board}</div></div>
      </div>
    </div></div>`;
}

function viewPreferences() {
  const opt = (type, name, val, checked, title, hint) => `<label class="opt"><input type="${type}" name="${name}" value="${val}" ${checked ? "checked" : ""}><span><b>${esc(title)}</b><small>${esc(hint)}</small></span></label>`;
  return `<div class="wrap">
    <div class="page-head"><div><h1>${esc(t("prefsTitle"))}</h1></div></div>
    <div class="prefs">
      <section class="card"><h2>${esc(t("language"))}</h2>
        <div class="lang-big">${[["en", "English"], ["ar", "العربية"], ["fr", "Français"]].map(([k, l]) => `<button type="button" data-lang="${k}" aria-pressed="${S.lang === k}">${l}</button>`).join("")}</div>
        <h2 style="margin-top:26px">${esc(t("themeLabel"))}</h2><p class="sub">${esc(t("themeHint"))}</p>
        <div class="chips" role="group" aria-label="${esc(t("themeLabel"))}">${[["system", "themeSystem"], ["light", "themeLight"], ["dark", "themeDark"]].map(([v, k]) => `<button type="button" data-theme-set="${v}" aria-pressed="${(S.theme || "system") === v}">${esc(t(k))}</button>`).join("")}</div>
        <h2 style="margin-top:26px">${esc(t("accessibility"))}</h2>${a11yOptions()}</section>
      ${IS_STAFF ? "" : `<section class="card"><h2>${esc(t("majorLabel"))}</h2><p class="sub">${esc(t("majorPrefsSub"))}</p>
        <div class="major-grid compact">${majorCards(MAJOR)}</div>
        <h2 style="margin-top:26px">${esc(t("minorLabel"))}</h2><p class="sub">${esc(t(window.GP_MINOR_REQUIRED ? "minorSubReq" : "minorSubOpt"))}</p>
        <div class="major-grid compact minor-grid">${minorCards()}</div>
        <h2 style="margin-top:26px">${esc(t("scholarshipLabel"))}</h2><p class="sub">${esc(t("scholarshipHint"))}</p>
        <div class="chips">${[0, 12, 15].map(v => `<button type="button" data-schol="${v}" aria-pressed="${S.scholarship === v}">${v ? esc(t("perTerm", { n: v })) : esc(t("none"))}</button>`).join("")}</div>
        <p style="margin-top:26px"><button class="btn btn-quiet" type="button" id="reset">${esc(t("reset"))}</button></p></section>`}
    </div></div>`;
}
function a11yOptions() {
  return [["hc", "contrast"], ["dys", "dyslexia"], ["large", "large"]].map(([k, l]) =>
    `<label class="opt"><input type="checkbox" data-a11y="${k}" ${S.a11y[k] ? "checked" : ""}><span><b>${esc(t(l))}</b><small>${esc(t(l + "Hint"))}</small></span></label>`).join("");
}

/* University view from the database (server.py): counted with SQL from every student's saved plan, faculty and admin only */
let UNI = null, UNI_MAJOR = "all", UNI_LOADING = false, UNI_ERR = false;
function loadUniversity() {
  if (UNI_LOADING) return;
  UNI_LOADING = true; UNI_ERR = false;
  api(`api/university?major=${encodeURIComponent(UNI_MAJOR)}&a=F27&b=S28`).then(d => { UNI = d; }).catch(() => { UNI_ERR = true; })
    .finally(() => { UNI_LOADING = false; if (S.signedIn && route() === "university") render(); });
}
function viewUniversityDB() {
  const A = "F27", B = "S28";
  const tabs = `<div class="seg uni-tabs" role="group" aria-label="${esc(t("majorLabel"))}">${[["all", t("uniAll")], ...MAJORS.map(m => [m.id, m.short])].map(([v, l]) => `<button type="button" data-uni-major="${v}" aria-pressed="${UNI_MAJOR === v}">${esc(l)}</button>`).join("")}</div>`;
  const head = min => `<div class="page-head"><div><h1>${esc(t("uniTitle"))}</h1><p class="sub" style="max-width:60ch">${esc(t("uniSub"))}</p>${tabs}</div>${min ? `<span class="pill pill-warn">${esc(t("minClass", { n: min }))}</span>` : ""}</div>`;
  if (!UNI || UNI.major !== UNI_MAJOR) {
    if (!UNI_ERR) loadUniversity();
    return `<div class="wrap">${head(0)}<section class="card"><p class="hint">${esc(t(UNI_ERR ? "uniError" : "uniLoading"))}</p></section></div>`;
  }
  const d = UNI, min = d.minClass, low = x => x > 0 && x < min;
  // Courses that need a decision first (too small in one term, enough together), then any too small, then the busiest
  const rank = x => low(x.a) && x.a + x.b >= min ? 0 : low(x.a) || low(x.b) ? 1 : 2;
  const list = d.demand.filter(x => x.a + x.b > 0).sort((p, q) => rank(p) - rank(q) || (q.a + q.b) - (p.a + p.b) || p.code.localeCompare(q.code)).slice(0, 12);
  const max = Math.max(min * 2, ...list.map(x => Math.max(x.a, x.b)));
  const bar = (id, n) => `<div class="dbar"><span>${esc(termName(id))}</span><div class="track"><div class="fill ${low(n) ? "low" : ""}" style="width:${Math.min(100, n / max * 100)}%"></div><i style="inset-inline-start:${min / max * 100}%"></i></div><b>${n}</b></div>`;
  const rows = list.map(x => {
    const flag = low(x.a) && x.a + x.b >= min ? `<span class="pill pill-warn">${esc(t("suggestMove", { t: termName(B) }))}</span>` : low(x.a) || low(x.b) ? `<span class="pill pill-late">${esc(t("lowDemand"))}</span>` : `<span class="pill pill-ok">${esc(t("healthy"))}</span>`;
    return `<div class="drow"><div><div class="t">${esc(x.title)}</div><div class="c">${esc(x.code)}</div></div><div class="dbars">${bar(A, x.a)}${bar(B, x.b)}</div><div>${flag}</div></div>`;
  }).join("") || `<p class="hint">${esc(t("uniNone"))}</p>`;
  const ex = list.find(x => rank(x) === 0) || list[0] || { code: "", title: "" };
  const ex3 = ["bilateral", "isep", "pel"], n = d.students;
  const pct = v => (n ? Math.round(v / n * 1000) / 10 : 0).toLocaleString(S.lang) + "%";
  const awayCard = [A, B].map(id => {
    const w = d.away[id] || {}, cnt = k => w[k] || 0;
    const rr = [["off", t("offLabel"), cnt("off")], ["exchange", t("k_exchange"), ex3.reduce((s, k) => s + cnt(k), 0)], ["intern", t("k_intern"), cnt("intern")]];
    const top = Math.max(...rr.map(r => r[2]));
    return `<div class="rate-term"><h3>${esc(termName(id))}</h3><p class="sub">${esc(t("rateOf", { n }))}</p>
      ${rr.map(([k, label, v]) => `<div class="rate-row rate-${k}"><span>${esc(label)}</span><div class="track"><div class="fill" style="width:${top ? v / top * 100 : 0}%"></div></div><b>${pct(v)}</b><small>${esc(t("nStudents", { n: v }))}</small></div>`).join("")}
      <div class="rate-split">${ex3.map(k => `<span>${awayIcon(k)}<b>${esc(t("k_" + k))}</b> ${pct(cnt(k))}</span>`).join("")}</div></div>`;
  }).join("");
  return `<div class="wrap">${head(min)}
    <p class="db-note">${esc(t("uniFromDb", { n }))}</p>
    <div class="uni">
      <section class="card">${rows}</section>
      <section class="card rates"><h2>${esc(t("rateTitle"))}</h2><p class="sub">${esc(t("rateSub"))}</p><div class="rate-grid">${awayCard}</div></section>
      ${ex.code ? `<section class="card"><h2>${esc(t("notifyTitle"))}</h2>
        <div class="email"><div class="from">GoPlan · ${esc(ex.code)}</div>${esc(t("notifyBody", { a: termName(A), b: termName(B), c: ex.title }))}</div>
        <p class="sub" style="margin-top:10px">${esc(t("notifyNote"))}</p></section>` : ""}
    </div></div>`;
}
function viewUniversity() {
  if (DB) return viewUniversityDB();
  const A = "F27", B = "S28";
  const rows = D.demand.filter(d => byCode[d.code]).map(d => {
    const c = byCode[d.code], mine = plannedTerm(d.code);
    const a = d[A] + (mine === A ? 1 : 0), b = d[B] + (mine === B ? 1 : 0);
    const max = 40, low = x => x > 0 && x < D.minClass;
    const bar = (id, n) => `<div class="dbar"><span>${esc(termName(id))}</span><div class="track"><div class="fill ${low(n) ? "low" : ""}" style="width:${Math.min(100, n / max * 100)}%"></div><i style="inset-inline-start:${D.minClass / max * 100}%"></i></div><b>${n}</b></div>`;
    const flag = low(a) && a + b >= D.minClass ? `<span class="pill pill-warn">${esc(t("suggestMove", { t: termName(B) }))}</span>` : low(a) || low(b) ? `<span class="pill pill-late">${esc(t("lowDemand"))}</span>` : `<span class="pill pill-ok">${esc(t("healthy"))}</span>`;
    return `<div class="drow"><div><div class="t">${esc(c.title)}</div><div class="c">${esc(c.code)}</div></div><div class="dbars">${bar(A, a)}${bar(B, b)}</div><div>${flag}</div></div>`;
  }).join("");
  // Example notice: the first course whose Fall demand is too low but would fill a class in Spring (each major has its own)
  const lowA = d => d[A] > 0 && d[A] < D.minClass && d[A] + d[B] >= D.minClass;
  const ex = byCode[(D.demand.find(d => byCode[d.code] && lowA(d)) || D.demand.find(d => byCode[d.code]) || {}).code] || { code: "", title: "" };
  // Semester off, exchange and internship rates, from saved plans (the demo student's own choice is counted too)
  const AW = D.away || {};
  const awayCard = [A, B].filter(id => AW[id]).map(id => {
    const d = AW[id], mine = awayOf(id) || (isOff(id) ? "off" : null), n = d.students;
    const cnt = k => (d[k] || 0) + (mine === k ? 1 : 0);
    const ex3 = ["bilateral", "isep", "pel"];
    const rows = [["off", t("offLabel"), cnt("off")], ["exchange", t("k_exchange"), ex3.reduce((x, k) => x + cnt(k), 0)], ["intern", t("k_intern"), cnt("intern")]];
    const top = Math.max(...rows.map(r => r[2]));
    const pct = v => (Math.round(v / n * 1000) / 10).toLocaleString(S.lang) + "%";
    return `<div class="rate-term"><h3>${esc(termName(id))}</h3><p class="sub">${esc(t("rateOf", { n }))}</p>
      ${rows.map(([k, label, v]) => `<div class="rate-row rate-${k}"><span>${esc(label)}</span><div class="track"><div class="fill" style="width:${top ? v / top * 100 : 0}%"></div></div><b>${pct(v)}</b><small>${esc(t("nStudents", { n: v }))}</small></div>`).join("")}
      <div class="rate-split">${ex3.map(k => `<span>${awayIcon(k)}<b>${esc(t("k_" + k))}</b> ${pct(cnt(k))}</span>`).join("")}</div></div>`;
  }).join("");
  return `<div class="wrap">
    <div class="page-head"><div><h1>${esc(t("uniTitle"))}</h1><p class="sub" style="max-width:60ch">${esc(t("uniSub"))}</p></div><span class="pill pill-warn">${esc(t("minClass", { n: D.minClass }))}</span></div>
    <div class="uni">
      <section class="card">${rows}</section>
      <section class="card rates"><h2>${esc(t("rateTitle"))}</h2><p class="sub">${esc(t("rateSub"))}</p><div class="rate-grid">${awayCard}</div></section>
      <section class="card"><h2>${esc(t("notifyTitle"))}</h2>
        <div class="email"><div class="from">GoPlan · ${esc(ex.code)}</div>${esc(t("notifyBody", { a: termName(A), b: termName(B), c: ex.title }))}</div>
        <p class="sub" style="margin-top:10px">${esc(t("notifyNote"))}</p></section>
    </div></div>`;
}

/* ---------- Majors: asked on first open, changeable in Preferences ---------- */
const majorName = m => (m.name && (m.name[S.lang] || m.name.en)) || m.id;
// "B.S. in Computer Science (BSCSC)" in English; the program's own label in French and Arabic
const degreeName = m => { if (!m) return ""; const d = (window.GP_MAJOR_DATA || {})[m.id], L = d && d.programLabel; return S.lang !== "en" && L && L[S.lang] ? `${L[S.lang]} (${m.id})` : m.degree || m.id; };
function programLabel() {
  const L = D.programLabel, base = L ? (L[S.lang] || L.en) : majorName(MAJORS.find(m => m.id === MAJOR) || { id: MAJOR });
  const m = minorOf(window.GP_MINOR);
  return m ? t("withMinor", { p: base, m: minorName(m) }) : base;
}
function majorCards(cur, attr = "data-major") {
  return MAJORS.map(m => {
    const ready = window.GP_MAJOR_READY ? window.GP_MAJOR_READY(m.id) : m.id === "BSCSC";
    return `<button class="major-card${m.id === cur ? " on" : ""}" type="button" ${attr}="${m.id}" ${ready ? "" : "disabled"} aria-pressed="${m.id === cur}">
      <span class="major-short">${esc(m.short)}</span><b>${esc(majorName(m))}</b><small>${esc(ready ? degreeName(m) : t("majorSoon"))}</small></button>`;
  }).join("");
}
function showMajorPicker(firstTime, cur) {
  const old = document.querySelector(".major-root"); if (old) old.remove();
  const root = document.createElement("div"); root.className = "major-root";
  root.innerHTML = `<div class="major-panel" role="dialog" aria-modal="true" aria-labelledby="major-t">
    <div class="major-brand"><svg class="logo" viewBox="0 0 32 32" aria-hidden="true"><use href="#route"/></svg><span>GoPlan</span></div>
    <h2 id="major-t">${esc(t("majorTitle"))}</h2><p class="sub">${esc(t("majorSub"))}</p>
    <div class="major-grid">${majorCards(firstTime ? cur || null : MAJOR)}</div>
    ${firstTime ? "" : `<p style="margin-top:14px"><button class="btn btn-quiet" type="button" data-major-close>${esc(t("cancel"))}</button></p>`}</div>`;
  document.body.appendChild(root);
  const f = root.querySelector(".major-card:not([disabled])"); if (f) f.focus();
}
function chooseMajor(id) {
  // A change of major keeps the student's record: preview what counts first (switchPreview), then move it
  if (id !== MAJOR && ACCOUNT && S.signedIn) { const r = document.querySelector(".major-root"); if (r) r.remove(); switchPreview("major", id); return; }
  try { localStorage.setItem("goplan-major", id); sessionStorage.setItem("goplan-major-asked", "1"); } catch (e) {}
  save();
  if (id !== MAJOR) { location.reload(); return; }
  const r = document.querySelector(".major-root"); if (r) r.remove();
  render();
}

/* ---------- Minors (minors.js): majors.js puts the student's minor into the catalog ---------- */
const MINORS = window.GP_MINORS || [];
const minorOf = id => MINORS.find(m => m.id === id) || null;
const minorName = m => (m.name && (m.name[S.lang] || m.name.en)) || m.id;
const majorShort = id => (MAJORS.find(m => m.id === id) || { short: id }).short;
function minorCards() {
  const open = window.GP_MINOR_OPEN || (() => true), cur = window.GP_MINOR || null;
  const card = (id, tag, title, sub, ok) => `<button class="major-card${id === cur ? " on" : ""}" type="button" data-minor="${id || ""}" ${ok ? "" : "disabled"} aria-pressed="${id === cur}"><span class="major-short">${esc(tag)}</span><b>${esc(title)}</b><small>${esc(sub)}</small></button>`;
  return (window.GP_MINOR_REQUIRED ? "" : card(null, "–", t("minorNone"), t("minorNoneSub"), true))
    + MINORS.map(m => card(m.id, m.id, minorName(m), open(m) ? t("minorSch", { n: m.sch || 15 }) : t("minorNotFor", { m: majorShort(MAJOR) }), open(m))).join("");
}

/* ---------- Test accounts: sign in with a university email (students.js; faculty and admin in config.js) ---------- */
const STUDENTS = window.GP_STUDENTS || [];
const STAFF = (window.GP_STAFF || []).map(x => ({ ...x, email: String(x.email || "").trim().toLowerCase() }));
const staffOf = email => STAFF.find(x => x.email === String(email || "").trim().toLowerCase()) || null;
// "h.chakiri@aui.ma" -> "H. Chakiri", "ah.mohammed@aui.ma" -> "A.H. Mohammed" (config.js may give a name instead)
const staffName = x => x.name || (([ini, fam]) => fam ? `${ini.toUpperCase().split("").join(".")}. ${fam.charAt(0).toUpperCase()}${fam.slice(1)}` : ini)(x.email.split("@")[0].split("."));
const roleLabel = r => t(r === "admin" ? "roleAdmin" : r === "faculty" ? "roleFaculty" : "roleStudent");
const studentMeta = st => { const mn = minorOf(st.minor); return [majorShort(st.major), t("wz_y" + st.year), mn ? t("stMinorOf", { m: minorName(mn) }) : ""].filter(Boolean).join(", "); };
// Accept "o.benali" for "o.benali@aui.ma"
const normEmail = raw => { const v = String(raw || "").trim().toLowerCase().replace(/\s+/g, ""); return v && !v.includes("@") ? v + "@aui.ma" : v; };
function drawSignin() {
  const box = $("#sid-try"), inp = $("#sid");
  const feat = (window.GP_STUDENTS_FEATURED || []).map(e => STUDENTS.find(x => x.email === e)).filter(Boolean);
  const fac = STAFF.find(x => x.role === "faculty"), adm = STAFF.find(x => x.role === "admin");
  if (inp) inp.placeholder = t("idPlaceholder", { id: feat[0] ? feat[0].email : "name@aui.ma" });
  if (!box) return;
  const chip = (email, tag, name, what) => `<button type="button" class="sid-chip" data-email="${esc(email)}" aria-label="${esc(t("stSignIn", { name }))} (${esc(email)}, ${esc(what)})"><b>${esc(email)}</b><span>${esc(tag)}</span></button>`;
  box.innerHTML = `<span class="sid-try-l">${esc(t("idTry"))}</span>`
    + feat.map(st => chip(st.email, majorShort(st.major), st.name, studentMeta(st))).join("")
    + [fac, adm].filter(Boolean).map(x => chip(x.email, roleLabel(x.role), staffName(x), roleLabel(x.role))).join("")
    + `<button type="button" class="linkish" data-students>${esc(t("idBrowse", { n: STUDENTS.length + STAFF.length }))}</button>`;
}
// Faculty and admin: no plan of their own; they open the University view
function staffSignIn(x, via) {
  let mine = null; try { mine = JSON.parse(localStorage.getItem("goplan-user-" + x.email) || "null"); } catch (e) {}
  const a = { id: "staff-" + x.email, email: x.email, name: staffName(x), role: x.role, via, created: (mine && mine.created) || new Date().toISOString(), pending: true };
  try {
    Object.keys(localStorage).filter(k => k.startsWith("goplan-mockup-v2") && !k.includes("@")).forEach(k => localStorage.removeItem(k));
    localStorage.setItem("goplan-account", JSON.stringify(a));
    localStorage.setItem("goplan-user-" + x.email, JSON.stringify({ created: a.created }));
  } catch (e) {}
  location.hash = "#university"; location.reload();
}
function signInWithEmail(raw) {
  const email = normEmail(raw), inp = $("#sid"), err = $("#sid-err");
  const fail = key => { if (err) { err.textContent = t(key, { id: email }); err.hidden = false; } if (inp) { inp.setAttribute("aria-invalid", "true"); inp.focus(); } };
  if (!email) return fail("idErrEmpty");
  if (DB) { // the server checks the email in its database and opens a session (an HttpOnly cookie)
    signinMsg("idSigningIn", true);
    api("api/login", "POST", { email }).then(({ me }) => {
      const staff = me.role === "faculty" || me.role === "admin";
      try {
        Object.keys(localStorage).filter(k => k.startsWith("goplan-mockup-v2") && !k.includes("@")).forEach(k => localStorage.removeItem(k));
        localStorage.setItem("goplan-account", JSON.stringify({ id: (staff ? "staff-" : "em-") + me.email, email: me.email, name: me.name, role: me.role, year: me.year, minor: me.minor, data: staff ? undefined : "generated", via: "email", created: me.created, pending: true }));
        if (me.major) localStorage.setItem("goplan-major", me.major);
      } catch (e) {}
      const r = document.querySelector(".fc-modal-root"); if (r) r.remove();
      location.hash = staff ? "#university" : "#dashboard"; location.reload();
    }).catch(st => { signinMsg(null); closeDialog(); fail(st === 404 ? "idErrUnknown" : "dbDown"); });
    return;
  }
  const staff = staffOf(email), st = staff ? null : STUDENTS.find(x => x.email === email);
  if (!staff && !st) { closeDialog(); return fail("idErrUnknown"); }
  const r = document.querySelector(".fc-modal-root"); if (r) r.remove();
  if (inp) inp.value = email;
  signinMsg("idSigningIn", true);
  if (staff) return staffSignIn(staff, "email");
  // The student's own choices on this device (a change of major or minor) win over the test list
  let mine = null; try { mine = JSON.parse(localStorage.getItem("goplan-user-" + email) || "null"); } catch (e) {}
  const major = mine && mine.major && (!window.GP_MAJOR_READY || window.GP_MAJOR_READY(mine.major)) ? mine.major : st.major;
  const minor = mine && Object.prototype.hasOwnProperty.call(mine, "minor") ? mine.minor : st.minor;
  const a = { id: "em-" + email, email, name: st.name, year: st.year, minor, data: "generated", via: "email", created: (mine && mine.created) || new Date().toISOString(), pending: true };
  try {
    // A temporary demo account and its plans go, as on sign-out; every email keeps its own plan
    Object.keys(localStorage).filter(k => k.startsWith("goplan-mockup-v2") && !k.includes("@")).forEach(k => localStorage.removeItem(k));
    localStorage.setItem("goplan-account", JSON.stringify(a)); localStorage.setItem("goplan-major", major);
    localStorage.setItem("goplan-user-" + email, JSON.stringify({ major, minor, created: a.created }));
    sessionStorage.setItem("goplan-major-asked", "1");
  } catch (e) {}
  location.hash = "#dashboard"; location.reload();
}
function studentRows(q) {
  // Every word typed must start a word of the row: "EMS" finds EMS students, not "Systems"
  const qs = String(q || "").toLowerCase().split(/[\s,·]+/).filter(Boolean);
  // An email counts as a word and so do its parts ("benali", "o.benali", "o.benali@aui.ma" all find o.benali@aui.ma)
  const hit = words => { const all = words.join(" ").toLowerCase(), toks = [...all.split(/[\s,·:()]+/), ...all.split(/[\s,·:()@.]+/)]; return qs.every(w => toks.some(x => x.startsWith(w))); };
  const row = (email, name, meta) => `<li><button type="button" class="st-row" data-email="${esc(email)}" aria-label="${esc(t("stSignIn", { name }))} (${esc(email)}, ${esc(meta)})"><span class="st-name">${esc(name)}</span><span class="st-mail">${esc(email)}</span><span class="st-meta">${esc(meta)}</span></button></li>`;
  const staff = STAFF.filter(x => hit([x.email, staffName(x), roleLabel(x.role), t("navUni")])).map(x => row(x.email, staffName(x), `${roleLabel(x.role)}, ${t("navUni")}`));
  const studs = STUDENTS.filter(st => hit([st.email, st.name, studentMeta(st), majorName(MAJORS.find(x => x.id === st.major) || { id: st.major })])).map(st => row(st.email, st.name, studentMeta(st)));
  const out = (staff.length ? `<li class="st-head">${esc(t("stStaffHead"))}</li>${staff.join("")}` : "") + (studs.length ? `<li class="st-head">${esc(t("stStudentsHead", { n: studs.length }))}</li>${studs.join("")}` : "");
  return out || `<li class="st-none">${esc(t("stNone"))}</li>`;
}
function openStudents() {
  const old = document.querySelector(".fc-modal-root"); if (old) old.remove();
  dlgActions = []; dlgOpener = document.activeElement;
  const root = document.createElement("div"); root.className = "fc-modal-root";
  root.innerHTML = `<div class="fc-backdrop" data-fc-close></div><div class="fc-modal gp-dlg st-modal" role="dialog" aria-modal="true" aria-labelledby="st-t" tabindex="-1">
    <div class="fc-mhead"><div><h2 id="st-t">${esc(t("stTitle"))}</h2></div><button class="fc-x" type="button" data-fc-close aria-label="${esc(t("close"))}">×</button></div>
    <p>${esc(t("stSub"))}</p>
    <input class="field st-q" id="st-q" type="search" autocomplete="off" spellcheck="false" placeholder="${esc(t("stSearch"))}" aria-label="${esc(t("stSearch"))}" aria-controls="st-list">
    <ul class="st-list" id="st-list" aria-live="polite">${studentRows("")}</ul></div>`;
  document.body.appendChild(root);
  $("#st-q").focus();
}

/* ---------- Switching major or minor: the student's record moves with them ----------
   Completed and in-progress courses stay. Each one counts in the new program when its catalog lists it (or an old
   code of it), otherwise as a free elective while there is room, otherwise as extra credit. Planned courses the
   new program lists stay planned; the others go back to the catalog. GoPlan shows all of this before the switch. */
function programFor(major, minorId) {
  const base = window.GP_MAJOR_DATA[major], mn = minorOf(minorId), P0 = (window.GP_PROGRAMS || {})[major];
  const courses = {};
  base.courses.forEach(c => { if (c.cat !== "min" && !c.outside) courses[c.code] = c; });
  if (mn) mn.courses.forEach(c => { if (!courses[c.code]) courses[c.code] = { ...c, cat: "min" }; });
  const req = {};
  for (const [k, v] of Object.entries(base.requirements)) { if (k === "min") continue; if (k === "ele" && mn) req.min = mn.sch || 15; req[k] = v; }
  if (mn && !req.min) req.min = mn.sch || 15;
  return { major, minor: mn, courses, req, aliases: (P0 && P0.aliases) || {}, catLabels: base.catLabels || {} };
}
// Equivalent course codes across the charts (their "same course as" aliases, e.g. ACC 2301 = EGR 2391)
const EQUIV = (() => {
  const m = {}, link = (a, b) => { (m[a] = m[a] || new Set()).add(b); (m[b] = m[b] || new Set()).add(a); };
  for (const P0 of Object.values(window.GP_PROGRAMS || {})) for (const [a, b] of Object.entries(P0.aliases || {})) link(a, b);
  return m;
})();
// The student's state in another program: the same record and semesters, codes mapped to that catalog.
// Two codes of one course become one entry (the earliest semester is kept).
function transfer(prog) {
  const known = c => !!prog.courses[c];
  const to = c => known(c) ? c : prog.aliases[c] && known(prog.aliases[c]) ? prog.aliases[c] : [...(EQUIV[c] || [])].find(known) || c;
  const rank = tid => tid === "X" || !termById[tid] ? 1e9 : termById[tid].i;
  const done = {};
  for (const [c, tid] of Object.entries(S.done)) { const k = to(c); if (!(k in done) || rank(tid) < rank(done[k])) done[k] = tid; }
  const inprog = [];
  for (const c of S.inprog) { const k = to(c); if (!(k in done) && !inprog.includes(k)) inprog.push(k); }
  const seen = new Set([...Object.keys(done), ...inprog]), plan = {};
  for (const tid of Object.keys(S.plan).sort((a, b) => rank(a) - rank(b))) {
    const keep = [];
    for (const c of S.plan[tid] || []) { const k = to(c); if (!known(k) || seen.has(k)) continue; seen.add(k); keep.push(k); }
    if (keep.length) plan[tid] = keep;
  }
  const same = prog.major === MAJOR;
  return { ...S, done, inprog, plan, slots: same ? S.slots : {}, track: same ? S.track : null };
}
// That program's catalog as majors.js builds it after the switch: its courses, the minor's, and "outside" courses
function targetData(prog, st) {
  const base = window.GP_MAJOR_DATA[prog.major], courses = Object.values(prog.courses).map(c => ({ ...c })), have = new Set(courses.map(c => c.code));
  for (const code of [...Object.keys(st.done), ...st.inprog]) {
    if (have.has(code)) continue;
    const c = byCode[code] || (window.GP_COURSE_INDEX || {})[code];
    if (!c) continue;
    courses.push({ code, title: c.title, cr: c.cr, cat: "ele", outside: true }); have.add(code);
  }
  return { ...base, courses, requirements: prog.req, terms: D.terms, onTimeTerm: D.onTimeTerm, student: { ...D.student, programId: prog.major } };
}
// What counts after the switch, with the same rules engine and credit assignment the planner will then use
function weigh(prog) {
  const st = transfer(prog), D2 = targetData(prog, st), R2 = R.make(D2, (window.GP_PROGRAMS || {})[prog.major] || null);
  const asg = R2.assign(st), cats = Object.keys(prog.req), rec = {}, all = {};
  cats.forEach(k => { rec[k] = 0; all[k] = 0; });
  const planned = new Set(Object.values(st.plan).flat()), outside = [];
  let total = 0, count = 0, eleIn = 0;
  for (const c of D2.courses) {
    const s = st.done[c.code] ? "done" : st.inprog.includes(c.code) ? "now" : planned.has(c.code) ? "plan" : null;
    if (!s) continue;
    const k = R2.catOf(c.code, st, asg);
    if (all[k] !== undefined) all[k] += c.cr;
    if (s === "plan") continue;
    count++; total += c.cr;
    if (rec[k] !== undefined) rec[k] += c.cr;
    if (c.outside) outside.push({ code: c.code, cr: c.cr }); else if (k === "ele") eleIn += c.cr;
  }
  let room = Math.max(0, (prog.req.ele || 0) - eleIn);
  const free = [], extra = [];
  for (const o of outside) { if (prog.req.ele !== undefined && o.cr <= room) { free.push(o); room -= o.cr; } else extra.push(o); }
  let last = CUR, planAll = 0, planKept = 0;
  const blocked = [];
  for (const [tid, cs] of Object.entries(S.plan)) if (termById[tid] && isFuture(tid)) planAll += cs.length;
  for (const [tid, cs] of Object.entries(st.plan)) {
    if (!termById[tid] || !isFuture(tid)) continue;
    planKept += cs.length;
    if (cs.length && termById[tid].i > last) last = termById[tid].i;
    for (const c of cs) if (!R2.evaluate(c, R2.tIndex[tid], st).ok) blocked.push({ code: c, tid });
  }
  const remaining = cats.reduce((a, k) => a + Math.max(0, prog.req[k] - all[k]), 0);
  return { st, rec, free, extra, total, count, planAll, planKept, blocked, grad: gradAfter(last, remaining) };
}
function richDialog(title, html, buttons, cls = "") {
  const old = document.querySelector(".fc-modal-root"); if (old) old.remove();
  dlgActions = buttons.map(b => b.run); dlgOpener = document.activeElement;
  const root = document.createElement("div"); root.className = "fc-modal-root";
  root.innerHTML = `<div class="fc-backdrop" data-fc-close></div><div class="fc-modal gp-dlg ${cls}" role="dialog" aria-modal="true" aria-labelledby="gp-dlg-t" tabindex="-1">
    <div class="fc-mhead"><div><h2 id="gp-dlg-t">${esc(title)}</h2></div><button class="fc-x" type="button" data-fc-close aria-label="${esc(t("close"))}">×</button></div>
    ${html}<div class="fc-actions">${buttons.map((b, i) => `<button class="btn ${b.primary ? "btn-primary" : "btn-quiet"}" type="button" data-dlg="${i}">${esc(b.label)}</button>`).join("")}</div></div>`;
  document.body.appendChild(root);
  root.querySelector("[data-dlg]").focus();
}
function switchPreview(kind, id) {
  const curMinor = window.GP_MINOR || null, notes = [];
  let major = MAJOR, minorId = curMinor;
  if (kind === "major") {
    major = id;
    const needs = (window.GP_MAJOR_DATA[id].requirements.min || 0) > 0, open = m => !(m.notFor || []).includes(id), had = minorOf(curMinor);
    if (had && !open(had)) { notes.push(t("swMinorLost", { x: minorName(had), m: majorShort(id) })); minorId = null; }
    if (needs && !minorId) { const pick = MINORS.find(m => m.id === "BUS" && open(m)) || MINORS.find(open); if (pick) { minorId = pick.id; notes.push(t("swMinorReq", { m: majorShort(id), x: minorName(pick) })); } }
    else if (!needs && minorId) notes.push(t("swMinorKeep", { x: minorName(minorOf(minorId)), m: majorShort(id) }));
  } else minorId = id || null;
  const prog = programFor(major, minorId), w = weigh(prog), now = projection();
  const catName = k => { const L = prog.catLabels[k]; return L ? (L[S.lang] || L.en) : t(k); };
  const sch = n => t("swSch", { n });
  const group = (cls, label, list) => list.length ? `<div class="sw-group ${cls}"><b>${esc(label)}: ${esc(sch(list.reduce((a, o) => a + o.cr, 0)))}</b><p>${list.map(o => esc(o.code)).join(", ")}</p></div>` : "";
  const totalNow = Object.values(D.requirements).reduce((a, b) => a + b, 0), totalNew = Object.values(prog.req).reduce((a, b) => a + b, 0);
  const later = regIndex(w.grad.season, w.grad.year) - regIndex(now.season, now.year);
  const html = `${w.count ? `<p>${esc(t("swIntro", { n: w.count, c: w.total }))}</p>
    <ul class="sw-cats">${Object.keys(prog.req).map(k => `<li style="--c:var(--c-${k},var(--teal))"><span><i aria-hidden="true"></i>${esc(catName(k))}</span><b>${w.rec[k]}<small> / ${prog.req[k]}</small></b></li>`).join("")}</ul>
    ${group("free", t("swFree"), w.free)}${group("extra", t("swExtra"), w.extra)}` : `<p>${esc(t("swNothing"))}</p>`}
    ${w.planAll ? `<p class="sw-line">${esc(t("swPlanKeep", { k: w.planKept, n: w.planAll }))}</p>` : ""}
    ${w.blocked.length ? `<div class="sw-group extra"><b>${esc(t("swBlocked", { m: majorShort(major) }))}</b><p>${w.blocked.map(b => esc(`${b.code} (${termName(b.tid)})`)).join(", ")}</p></div>` : ""}
    ${totalNew !== totalNow ? `<p class="sw-line">${esc(t("swTotal", { a: totalNow, b: totalNew }))}</p>` : ""}
    ${notes.map(n => `<p class="sw-line">${esc(n)}</p>`).join("")}
    <p class="sw-grad">${esc(t("projGrad"))}: <b>${esc(w.grad.label)}</b> ${later ? `<span class="pill ${later > 0 ? "pill-late" : "pill-ok"}">${esc(t((later > 0 ? "swLater" : "swEarlier") + (Math.abs(later) > 1 ? "N" : ""), { n: Math.abs(later) }))}</span>` : `<span class="pill pill-ok">${esc(t("swSame"))}</span>`}</p>
    <p class="sw-note">${esc(t("swNote"))}</p>`;
  const mName = majorName(MAJORS.find(x => x.id === major) || { id: major });
  const title = kind === "major" ? t("swMajorTitle", { m: mName }) : !minorId ? t("swMinorDrop", { m: minorName(minorOf(curMinor)) }) : curMinor ? t("swMinorTitle", { m: minorName(minorOf(minorId)) }) : t("swMinorAdd", { m: minorName(minorOf(minorId)) });
  const btn = kind === "major" ? t("swDo", { m: majorShort(major) }) : !minorId ? t("swRemove") : curMinor ? t("swUse") : t("swAdd");
  richDialog(title, html, [{ label: btn, primary: true, run: () => switchTo(prog, kind, w.st) }, { label: t("cancel") }], "sw-dlg");
}
function switchTo(prog, kind, next) {
  next = next || transfer(prog);
  const a = { ...ACCOUNT, minor: prog.minor ? prog.minor.id : null }; delete a.pending;
  const flash = kind === "major" ? { key: "swDoneMajor", p: { m: majorName(MAJORS.find(m => m.id === prog.major) || { id: prog.major }) } }
    : prog.minor ? { key: "swDoneMinor", p: { m: minorName(prog.minor) } } : { key: "swDoneNoMinor" };
  try {
    localStorage.setItem(window.GP_STORE_KEY(prog.major), JSON.stringify(next));
    localStorage.setItem("goplan-account", JSON.stringify(a));
    localStorage.setItem("goplan-major", prog.major);
    if (a.email) localStorage.setItem("goplan-user-" + a.email.toLowerCase(), JSON.stringify({ major: prog.major, minor: a.minor, created: a.created }));
    sessionStorage.setItem("goplan-major-asked", "1");
    sessionStorage.setItem("goplan-flash", JSON.stringify(flash));
  } catch (e) {}
  if (DB) {
    clearTimeout(dbTimer); dbTimer = null;
    Promise.all([api("api/plan", "PUT", { major: prog.major, state: planOf(next) }), api("api/me", "PUT", { major: prog.major, minor: a.minor })])
      .then(() => location.reload()).catch(() => toast(t("dbDown")));
    return;
  }
  location.reload();
}

/* ---------- Plan warnings: a button in the top bar, next to the languages ---------- */
function warnButton(a) {
  let b = $("#btn-warn");
  if (!b) {
    const lang = document.querySelector(".topbar .lang-switch"); if (!lang) return;
    b = document.createElement("button"); b.id = "btn-warn"; b.type = "button"; b.className = "warn-btn";
    lang.parentNode.insertBefore(b, lang);
  }
  const n = a.warns.length;
  b.classList.toggle("has", n > 0);
  b.setAttribute("aria-label", t("warnings") + ": " + (n ? t("nWarn", { n }) : t("allClear")));
  b.setAttribute("aria-haspopup", "dialog");
  b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 2.8 19.5h18.4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 10v4.2M12 16.6v.4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg><span class="wb-label">${esc(t("warnings"))}</span>${n ? `<b>${n}</b>` : ""}`;
}
function openWarnings() {
  const a = analyze(), pr = projection();
  const old = document.querySelector(".fc-modal-root"); if (old) old.remove();
  dlgActions = []; dlgOpener = $("#btn-warn");
  const root = document.createElement("div"); root.className = "fc-modal-root";
  root.innerHTML = `<div class="fc-backdrop" data-fc-close></div><div class="fc-modal gp-dlg warn-modal" role="dialog" aria-modal="true" aria-labelledby="gp-warn-t" tabindex="-1">
    <div class="fc-mhead"><div><h2 id="gp-warn-t">${esc(t("warnings"))}</h2>${a.warns.length ? `<span class="pill pill-late">${esc(t("nWarn", { n: a.warns.length }))}</span>` : ""}</div><button class="fc-x" type="button" data-fc-close aria-label="${esc(t("close"))}">×</button></div>
    ${warnList(a.warns)}
    ${route() !== "planner" ? `<p style="margin-top:14px"><a href="#planner" data-fc-close>${esc(t("openPlanner"))}</a></p>` : ""}</div>`;
  document.body.appendChild(root);
  root.querySelector(".fc-modal").focus();
}
/* Scholarship: a small pop-up for 3 s when an action creates a new below-minimum semester */
let scholSeen = null, scholTimer;
function scholarshipCheck(a) {
  const terms = new Set(a.warns.filter(w => w.key === "w_min").map(w => w.id));
  if (scholSeen && S.scholarship > 0) {
    const fresh = a.warns.filter(w => w.key === "w_min" && !scholSeen.has(w.id));
    if (fresh.length) {
      const el = $("#schol-pop") || Object.assign(document.body.appendChild(document.createElement("div")), { id: "schol-pop", className: "schol-pop" });
      el.setAttribute("role", "status");
      el.innerHTML = `<b>${esc(t("scholPopTitle"))}</b><span>${esc(t("w_min", fresh[0].p))}</span>`;
      el.hidden = false; el.classList.remove("go"); void el.offsetWidth; el.classList.add("go");
      clearTimeout(scholTimer); scholTimer = setTimeout(() => { el.hidden = true; }, 3000);
    }
  }
  scholSeen = terms;
}

/* ---------- Render + routing ---------- */
/* Light / dark mode: "system" follows the device; the CSS colour tokens (light-dark()) do the rest */
const DARK_MQ = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
const effTheme = () => S.theme === "light" || S.theme === "dark" ? S.theme : DARK_MQ && DARK_MQ.matches ? "dark" : "light";
function applyTheme() {
  const r = document.documentElement, th = S.theme === "light" || S.theme === "dark" ? S.theme : null;
  if (th) r.dataset.theme = th; else delete r.dataset.theme;
  const dark = effTheme() === "dark";
  document.querySelectorAll("[data-theme-toggle]").forEach(b => { const l = t(dark ? "themeToLight" : "themeToDark"); b.classList.toggle("is-dark", dark); b.setAttribute("aria-label", l); b.title = l; });
  const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = dark ? "#14301c" : "#23853a";
}
if (DARK_MQ && DARK_MQ.addEventListener) DARK_MQ.addEventListener("change", applyTheme);
function applyPrefs() {
  const r = document.documentElement;
  applyTheme();
  const badge = $("#db-badge"); if (badge) { badge.hidden = !DB; if (DB) badge.textContent = t("dbFooter", DB.counts || {}); }
  const demoLink = $("#btn-demo"); if (demoLink) demoLink.hidden = !!DB;
  r.lang = S.lang; r.dir = t("dir");
  r.classList.toggle("hc", S.a11y.hc); r.classList.toggle("dys", S.a11y.dys); r.classList.toggle("large", S.a11y.large);
  document.querySelectorAll("[data-i18n]").forEach(el => el.textContent = t(el.dataset.i18n));
  document.querySelectorAll("[data-lang]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === S.lang)));
  const who = S.user && S.user.via === "microsoft" ? `${S.user.name} (${S.user.email})` : t("demoUser");
  $("#btn-profile").title = t("profileBtn");
  $("#btn-profile span[aria-hidden]").textContent = firstName().charAt(0).toUpperCase();
}
function route() { const h = location.hash.slice(1); return ROUTES.includes(h) ? h : ROUTES[0]; }
function render() {
  refreshBoard();
  applyPrefs();
  const signedIn = S.signedIn;
  $("#signin").hidden = signedIn; $("#app").hidden = !signedIn;
  if (!signedIn) { drawSignin(); return; }
  // A view this account can't open (a student typing #university) goes back to its first view
  const asked = location.hash.slice(1);
  if (asked && !ROUTES.includes(asked) && ["dashboard", "planner", "university"].includes(asked)) { history.replaceState(null, "", "#" + ROUTES[0]); if (asked === "university") toast(t("uniDenied")); }
  const r = route();
  document.querySelectorAll(".nav a").forEach(a => { a.hidden = !ROUTES.includes(a.dataset.route); if (a.dataset.route === r) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  document.querySelectorAll(".topbar .brand").forEach(a => a.setAttribute("href", "#" + ROUTES[0]));
  const focusId = document.activeElement && document.activeElement.id;
  const pos = focusId === "f-q" ? document.activeElement.selectionStart : null;
  $("#view").innerHTML = r === "planner" ? viewPlanner() : r === "preferences" ? viewPreferences() : r === "university" ? viewUniversity() : viewDashboard();
  if (r === "planner" && S.view === "flow" && flowEnabled()) window.GPFlow.after();
  if (focusId && document.getElementById(focusId)) { const el = document.getElementById(focusId); el.focus(); if (pos !== null) el.setSelectionRange(pos, pos); }
  if ($("#profile-pop") && !$("#profile-pop").hidden) $("#profile-pop").innerHTML = profileHTML();
  if (IS_STAFF) { const wb = $("#btn-warn"); if (wb) wb.remove(); return; } // no plan, no plan warnings
  const an = analyze(); warnButton(an); scholarshipCheck(an);
}

/* ---------- Events ---------- */
window.addEventListener("hashchange", () => { render(); $("#view").focus({ preventScroll: true }); window.scrollTo(0, 0); });
function enterApp(user) { if (!ACCOUNT && user && staffOf(user.email)) { staffSignIn(staffOf(user.email), "microsoft"); return; } if (!ACCOUNT) { startWizard({ name: (user && user.name || "").split(/[\s,]+/)[0], via: user && user.via, email: user && user.email || "" }); return; } S.signedIn = true; S.user = user; save(); if (!location.hash || location.hash === "#signin") location.hash = "#dashboard"; render(); }
function signinMsg(key, info) { const el = $("#signin-msg"); el.hidden = !key; el.className = "signin-msg" + (info ? " info" : ""); if (key) el.textContent = t(key); }
$("#btn-ms").addEventListener("click", async e => {
  const btn = e.currentTarget;
  if (!window.GoPlanAuth || !GoPlanAuth.configured()) { signinMsg("msNotConfigured"); return; }
  btn.setAttribute("aria-busy", "true"); signinMsg("msSigningIn", true);
  const res = await GoPlanAuth.signIn();
  btn.removeAttribute("aria-busy");
  if (res.ok) { signinMsg(null); enterApp(res.user); }
  else if (!res.pending) signinMsg(res.error || "msFailed");
});
$("#btn-demo").addEventListener("click", () => { signinMsg(null); startWizard({ via: "demo" }); });
function signOut() {
  if (DB && !signOut.done) {
    (dbTimer ? dbSave(true) : Promise.resolve()).then(() => api("api/logout", "POST")).catch(() => {}).finally(() => { signOut.done = true; signOut(); });
    return;
  }
  const wasMs = S.user && S.user.via === "microsoft";
  // The temporary account and every plan saved with it are deleted from this device
  try { Object.keys(localStorage).filter(k => k === "goplan-account" || (k.startsWith("goplan-mockup-v2") && !k.includes("@"))).forEach(k => localStorage.removeItem(k)); sessionStorage.removeItem("goplan-major-asked"); } catch (e) {}
  S.signedIn = false; S.user = null;
  try { localStorage.setItem(PREFS, JSON.stringify(Object.fromEntries(SHARED.map(k => [k, S[k]])))); } catch (e) {}
  if (wasMs && window.GoPlanAuth) GoPlanAuth.signOut();
  location.hash = "#signin"; location.reload();
}
/* ---------- Profile: top right of the top bar ---------- */
function profileHTML() {
  const m = MAJORS.find(x => x.id === MAJOR) || { degree: MAJOR }, a = ACCOUNT || {}, ms = S.user && S.user.via === "microsoft";
  const row = (k, v) => v ? `<div class="pf-row"><span>${esc(t(k))}</span><b>${esc(v)}</b></div>` : "";
  const y = a.year ? `${t("wz_y" + a.year)} · ${t("wz_cls" + a.year)}` : "";
  const created = a.created ? new Date(a.created).toLocaleDateString(t("locale"), { year: "numeric", month: "long", day: "numeric" }) : "";
  const mn = minorOf(window.GP_MINOR);
  return `<div class="pf-head"><span class="pf-avatar" aria-hidden="true">${esc(firstName().charAt(0).toUpperCase())}</span><div><b class="pf-name">${esc((S.user && S.user.name) || a.name || "")}</b><small>${esc(ms ? (S.user.email || t("pf_ms")) : (IS_STAFF ? roleLabel(ROLE) : t(a.via === "email" ? "pf_test" : "pf_demo")))}</small></div></div>
    <div class="pf-rows">${IS_STAFF ? `${row("pf_email", a.email || "")}${row("pf_access", t("navUni"))}${row("pf_created", created)}</div>` : `${row("pf_email", a.email || "")}${row("pf_major", degreeName(m) || m.degree)}${row("pf_minor", mn ? minorName(mn) : window.GP_MINOR_REQUIRED ? "" : t("minorNone"))}${row("pf_year", y)}${row("pf_started", a.year ? termName(D.student.firstTerm) : "")}${row("pf_data", a.data ? t(a.data === "generated" ? "pf_dataGen" : a.data === "sample" ? "pf_dataSample" : "pf_dataNone") : "")}${row("pf_created", created)}</div>`}
    <div class="pf-actions"><a class="btn btn-primary btn-sm" href="#preferences" data-pf-prefs><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M21.2 12h-2.4M5.2 12H2.8M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7M18.5 18.5l-1.7-1.7M7.2 7.2 5.5 5.5"/></svg>${esc(t("pf_prefs"))}</a>
    <button class="btn btn-quiet btn-sm" type="button" data-pf-signout>${esc(t("pf_signOut"))}</button></div>`;
}
function closeProfile(focus) { const pop = $("#profile-pop"); if (pop && !pop.hidden) { pop.hidden = true; $("#btn-profile").setAttribute("aria-expanded", "false"); if (focus) $("#btn-profile").focus(); } }
$("#btn-profile").addEventListener("click", e => {
  const pop = $("#profile-pop"), open = pop.hidden;
  pop.hidden = !open; e.currentTarget.setAttribute("aria-expanded", String(open));
  if (open) { pop.innerHTML = profileHTML(); const f = pop.querySelector("a,button"); if (f) f.focus(); }
});
document.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  closeProfile(true);
  const m = document.querySelector(".cog-menu:not([hidden])");
  if (m) { m.hidden = true; m.previousElementSibling.setAttribute("aria-expanded", "false"); m.previousElementSibling.focus(); }
});
/* ---------- New demo account: name, major, academic year, test data ---------- */
let WZ = null;
function startWizard(init) { WZ = { step: init && init.name ? 2 : 1, name: "", major: window.GP_MAJOR_CHOSEN ? MAJOR : null, year: null, ...init }; drawWizard(); }
function drawWizard() {
  const old = document.querySelector(".major-root"); if (old) old.remove();
  if (!WZ) return;
  const root = document.createElement("div"); root.className = "major-root wz-root";
  const n = WZ.step, mName = id => majorName(MAJORS.find(m => m.id === id) || { id });
  const cur = D.terms.find(x => x.current).id;
  let body = "";
  if (n === 1) body = `<h2 id="major-t">${esc(t("wz_nameTitle"))}</h2><p class="sub">${esc(t("wz_nameSub"))}</p>
      <form class="wz-form" data-wz-form novalidate><label for="wz-name">${esc(t("wz_nameLabel"))}</label>
      <input class="field" id="wz-name" name="name" autocomplete="given-name" maxlength="40" value="${esc(WZ.name || "")}" required>
      <p class="wz-err" id="wz-err" role="alert" hidden>${esc(t("wz_nameErr"))}</p>
      <div class="wz-nav"><button class="btn btn-quiet" type="button" data-wz-cancel>${esc(t("cancel"))}</button><button class="btn btn-primary" type="submit">${esc(t("wz_next"))}</button></div></form>`;
  else if (n === 2) body = `<h2 id="major-t">${esc(t("majorTitle"))}</h2><p class="sub">${esc(t("majorSub"))}</p>
      <div class="major-grid">${majorCards(WZ.major, "data-wz-major")}</div>`;
  else if (n === 3) body = `<h2 id="major-t">${esc(t("wz_yearTitle"))}</h2><p class="sub">${esc(t("wz_yearSub", { t: termName(cur) }))}</p>
      <div class="major-grid wz-years">${[1, 2, 3, 4].map(y => `<button class="major-card${WZ.year === y ? " on" : ""}" type="button" data-wz-year="${y}" aria-pressed="${WZ.year === y}"><span class="major-short">${y}</span><b>${esc(t("wz_y" + y))} · ${esc(t("wz_cls" + y))}</b><small>${esc(t("wz_started", { t: termName(GPAccount.YEAR_START(y)) }))}</small></button>`).join("")}</div>`;
  else body = `<h2 id="major-t">${esc(t("wz_dataTitle"))}</h2><p class="sub">${esc(t("wz_dataSub", { y: t("wz_y" + WZ.year).toLowerCase(), m: mName(WZ.major) }))}</p>
      <div class="major-grid wz-data">
        <button class="major-card" type="button" data-wz-data="generated"><span class="major-short">✓</span><b>${esc(t("wz_yes"))}</b><small>${esc(WZ.year === 1 ? t("wz_yesDesc1", { t: termName(cur) }) : t("wz_yesDesc", { t: termName(GPAccount.YEAR_START(WZ.year)) }))}</small></button>
        <button class="major-card" type="button" data-wz-data="none"><span class="major-short">∅</span><b>${esc(t("wz_no"))}</b><small>${esc(t("wz_noDesc"))}</small></button></div>`;
  root.innerHTML = `<div class="major-panel" role="dialog" aria-modal="true" aria-labelledby="major-t">
    <div class="major-brand"><svg class="logo" viewBox="0 0 32 32" aria-hidden="true"><use href="#route"/></svg><span>GoPlan</span><span class="wz-step">${esc(t("wz_step", { n }))}</span></div>
    <div class="wz-dots" aria-hidden="true">${[1, 2, 3, 4].map(i => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</div>
    ${body}
    ${n > 1 ? `<p class="wz-back"><button class="btn btn-quiet" type="button" data-wz-back>${esc(t("wz_back"))}</button></p>` : ""}</div>`;
  document.body.appendChild(root);
  const f = root.querySelector("#wz-name") || root.querySelector(".major-card.on") || root.querySelector(".major-card:not([disabled])"); if (f) f.focus();
}
function finishWizard(data) {
  const a = { id: "acc-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8), name: WZ.name, year: WZ.year, data, via: WZ.via || "demo", email: WZ.email || "", created: new Date().toISOString(), pending: true };
  try {
    Object.keys(localStorage).filter(k => k.startsWith("goplan-mockup-v2") && !k.includes("@")).forEach(k => localStorage.removeItem(k));
    localStorage.setItem("goplan-account", JSON.stringify(a)); localStorage.setItem("goplan-major", WZ.major); sessionStorage.setItem("goplan-major-asked", "1");
  } catch (e) {}
  const p = document.querySelector(".major-panel"); if (p) p.innerHTML = `<p class="wz-creating">${esc(t("wz_creating"))}</p>`;
  location.hash = "#dashboard"; location.reload();
}
document.addEventListener("submit", e => {
  if (e.target.id === "signin-id") { e.preventDefault(); signInWithEmail($("#sid").value); return; }
  if (!e.target.closest("[data-wz-form]")) return;
  e.preventDefault();
  const v = $("#wz-name").value.trim().replace(/\s+/g, " ");
  if (!v) { $("#wz-err").hidden = false; $("#wz-name").setAttribute("aria-invalid", "true"); $("#wz-name").focus(); return; }
  WZ.name = v; WZ.step = 2; drawWizard();
});
document.addEventListener("click", e => {
  if (WZ && e.target.closest(".wz-root")) {
    const mj = e.target.closest("[data-wz-major]"), yr = e.target.closest("[data-wz-year]"), dt = e.target.closest("[data-wz-data]");
    if (mj && !mj.disabled) { WZ.major = mj.dataset.wzMajor; WZ.step = 3; drawWizard(); return; }
    if (yr) { WZ.year = +yr.dataset.wzYear; WZ.step = 4; drawWizard(); return; }
    if (dt) { finishWizard(dt.dataset.wzData); return; }
    if (e.target.closest("[data-wz-back]")) { WZ.step = Math.max(1, WZ.step - 1); drawWizard(); return; }
    if (e.target.closest("[data-wz-cancel]")) { WZ = null; drawWizard(); $("#btn-demo").focus(); return; }
    return;
  }
  const pop = $("#profile-pop");
  if (pop && !pop.hidden && !e.target.closest(".profile-wrap")) closeProfile(false);
  if (e.target.closest("[data-pf-prefs]")) closeProfile(false);
  if (e.target.closest("[data-pf-signout]")) { closeProfile(false);
    dialog(t("pf_signOutTitle"), t(S.user && S.user.via === "microsoft" ? "pf_signOutMs" : IS_STAFF ? "pf_signOutStaff" : ACCOUNT && ACCOUNT.via === "email" ? "pf_signOutId" : "pf_signOutBody"), [{ label: t("pf_signOut"), primary: true, run: signOut }, { label: t("cancel") }]); return; }
  // Semester options menus: one open at a time, closed by a click elsewhere
  const cog = e.target.closest("[data-cog]");
  document.querySelectorAll(".cog-menu:not([hidden])").forEach(m => { if (!cog || m !== cog.nextElementSibling) { m.hidden = true; m.previousElementSibling.setAttribute("aria-expanded", "false"); } });
  if (cog) { const m = cog.nextElementSibling, open = m.hidden; m.hidden = !open; cog.setAttribute("aria-expanded", String(open));
    if (open) { m.style.transform = ""; const r = m.getBoundingClientRect(), w = document.documentElement.clientWidth; // keep the menu on screen (narrow phone columns)
      if (r.left < 8) m.style.transform = `translateX(${8 - r.left}px)`; else if (r.right > w - 8) m.style.transform = `translateX(${w - 8 - r.right}px)`;
      m.querySelector("button").focus(); }
    return; }
  // App dialogs closed with × or the backdrop (flowchart.js removes the layer first): focus goes back to their opener
  const fcx = e.target.closest("[data-fc-close]"), fcRoot = fcx && e.target.closest(".fc-modal-root");
  if (fcRoot && fcRoot.querySelector(".gp-dlg") && !fcRoot.querySelector(".warn-modal")) { closeDialog(); return; }
  const refocus = sel => { const b = document.querySelector(sel); if (b) b.focus(); };
  const lang = e.target.closest("[data-lang]");
  if (lang) { const where = lang.closest(".topbar") ? ".topbar " : lang.closest(".signin") ? ".signin " : ".lang-big "; S.lang = lang.dataset.lang; save(); render(); refocus(`${where}[data-lang="${S.lang}"]`); return; }
  const um = e.target.closest("[data-uni-major]");
  if (um) { UNI_MAJOR = um.dataset.uniMajor; UNI = null; render(); const b = document.querySelector(`[data-uni-major="${UNI_MAJOR}"]`); if (b) b.focus(); return; }
  const em = e.target.closest("[data-email]");
  if (em) { signInWithEmail(em.dataset.email); return; }
  if (e.target.closest("[data-students]")) { openStudents(); return; }
  const mn = e.target.closest("[data-minor]");
  if (mn && !mn.disabled) { if ((mn.dataset.minor || null) !== (window.GP_MINOR || null)) switchPreview("minor", mn.dataset.minor || null); return; }
  const thb = e.target.closest("[data-theme-toggle]");
  if (thb) { const where = thb.closest(".topbar") ? ".topbar" : ".signin"; S.theme = effTheme() === "dark" ? "light" : "dark"; save(); render(); refocus(`${where} [data-theme-toggle]`); return; }
  const ths = e.target.closest("[data-theme-set]");
  if (ths) { S.theme = ths.dataset.themeSet; save(); render(); refocus(`[data-theme-set="${S.theme}"]`); return; }
  const rm = e.target.closest("[data-remove]");
  if (rm) { unplan(rm.dataset.remove); return; }
  if (e.target.closest("[data-fc-close]") && !e.target.closest(".fc-wrap")) { /* flowchart.js closes its own dialogs */ }
  if (e.target.closest("#btn-warn")) { openWarnings(); return; }
  const mj = e.target.closest("[data-major]");
  if (mj && !mj.disabled) { chooseMajor(mj.dataset.major); return; }
  if (e.target.closest("[data-major-close]")) { document.querySelector(".major-root")?.remove(); return; }
  if (e.target.closest("[data-fc-close]") && document.querySelector(".warn-modal")) { closeDialog(); if (!e.target.closest("a")) return; }
  const dl = e.target.closest("[data-dlg]");
  if (dl) { const run = dlgActions[+dl.dataset.dlg]; closeDialog(); if (run) run(); return; }
  if (e.target.closest("[data-cat-toggle]")) { S.catOpen = !S.catOpen; save(); render(); const f = S.catOpen ? $("#f-q") : $(".cat-tab"); if (f) f.focus(); return; }
  const ai = e.target.closest("[data-add-inter]");
  if (ai) { const id = ai.dataset.addInter;
    dialog(t("interTitle", { t: termName(id) }), t(termById[id].part === "summer" ? "interBodySummer" : "interBody"), [
      { label: t("interYes"), primary: true, run: () => { snap(); S.inters = [...new Set([...(S.inters || []), id])]; save(); render(); toast(t("interDone", { t: termName(id) })); } },
      { label: t("interNo") }]); return; }
  const ri = e.target.closest("[data-rm-inter]");
  if (ri) { snap(); S.inters = (S.inters || []).filter(x => x !== ri.dataset.rmInter); save(); render(); return; }
  const of = e.target.closest("[data-off]");
  if (of) { const id = of.dataset.off, n = (S.plan[id] || []).length;
    dialog(t("offTitle", { t: termName(id) }), n ? t("offBody", { n, t: termName(id) }) : t("offBodyEmpty"), [
      ...(n ? [{ label: t("offShift"), primary: true, run: () => takeOff(id, "shift") }, { label: t("offCatalog"), run: () => takeOff(id, "catalog") }]
        : [{ label: t("offShift"), primary: true, run: () => takeOff(id, "shift") }]),
      { label: t("cancel") }]); return; }
  const aw = e.target.closest("[data-away]");
  if (aw) { chooseAway(aw.dataset.away, aw.closest(".cog-wrap").querySelector("[data-cog]")); return; }
  const ex = e.target.closest("[data-exchange]");
  if (ex) { chooseApproved(ex.dataset.exchange, awayOf(ex.dataset.exchange), ex); return; }
  const on = e.target.closest("[data-on]");
  if (on) { snap(); const id = on.dataset.on; S.off = (S.off || []).filter(x => x !== id); if (S.away) { S.away = { ...S.away }; delete S.away[id]; } if (S.host) delete S.host[id]; save(); render(); toast(t("onDone", { t: termName(id) })); $(`[data-term="${id}"] [data-cog]`)?.focus(); return; }
  const ps = e.target.closest(".past-sum");
  if (ps) { S.pastOpen = !ps.parentElement.open; save(); }
  const vw = e.target.closest("[data-view]");
  if (vw) { S.view = vw.dataset.view; save(); render(); const b = document.querySelector(`[data-view="${S.view}"]`); if (b) b.focus(); return; }
  if (e.target.closest("[data-undo]")) { undo(); return; }
  if (e.target.closest("[data-redo]")) { redo(); return; }
  const sc = e.target.closest("[data-schol]");
  if (sc) { S.scholarship = +sc.dataset.schol; save(); render(); refocus(`[data-schol="${S.scholarship}"]`); return; }
  if (e.target.id === "reset") { snap(); const keep = { signedIn: true, user: S.user, lang: S.lang, a11y: S.a11y, theme: S.theme };
    // Database: the server puts the seeded record back; a reload reads it like any other plan (its courses from an
    // earlier minor then come back as outside courses, as after a switch)
    if (DB && ROLE === "student") { clearTimeout(dbTimer); dbTimer = null;
      api("api/plan/reset", "POST", { major: MAJOR }).then(() => { try { sessionStorage.setItem("goplan-flash", JSON.stringify({ key: "resetDone" })); } catch (e) {} location.reload(); })
        .catch(() => { S = { ...freshState(), ...keep }; save(); render(); toast(t("resetDone")); }); return; }
    S = { ...freshState(), ...keep }; save(); render(); toast(t("resetDone")); }
});
document.addEventListener("change", e => {
  const el = e.target;
  if (el.dataset.add && el.value) { addTo(el.dataset.add, el.value); return; }
  if (el.dataset.done) {
    const code = el.dataset.done;
    if (el.checked) { S.done[code] = "X"; removeFromPlan(code); S.inprog = S.inprog.filter(c => c !== code); }
    else delete S.done[code];
    save(); render(); return;
  }
  if (el.dataset.a11y) { S.a11y[el.dataset.a11y] = el.checked; save(); render(); return; }
  if (el.name === "pace") { S.pace = el.value; save(); render(); return; }
  if (el.id === "f-cat") S.f.cat = el.value;
  else if (el.id === "f-term") S.f.term = el.value;
  else if (el.id === "f-lvl") S.f.lvl = el.value;
  else if (el.id === "f-cr") S.f.cr = el.value;
  else if (el.id === "f-met") S.f.met = el.checked;
  else return;
  save(); render();
});
// App dialogs close on Esc and give focus back to the button that opened them
document.addEventListener("keydown", e => { if (e.key === "Escape" && document.querySelector(".fc-modal-root .gp-dlg")) { e.preventDefault(); e.stopPropagation(); closeDialog(); } }, true);
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && S.catOpen && !document.querySelector(".fc-modal-root") && route() === "planner") { S.catOpen = false; save(); render(); const b = $(".cat-tab"); if (b) b.focus(); }
});
document.addEventListener("input", e => {
  if (e.target.id === "st-q") { $("#st-list").innerHTML = studentRows(e.target.value); return; }
  if (e.target.id === "sid") { $("#sid-err").hidden = true; e.target.removeAttribute("aria-invalid"); return; }
  if (e.target.id === "f-q") { S.f.q = e.target.value; render(); }
  if (e.target.id === "custom-pace") { S.customPace = +e.target.value; save(); render(); }
});

/* Drag and drop: catalog -> term, term -> term, term -> catalog (removes) */
document.addEventListener("dragstart", e => {
  const card = e.target.closest && e.target.closest(".course[draggable=true]");
  if (!card) return;
  e.dataTransfer.setData("text/plain", card.dataset.code);
  e.dataTransfer.effectAllowed = "move";
  card.classList.add("dragging");
});
document.addEventListener("dragend", e => { document.querySelectorAll(".dragging,.over").forEach(el => el.classList.remove("dragging", "over")); });
document.addEventListener("dragover", e => {
  const zone = e.target.closest && (e.target.closest(".term[data-term]:not([data-term=''])") || e.target.closest("#catalog"));
  if (!zone) return;
  e.preventDefault();
  document.querySelectorAll(".over").forEach(el => el !== zone && el.classList.remove("over"));
  zone.classList.add("over");
});
document.addEventListener("drop", e => {
  const code = e.dataTransfer.getData("text/plain");
  if (!byCode[code]) return;
  const term = e.target.closest(".term[data-term]:not([data-term=''])");
  if (term) { e.preventDefault(); addTo(code, term.dataset.term); return; }
  if (e.target.closest("#catalog") && status(code) !== "open") { e.preventDefault(); unplan(code); }
});

// Shared API for the flowchart view: the same state, rules and save/undo functions as the list view
window.GoPlan = {
  get S() { return S; }, D, R, byCode, termById, CUR, t, esc, termName, acYear, levelOf,
  save, render, addTo, unplan, removeFromPlan, snap, undo, redo, canUndo: () => UNDO.length > 0, canRedo: () => REDO.length > 0,
  status, plannedTerm, analyze, announce, catLabel, termVisible, isOff, isExchange, offLabel, awayOf, MAJOR, showMajorPicker,
  BOARD, isFuture, dialog, toast, firstName, programLabel, MAJORS, seasonName, degreeName,
  projection, creditsByCat, regIndex, richDialog, closeDialog
};
try { const q = new URLSearchParams(location.search).get("flowchart"); if (q === "1" || q === "0") sessionStorage.setItem("goplan-flowchart", q); } catch (e) {}
/* Nav icons (shown in the phone tab bar) */
(function navIcons() {
  const I = {
    dashboard: '<path d="M4 11.5 12 4l8 7.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>',
    planner: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h3M8 17h6"/>',
    preferences: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M21.2 12h-2.4M5.2 12H2.8M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7M18.5 18.5l-1.7-1.7M7.2 7.2 5.5 5.5"/>',
    university: '<path d="M3 9.5 12 4l9 5.5M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20.5h18"/>' };
  document.querySelectorAll(".nav a[data-route]").forEach(a => {
    if (a.querySelector("svg")) return;
    const k = a.dataset.i18n; a.removeAttribute("data-i18n");
    a.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${I[a.dataset.route] || ""}</svg><span data-i18n="${k}"></span>`;
  });
})();
render();
try { const f = JSON.parse(sessionStorage.getItem("goplan-flash") || "null"); sessionStorage.removeItem("goplan-flash"); if (f && f.key && S.signedIn) setTimeout(() => { toast(t(f.key, f.p || {})); announce(t(f.key, f.p || {})); }, 400); } catch (e) {}
// Signed in with Microsoft but no account yet: ask for the major, the academic year and test data
if (S.signedIn && !ACCOUNT) { const sf = staffOf(S.user && S.user.email); if (sf) staffSignIn(sf, "microsoft"); else startWizard({ name: firstName(), via: "microsoft", email: (S.user && S.user.email) || "" }); }
// Finish a Microsoft redirect sign-in, or check that a saved Microsoft session is still valid
if (window.GoPlanAuth && GoPlanAuth.configured()) {
  GoPlanAuth.init().then(res => {
    if (res.ok) { if (!S.signedIn || !S.user || S.user.email !== res.user.email) enterApp(res.user); }
    else {
      if (S.user && S.user.via === "microsoft") { S.signedIn = false; S.user = null; save(); render(); }
      if (res.error) signinMsg(res.error);
    }
  });
} else if (S.user && S.user.via === "microsoft") { S.signedIn = false; S.user = null; save(); render(); }
}
