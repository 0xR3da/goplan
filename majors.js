/* GoPlan: majors. Each major registers its catalog (window.GP_MAJOR_DATA[id], same shape as data.js)
   and its flowchart layout (window.GP_PROGRAMS[id], like programs/bscsc.js). This file picks the
   student's chosen major before the rules engine and the app load. Saved plans are kept per major. */
window.GP_MAJORS = window.GP_MAJORS_DB || [
  { id: "BSCSC", short: "CS", name: { en: "Computer Science", fr: "Informatique", ar: "علوم الحاسوب" }, degree: "B.S. in Computer Science (BSCSC)" },
  { id: "BSEMS", short: "EMS", name: { en: "Engineering & Management Science", fr: "Ingénierie et sciences de gestion", ar: "الهندسة وعلوم التدبير" }, degree: "B.S. in Engineering & Management Science (BSEMS)" },
  { id: "BSRESE", short: "RESE", name: { en: "Renewable Energy Systems Engineering", fr: "Ingénierie des systèmes d'énergies renouvelables", ar: "هندسة أنظمة الطاقات المتجددة" }, degree: "B.S. in Renewable Energy Systems Engineering (BSRESE)" },
  { id: "BSGE", short: "GE", name: { en: "General Engineering", fr: "Ingénierie générale", ar: "الهندسة العامة" }, degree: "B.S. in General Engineering (BSGE)" }
];
window.GP_MAJOR_DATA = window.GP_MAJOR_DATA || {};
if (window.GP_DATA && !window.GP_MAJOR_DATA.BSCSC) window.GP_MAJOR_DATA.BSCSC = window.GP_DATA;
(function pickMajor() {
  let m = null;
  try { m = localStorage.getItem("goplan-major"); } catch (e) {}
  const ready = id => !!window.GP_MAJOR_DATA[id];
  window.GP_MAJOR_CHOSEN = !!(m && ready(m));
  window.GP_MAJOR = m && ready(m) ? m : "BSCSC";
  window.GP_DATA = window.GP_MAJOR_DATA[window.GP_MAJOR];
  window.GP_MAJOR_READY = ready;
})();
// Automated tests only: run the older test suites with the clock they were written for (Summer 2026)
try { const tc = sessionStorage.getItem("goplan-test-current"); if (tc && window.GP_DATA.terms.some(x => x.id === tc)) window.GP_DATA.terms.forEach(x => { delete x.current; if (x.id === tc) x.current = true; }); } catch (e) {}
/* Temporary demo account (saved on this device only): { id, name, year 1-4, data: "generated" | "none" | "sample", created }.
   The academic year sets the first semester (we are in Fall 2026/2027: a 2nd year student started in Fall 2025/2026)
   and the on-time graduation semester (the Spring four years after the start). Set here, before the rules engine loads. */
(function account() {
  let a = null;
  try { a = JSON.parse(localStorage.getItem("goplan-account") || "null"); } catch (e) {}
  // Sign-in by student ID was replaced by email: an old ID session signs in again
  window.GP_ACCOUNT = a && a.id && !(a.studentId && !a.email) ? a : null;
  // Faculty and admin (config.js GP_STAFF) open the University view; everyone else is a student
  window.GP_ROLE = window.GP_ACCOUNT && (a.role === "faculty" || a.role === "admin") ? a.role : "student";
  if (!window.GP_ACCOUNT) return;
  const y = Math.min(4, Math.max(1, +a.year || 1)), start = 2027 - y; // year 1 -> Fall 2026, year 4 -> Fall 2023
  const D = window.GP_DATA;
  D.student = { ...D.student, name: a.name || D.student.name, firstTerm: "F" + String(start).slice(2), year: y };
  D.onTimeTerm = "S" + String(start + 4).slice(2);
})();
/* Minor (minors.js): BSCSC requires one (Area 3 of its chart), the other majors may add one on top of the degree.
   The account keeps its choice ({ minor: "BUS" | ... | null }); without a choice, BSCSC students get Business, as before.
   The minor's courses join the catalog as the "min" category, before the rules engine loads. */
(function minor() {
  const D = window.GP_DATA, a = window.GP_ACCOUNT, M = window.GP_MAJOR, list = window.GP_MINORS || [];
  const required = (D.requirements.min || 0) > 0;
  const open = m => !(m.notFor || []).includes(M);
  const want = a && Object.prototype.hasOwnProperty.call(a, "minor") ? a.minor : required ? "BUS" : null;
  let m = list.find(x => x.id === want && open(x)) || null;
  if (!m && required) m = list.find(x => x.id === "BUS" && open(x)) || list.find(open) || null;
  window.GP_MINOR = m ? m.id : null;
  window.GP_MINOR_REQUIRED = required;
  window.GP_MINOR_OPEN = open;
  if (!list.length) return;
  D.courses = D.courses.filter(c => c.cat !== "min");
  const have = new Set(D.courses.map(c => c.code));
  if (m) m.courses.forEach(c => { if (!have.has(c.code)) D.courses.push({ ...JSON.parse(JSON.stringify(c)), cat: "min", minor: m.id }); });
  // Keep the category order of the charts: the minor sits just before the electives
  const req = {};
  for (const [k, v] of Object.entries(D.requirements)) { if (k === "min") continue; if (k === "ele" && m) req.min = m.sch || 15; req[k] = v; }
  if (m && !req.min) req.min = m.sch || 15;
  D.requirements = req;
})();
/* Where the plan is saved: one key per major, and per email account, so every student keeps their own plan
   on this device. app.js uses the same function. */
window.GP_STORE_KEY = major => (major === "BSCSC" ? "goplan-mockup-v2" : "goplan-mockup-v2-" + major) + (window.GP_ACCOUNT && window.GP_ACCOUNT.email ? "@" + window.GP_ACCOUNT.email.toLowerCase() : "");
/* Courses on the student's record that this catalog doesn't list (taken before a change of major or minor) stay on the
   record: they join the catalog as free electives ("outside" courses), so they still count and show in past semesters. */
window.GP_COURSE_INDEX = (function () {
  const index = {};
  // Real courses win over placeholders (FREE 1, THEMATIC 2...), which are kept too: a student may have recorded one
  const add = c => { const had = index[c.code]; if (!had || (had.placeholder && !c.placeholder)) index[c.code] = c; };
  for (const d of Object.values(window.GP_MAJOR_DATA)) for (const c of d.courses) if (c.cat !== "min" && !c.outside) add(c);
  for (const m of window.GP_MINORS || []) for (const c of m.courses) add(c);
  return index;
})();
(function outside() {
  const D = window.GP_DATA, a = window.GP_ACCOUNT;
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(window.GP_STORE_KEY(window.GP_MAJOR)) || "null"); } catch (e) {}
  if (!saved || !saved.done || (saved.accountId || null) !== (a ? a.id : null)) return;
  const have = new Set(D.courses.map(c => c.code));
  for (const code of [...Object.keys(saved.done), ...(saved.inprog || [])]) {
    const c = window.GP_COURSE_INDEX[code];
    if (have.has(code) || !c) continue;
    D.courses.push({ code, title: c.title, cr: c.cr, cat: "ele", outside: true });
    have.add(code);
  }
})();
