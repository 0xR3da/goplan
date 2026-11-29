/* GoPlan rules engine, shared by the list view and the flowchart view (one set of rules for both).
   Every function takes the plan state "st" ({ done, inprog, plan, slots, track }) so it can also
   check "what if" changes without touching the real plan.
   Prerequisite expressions (data.js "req"): list = all of, {any:[...]} = one of, {cls:"junior"}, {text:"..."}. */
/* makeRules(D, P) builds the engine for one program: D = catalog data (data.js shape), P = its chart (programs/*.js).
   window.GPRules is the active major's; GPRules.make(D2, P2) builds another one (the switch-major preview uses it). */
window.GPRules = (function makeRules(D, P) {
  const byCode = Object.fromEntries(D.courses.map(c => [c.code, c]));
  const tIndex = Object.fromEntries(D.terms.map((t, i) => [t.id, i]));
  const CUR = D.terms.findIndex(t => t.current);
  const FIRST = tIndex[D.student.firstTerm] ?? 0;
  const LETTER = { fall: "F", spring: "S", summer: "U", inter: "I" };
  const aliases = (P && P.aliases) || {};
  const canon = code => aliases[code] || code;
  // Old and new codes of the same course (e.g. CSC 4301 and CSC 3309) count as one course
  const same = code => { const c = canon(code); return [c, ...Object.keys(aliases).filter(k => aliases[k] === c)]; };
  const JUNIOR = D.juniorSCH || 60;

  // Legacy flat list of prerequisite course codes (kept so older code that reads c.pre keeps working)
  function leaves(expr, out = []) {
    if (!expr) return out;
    if (typeof expr === "string") out.push(canon(expr));
    else if (Array.isArray(expr)) expr.forEach(e => leaves(e, out));
    else if (expr.any) expr.any.forEach(e => leaves(e, out));
    return out;
  }
  D.courses.forEach(c => { if (!c.pre) c.pre = leaves(c.req); });

  /* ---------- State helpers ---------- */
  function plannedIn(code, st) { const eq = same(code); for (const [tid, cs] of Object.entries(st.plan)) if (cs.some(c => eq.includes(c))) return tid; return null; }
  function has(code, st) { return same(code).some(c => !!st.done[c] || st.inprog.includes(c)); }
  function inPlan(code, st) { return has(code, st) || !!plannedIn(code, st); }
  // Course satisfied for a course placed in term index ti. strict: prerequisite (earlier term); else corequisite (same term ok)
  function sat(code, ti, st, strict) {
    if (has(code, st)) return true;
    const pt = plannedIn(code, st);
    if (!pt) return false;
    return strict ? tIndex[pt] < ti : tIndex[pt] <= ti;
  }
  function earnedBefore(ti, st) {
    let n = 0;
    for (const code in st.done) n += (byCode[code] || { cr: 0 }).cr;
    st.inprog.forEach(code => n += (byCode[code] || { cr: 0 }).cr);
    for (const [tid, cs] of Object.entries(st.plan)) if (tIndex[tid] < ti) cs.forEach(code => n += (byCode[code] || { cr: 0 }).cr);
    return n;
  }
  function termCredits(tid, st) { return (st.plan[tid] || []).reduce((a, c) => a + (byCode[c] ? byCode[c].cr : 0), 0); }
  function termLimit(tid) {
    const s = D.terms[tIndex[tid]].season;
    return s === "inter" ? { courses: 1, cr: 4 } : s === "summer" ? { cr: 9 } : { cr: D.maxClass || 18 };
  }
  function exchangePartner(tid, st) {
    const id = st.host?.[tid];
    if (!id || !(st.off || []).includes(tid)) return null;
    const partners = window.GP_EXCHANGE?.programs?.[st.away?.[tid]];
    return Array.isArray(partners) ? partners.find(p => p.id === id) || null : null;
  }
  function approvedExchangeCourse(code, tid, st) {
    return !!exchangePartner(tid, st)?.courses.some(c => c.code === code);
  }

  /* ---------- Evaluate one course in one term ---------- */
  // Returns { ok, blocks:[], warns:[] }. Block types: course, any, cls, coreq, offered, first, off. Warn types: text.
  function evaluate(code, ti, st) {
    const c = byCode[code], blocks = [], warns = [];
    if (!c) return { ok: false, blocks: [{ type: "unknown", code }], warns };
    const walk = expr => {
      if (!expr) return;
      if (typeof expr === "string") { if (!sat(expr, ti, st, true)) blocks.push({ type: "course", code: canon(expr), inPlan: inPlan(expr, st), term: plannedIn(expr, st) }); return; }
      if (Array.isArray(expr)) { expr.forEach(walk); return; }
      if (expr.any) {
        if (!expr.any.some(e => typeof e === "string" ? sat(e, ti, st, true) : evaluate1(e, ti, st))) {
          const codes = expr.any.filter(e => typeof e === "string").map(canon);
          blocks.push({ type: "any", codes, inPlan: codes.some(x => inPlan(x, st)), terms: codes.map(x => plannedIn(x, st)).filter(Boolean) });
        }
        return;
      }
      if (expr.cls) { const have = earnedBefore(ti, st); if (have < JUNIOR) blocks.push({ type: "cls", cls: expr.cls, need: JUNIOR, have }); return; }
      if (expr.text) warns.push({ type: "text", text: expr.text });
    };
    walk(c.req);
    (c.coreq || []).forEach(q => { if (!sat(q, ti, st, false)) blocks.push({ type: "coreq", code: canon(q), inPlan: inPlan(q, st), known: !!byCode[canon(q)] }); });
    const t = D.terms[ti];
    const exchange = t && approvedExchangeCourse(code, t.id, st);
    if (t && !exchange && c.offered && !c.offered.includes(LETTER[t.season])) blocks.push({ type: "offered", offered: c.offered });
    if ((c.rules || []).includes("noFirstSemester") && ti === FIRST) blocks.push({ type: "first" });
    if (t && !exchange && (st.off || []).includes(t.id)) blocks.push({ type: "off" });
    return { ok: blocks.length === 0, blocks, warns };
  }
  function evaluate1(expr, ti, st) { // nested non-string inside "any"
    if (expr.cls) return earnedBefore(ti, st) >= JUNIOR;
    if (expr.text) return true;
    if (Array.isArray(expr)) return expr.every(e => typeof e === "string" ? sat(e, ti, st, true) : evaluate1(e, ti, st));
    if (expr.any) return expr.any.some(e => typeof e === "string" ? sat(e, ti, st, true) : evaluate1(e, ti, st));
    return true;
  }

  /* ---------- Terms ---------- */
  const isRegular = ti => ["fall", "spring"].includes(D.terms[ti].season);
  const futureIdx = () => D.terms.map((t, i) => i).filter(i => i > CUR);
  // Earliest term (index) where the course can go, ignoring its current place in the plan
  function earliest(code, st, regularOnly = true) {
    const st2 = without(code, st);
    for (const i of futureIdx()) { if (regularOnly && !isRegular(i)) continue; if (evaluate(code, i, st2).ok) return i; }
    return null;
  }
  function clone(st) { return { ...st, done: { ...st.done }, inprog: [...st.inprog], plan: Object.fromEntries(Object.entries(st.plan).map(([k, v]) => [k, [...v]])), slots: { ...(st.slots || {}) } }; }
  function without(code, st) { const s = clone(st); for (const k in s.plan) s.plan[k] = s.plan[k].filter(c => c !== code); return s; }
  function withCourse(code, tid, st) { const s = without(code, st); (s.plan[tid] = s.plan[tid] || []).push(code); return s; }

  // Planned courses that are fine now but would break after the change (move to tid, or removal when tid is null)
  function brokenBy(code, tid, st) {
    const after = tid ? withCourse(code, tid, st) : without(code, st);
    const out = [];
    for (const [t, cs] of Object.entries(st.plan)) {
      if (tIndex[t] <= CUR) continue;
      for (const other of cs) {
        if (other === code) continue;
        if (evaluate(other, tIndex[t], st).ok && !evaluate(other, tIndex[t], after).ok) out.push({ code: other, tid: t });
      }
    }
    return out;
  }

  /* "Add the prerequisite first": missing prerequisite chain placed in the earliest valid semesters.
     Returns { steps:[{code, tid}], target: tid|null }. Nothing is changed: the caller confirms first. */
  function prereqChain(code, st) {
    const sim = clone(st), steps = [], seen = new Set();
    const place = (cd) => {
      if (seen.has(cd)) return; seen.add(cd);
      const c = byCode[cd]; if (!c) return;
      const need = [];
      const walk = e => {
        if (!e) return;
        if (typeof e === "string") { if (!inPlan(e, sim)) need.push(canon(e)); return; }
        if (Array.isArray(e)) { e.forEach(walk); return; }
        if (e.any) { const codes = e.any.filter(x => typeof x === "string").map(canon); if (!codes.some(x => inPlan(x, sim))) need.push(codes[0]); }
      };
      walk(c.req);
      need.forEach(n => { if (!inPlan(n, sim)) { place(n); } });
      return;
    };
    place(code);
    // Place each needed course (dependencies first) in its earliest regular term
    const order = [];
    const visit = cd => {
      const c = byCode[cd]; if (!c || order.includes(cd)) return;
      leaves(c.req).forEach(p => { if (seen.has(p) && !inPlan(p, st)) visit(p); });
      order.push(cd);
    };
    [...seen].forEach(visit);
    for (const cd of order) {
      if (cd === code || inPlan(cd, sim)) continue;
      const i = earliest(cd, sim);
      if (i === null) return { steps, target: null, stuck: cd };
      (sim.plan[D.terms[i].id] = sim.plan[D.terms[i].id] || []).push(cd);
      steps.push({ code: cd, tid: D.terms[i].id });
    }
    const ti = earliest(code, sim);
    return { steps, target: ti === null ? null : D.terms[ti].id, sim };
  }

  /* Short readable summary of a prerequisite expression */
  function summary(code) {
    const c = byCode[code]; if (!c) return "";
    const part = e => typeof e === "string" ? canon(e) : Array.isArray(e) ? e.map(part).join(" and ") : e.any ? e.any.map(part).join(" or ") : e.cls ? "Junior classification" : e.text ? e.text : "";
    const req = c.req && c.req.length ? (Array.isArray(c.req) ? c.req.map(part).join(", ") : part(c.req)) : "";
    return req;
  }
  function coreqSummary(code) { const c = byCode[code]; return c && c.coreq ? c.coreq.join(", ") : ""; }

  /* ---------- Chart boxes: which course fills each box ---------- */
  function assign(st) {
    const out = {}, used = new Set();
    if (!P) return { box: out, boxOf: {} };
    const known = code => inPlan(code, st);
    const order = code => has(code, st) ? -1 : tIndex[plannedIn(code, st)] ?? 999;
    P.boxes.filter(b => b.kind === "course").forEach(b => { out[b.id] = b.code; used.add(b.code); });
    P.boxes.filter(b => b.kind === "choice").forEach(b => {
      const pick = st.slots && st.slots[b.id];
      let code = pick && b.options.includes(pick) && known(pick) ? pick : null;
      if (!code) code = b.options.filter(o => known(o) && !used.has(o)).sort((x, y) => order(x) - order(y))[0] || null;
      out[b.id] = code; if (code) used.add(code);
    });
    const track = st.track && (P.specializations || []).find(s => s.id === st.track);
    P.boxes.filter(b => b.slot === "spec").forEach(b => {
      let code = null;
      if (track) {
        if (b.n < track.required.length) code = track.required[b.n].code;
        else {
          const pick = st.slots && st.slots[b.id];
          code = pick && track.electives.some(e => e.code === pick) ? pick : (track.electives.map(e => e.code).find(x => known(x) && !used.has(x)) || null);
        }
      }
      out[b.id] = code; if (code && known(code)) used.add(code); else if (code) used.add(code);
    });
    const minors = D.courses.filter(c => c.cat === "min" && known(c.code)).map(c => c.code).sort((x, y) => order(x) - order(y));
    P.boxes.filter(b => b.slot === "minor").forEach(b => { out[b.id] = minors[b.n] || null; if (minors[b.n]) used.add(minors[b.n]); });
    const pickSlot = (b, cand) => {
      const pick = st.slots && st.slots[b.id];
      let code = pick && known(pick) && !used.has(pick) ? pick : null;
      if (!code) code = cand.find(x => known(x) && !used.has(x)) || null;
      out[b.id] = code; if (code) used.add(code);
    };
    if (P.computingElective) P.boxes.filter(b => b.slot === "comp").forEach(b => pickSlot(b, D.courses.map(c => c.code).filter(x => P.computingElective.match.test(x)).sort((x, y) => order(x) - order(y))));
    const extras = () => [...Object.keys(st.done), ...st.inprog, ...Object.values(st.plan).flat()].filter(x => byCode[x] && !used.has(x)).sort((x, y) => order(x) - order(y));
    P.boxes.filter(b => b.slot === "free").forEach(b => pickSlot(b, extras()));
    const boxOf = {};
    for (const [id, code] of Object.entries(out)) if (code && !boxOf[code]) boxOf[code] = id;
    return { box: out, boxOf };
  }
  // Category used for credit totals: courses counted as Computing or Free Electives count as "ele"
  function catOf(code, st, asg) {
    const c = byCode[code]; if (!c) return "ele";
    const a = asg || assign(st), id = a.boxOf[code];
    if (id && P) { const b = P.boxes.find(x => x.id === id); if (b && (b.slot === "comp" || b.slot === "free")) return "ele"; if (b && b.slot === "spec" && P.specCat) return P.specCat; }
    return c.cat;
  }
  // A course is redundant when every chart choice box it belongs to is already filled by another course
  function redundant(code, st, asg) {
    if (!P) return false;
    const boxes = P.boxes.filter(b => b.kind === "choice" && b.options.includes(code));
    if (!boxes.length) return false;
    const a = asg || assign(st);
    return boxes.every(b => a.box[b.id] && a.box[b.id] !== code);
  }

  return { make: makeRules, program: P, byCode, tIndex, CUR, FIRST, JUNIOR, canon, leaves, has, inPlan, plannedIn, sat, earnedBefore, termCredits, termLimit,
    evaluate, exchangePartner, approvedExchangeCourse, earliest, isRegular, futureIdx, clone, without, withCourse, brokenBy, prereqChain, summary, coreqSummary, assign, catOf, redundant };
})(window.GP_DATA, (window.GP_PROGRAMS || {})[window.GP_DATA.student.programId] || null);
