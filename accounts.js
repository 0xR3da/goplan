/* GoPlan: test data for temporary demo accounts. Loads after rules.js, before app.js.
   GPAccount.generate(account) builds a believable history for the chosen major and academic year:
   - it starts in the Fall of the student's first year and runs up to the current semester (Fall 2026/2027),
     whose courses are "in progress";
   - each Fall and Spring is a full load (the first one at least 10 SCH, usually 15 to 17), never above the 18 SCH maximum;
   - a Summer is taken about half the time, with 1 to 3 courses (9 SCH at most); no intersessions, no semesters off;
   - courses follow the major's chart, semester by semester, and every prerequisite, corequisite and
     "offered in" rule is checked with the same rules engine the planner uses.
   The same account and major always give the same history (the random numbers are seeded by the account id). */
window.GPAccount = (function () {
  const D = window.GP_DATA, R = window.GPRules, P = R.program;
  const byCode = R.byCode, terms = D.terms;
  const hash = s => { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const shuffle = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // The requirements to fill, in chart order: each item is one chart box and the courses that can fill it
  function items(r, track) {
    const out = [];
    if (!P) { D.courses.forEach((c, i) => out.push({ col: 1 + Math.floor(i / 6), cands: [c.code] })); return out; }
    const spec = track ? [...track.required.map(x => x.code), ...shuffle(track.electives.map(x => x.code), r)] : [];
    const minors = shuffle(D.courses.filter(c => c.cat === "min").map(c => c.code), r);
    const comp = P.computingElective ? shuffle(D.courses.map(c => c.code).filter(x => P.computingElective.match.test(x)), r) : [];
    const boxed = new Set(P.boxes.flatMap(b => b.code ? [b.code] : b.options || []));
    const hasText = e => !!e && (e.text ? true : Array.isArray(e) ? e.some(hasText) : e.any ? e.any.some(hasText) : false);
    const old = new Set(Object.keys(P.aliases || {}));
    const free = shuffle(D.courses.filter(c => !boxed.has(c.code) && !old.has(c.code) && !c.placeholder && c.cat !== "min" && !hasText(c.req)).map(c => c.code), r);
    for (const b of P.boxes) {
      if (b.kind === "course" && b.code) out.push({ col: b.col, cands: [b.code], cr: (byCode[b.code] || {}).cr });
      else if (b.kind === "choice") out.push({ col: b.col, cands: shuffle(b.options, r), box: b.id });
      else if (b.slot === "spec") out.push({ col: b.col, cands: b.n < (track ? track.required.length : 0) ? [spec[b.n]] : spec.slice(track ? track.required.length : 0), box: track && b.n >= track.required.length ? b.id : null });
      else if (b.slot === "minor") out.push({ col: b.col, cands: minors });
      else if (b.slot === "comp") out.push({ col: b.col, cands: comp, box: b.id });
      else if (b.slot === "free") out.push({ col: b.col, cands: free, box: b.id });
    }
    // A minor added to a major whose chart has no minor boxes (EMS, RESE, GE): one minor course a semester from the 3rd one
    if (minors.length && !P.boxes.some(b => b.slot === "minor")) for (let i = 0; i < minors.length; i++) out.push({ col: 3 + i, cands: minors });
    return out.filter(it => it.cands.length).sort((a, b) => a.col - b.col);
  }

  // opts.until: last term index to fill (default: the current semester, i.e. only the history);
  // later terms come back as the plan. opts.skip: term ids left empty (a semester off, an exchange, an internship).
  function generate(account, major, opts = {}) {
    const r = rng(hash((account.id || "x") + "|" + (major || "")));
    const first = R.tIndex[D.student.firstTerm] ?? R.CUR, cur = R.CUR;
    const track = P && P.specializations && P.specializations.length ? P.specializations[Math.floor(r() * P.specializations.length)] : null;
    let todo = items(r, track);
    const st = { done: {}, inprog: [], plan: {}, slots: {}, track: track ? track.id : null, off: [] };
    const used = new Set();
    const credit = code => (byCode[code] || { cr: 0 }).cr;
    let sem = 0; // regular semesters so far
    const until = Math.min(terms.length - 1, opts.until ?? cur), skip = new Set(opts.skip || []);
    for (let ti = first; ti <= until; ti++) {
      const t = terms[ti];
      if (skip.has(t.id)) continue;
      if (t.season === "inter") continue;                      // no intersessions
      const summer = t.season === "summer";
      if (summer && (ti >= cur || r() < 0.5)) continue;     // about half the past summers are taken; none planned ahead
      if (!summer) sem++;
      const max = summer ? 9 : 18, maxCourses = summer ? 1 + Math.floor(r() * 3) : 9;
      const target = summer ? max : sem === 1 ? 14 + Math.floor(r() * 3) : 15 + Math.floor(r() * 3);
      const tid = t.id, list = st.plan[tid] = [];
      let cr = 0;
      const fits = (code, extra = 0) => cr + credit(code) + extra <= max && list.length + 1 <= maxCourses;
      const ok = code => byCode[code] && !used.has(code) && R.evaluate(code, ti, st).ok;
      const add = (code, it) => { list.push(code); used.add(code); cr += credit(code); if (it && it.box) st.slots[it.box] = code; };
      // Chart semester "sem" and anything left over from earlier ones; one semester ahead when there is room
      for (const ahead of [0, 1, 2]) {
        for (const it of todo) {
          if (it.done || it.col > sem + ahead + (summer ? 1 : 0)) continue;
          if (cr >= target || list.length >= maxCourses) break;
          for (const code of it.cands) {
            if (used.has(code) || !byCode[code]) continue;
            if (!fits(code)) continue;
            const ev = R.evaluate(code, ti, st);
            if (ev.ok) { add(code, it); it.done = true; break; }
            // Corequisites: take both in the same semester when the other one can be taken now
            if (ev.blocks.length && ev.blocks.every(b => b.type === "coreq")) {
              const need = ev.blocks.map(b => b.code).filter(c => !used.has(c));
              if (need.every(ok) && fits(code, need.reduce((a, c) => a + credit(c), 0)) && list.length + 1 + need.length <= maxCourses) {
                need.forEach(c => { add(c); const other = todo.find(x => !x.done && x.cands.length === 1 && x.cands[0] === c); if (other) other.done = true; });
                if (R.evaluate(code, ti, st).ok) { add(code, it); it.done = true; break; }
              }
            }
          }
        }
        if (cr >= (sem === 1 && !summer ? Math.max(10, target - 3) : target - 3)) break;
      }
      if (!list.length) delete st.plan[tid];
    }
    // History before the current semester is "completed", the current semester "in progress", later terms the plan
    const done = {}, inprog = [], plan = {};
    for (const [tid, cs] of Object.entries(st.plan)) {
      const i = R.tIndex[tid];
      cs.forEach(c => { if (i < cur) done[c] = tid; else if (i === cur) inprog.push(c); else (plan[tid] = plan[tid] || []).push(c); });
    }
    const usedTrack = track && Object.values(st.plan).flat().some(c => track.required.some(x => x.code === c) || track.electives.some(x => x.code === c));
    return { done, inprog, plan, slots: st.slots, track: usedTrack ? track.id : null };
  }

  // The old fixed sample student (used by the automated tests): last summer's courses are done, Fall 2026's are in progress
  function sample() {
    const s = sample0(), known = c => !!byCode[c];
    for (const c of Object.keys(s.done)) if (!known(c)) delete s.done[c];
    s.inprog = s.inprog.filter(known);
    for (const k of Object.keys(s.plan)) s.plan[k] = s.plan[k].filter(known);
    return s;
  }
  function sample0() {
    const done = {};
    if (terms[R.CUR].id === "U26") { // the clock the sample was written for
      for (const [tid, codes] of Object.entries(D.history)) codes.forEach(c => done[c] = tid);
      return { done, inprog: [...(D.inProgress || [])], plan: JSON.parse(JSON.stringify(D.plan || {})), slots: {}, track: null };
    }
    for (const [tid, codes] of Object.entries(D.history)) codes.forEach(c => done[c] = tid);
    (D.inProgress || []).forEach(c => done[c] = "U26");
    const plan = JSON.parse(JSON.stringify(D.plan || {}));
    const inprog = plan.F26 || []; delete plan.F26;
    return { done, inprog, plan, slots: {}, track: null };
  }

  function state(account, major) {
    if (!account) return sample();
    if (account.data === "sample") return sample();
    if (account.data === "generated") return generate(account, major);
    return { done: {}, inprog: [], plan: {}, slots: {}, track: null };
  }
  return { generate, sample, state, YEAR_START: y => "F" + String(2027 - y).slice(2) };
})();
