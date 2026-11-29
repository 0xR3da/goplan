/* GoPlan smart suggestions (v18): "Plan next semester", "Auto-plan to graduation" and the "★ Suggested" list.
   Loads after app.js and works through its shared API (window.GoPlan: the state S, dialogs, snap/undo, save/render).
   One planner for all three:
   - needs(st) lists what the degree still asks for, in chart order: required chart courses, choice boxes, the
     specialization track (S.track), the computing elective, the minor (category "min"), and placeholders;
   - fillTerm() fills one Fall or Spring with a full load (aiming at 15-17 SCH, never above the term's limit), course by
     course, each one checked with GPRules.evaluate against the would-be plan (corequisites go in together);
     an exchange semester only takes its host university's approved courses (the rules block the others there);
   - priority: chains that must start now so they can finish in time, then courses on schedule for the student's
     chart semester, required chart courses before the rest, then the courses that unlock the most later ones.
   Nothing changes until the student presses Apply, which goes through snap(): Undo brings the previous plan back. */
(function () {
  const G = window.GoPlan, R = window.GPRules;
  if (!G || !R || !window.GP_I18N) return;
  const D = G.D, byCode = R.byCode, P = R.program, CUR = R.CUR;
  const t = (k, p) => G.t(k, p), esc = G.esc;

  /* ---------- Text (English, French, Arabic) ---------- */
  const strings = {
    en: {
      sg_group: "Smart planning",
      sg_next: "Plan next semester", sg_nextHint: "Fill your next semester with a full load you can take",
      sg_all: "Auto-plan to graduation", sg_allHint: "Plan every semester until nothing required is left",
      sg_nextTitle: "Plan {t}", sg_allTitle: "Plan to graduation",
      sg_leadNext: "These are courses you still need and can take in {t}. Check them, then apply.",
      sg_leadAll: "GoPlan filled {n} semesters with courses you still need. Courses you already planned stay where they are.",
      sg_leadAll1: "GoPlan filled 1 semester with courses you still need. Courses you already planned stay where they are.",
      sg_leadEx: "{t} is your exchange at {h}: only its approved courses can go there.",
      sg_kept: "Already planned", sg_credits: "{n} credits", sg_limit: "limit {m}",
      sg_sum: "{n} courses, {c} credits added",
      sg_grad: "Projected graduation", sg_move: "{a} → {b}",
      sg_same: "no change", sg_earlier: "1 semester earlier", sg_earlierN: "{n} semesters earlier",
      sg_later: "1 semester later", sg_laterN: "{n} semesters later",
      sg_gradOwn: "The projection counts the {n} credits you still choose yourself (below) as a later semester. Add them to a semester with room to keep the earlier date.",
      sg_apply: "Apply", sg_applied: "{n} courses added to your plan.", sg_applied1: "1 course added to your plan.",
      sg_rReq: "Required for your degree", sg_rTrack: "Required in your {x} specialization", sg_rTrackEl: "Elective in your {x} specialization",
      sg_rMinor: "Needed for your {m} minor", sg_rChoice: "Your pick for {b} (you can swap it)",
      sg_rComp: "Your computing elective (you can swap it)", sg_rPh: "Placeholder: choose the real course later",
      sg_rCoreq: "Taken with {c} (corequisite)", sg_rEx: "Approved at {h} for {t}", sg_unlock1: "Unlocks 1 later course",
      sg_notes: "Still for you to decide",
      sg_noTrack: "Choose your specialization in the flowchart view ({x}): then GoPlan can plan its {n} credits.",
      sg_noComp: "Your computing elective waits for your specialization too.",
      sg_free: "Free electives ({n} credits): pick any courses you like.", sg_room: "Room left for them: {list}.",
      sg_ph: "Placeholders to replace with real courses: {codes}.",
      sg_min: "{t} has {n} credits, below your scholarship minimum of {m}: no other course you still need fits there. Add a course you like to reach {m}.",
      sg_stuck: "{c} isn't planned: {why}.",
      sg_whyPre: "it needs {p} first", sg_whyCls: "it needs Junior classification ({n} credits)",
      sg_whyEx: "it isn't approved at your exchange university", sg_whyTerms: "no semester left in the planner can take it",
      sg_noHost: "Choose your host university for {t} first: open Approved courses on its card.",
      sg_full: "{t} already has a full load ({n} credits).",
      sg_nothing: "Nothing to add to {t}: none of the courses you still need can be taken then.",
      sg_allDone: "Everything your degree requires is already in your plan.",
      sg_noTerm: "There is no future Fall or Spring semester open to plan.",
      sg_sugEx: "{t} is your exchange at {h}: these courses are approved there."
    },
    fr: {
      sg_group: "Planification intelligente",
      sg_next: "Planifier le prochain semestre", sg_nextHint: "Remplir votre prochain semestre avec une charge complète que vous pouvez suivre",
      sg_all: "Planifier jusqu’au diplôme", sg_allHint: "Planifier chaque semestre jusqu’à ce qu’il ne reste rien d’obligatoire",
      sg_nextTitle: "Planifier {t}", sg_allTitle: "Plan jusqu’au diplôme",
      sg_leadNext: "Voici des cours qu’il vous reste à suivre et que vous pouvez prendre en {t}. Vérifiez-les, puis appliquez.",
      sg_leadAll: "GoPlan a rempli {n} semestres avec les cours qu’il vous reste. Les cours déjà prévus restent à leur place.",
      sg_leadAll1: "GoPlan a rempli 1 semestre avec les cours qu’il vous reste. Les cours déjà prévus restent à leur place.",
      sg_leadEx: "{t} est votre échange à {h} : seuls ses cours approuvés peuvent y aller.",
      sg_kept: "Déjà prévu", sg_credits: "{n} crédits", sg_limit: "limite {m}",
      sg_sum: "{n} cours, {c} crédits ajoutés",
      sg_grad: "Diplôme prévu", sg_move: "{a} → {b}",
      sg_same: "sans changement", sg_earlier: "1 semestre plus tôt", sg_earlierN: "{n} semestres plus tôt",
      sg_later: "1 semestre plus tard", sg_laterN: "{n} semestres plus tard",
      sg_gradOwn: "La projection compte les {n} crédits que vous choisissez vous-même (ci-dessous) comme un semestre de plus. Ajoutez-les à un semestre qui a de la place pour garder la date plus tôt.",
      sg_apply: "Appliquer", sg_applied: "{n} cours ajoutés à votre plan.", sg_applied1: "1 cours ajouté à votre plan.",
      sg_rReq: "Obligatoire pour votre diplôme", sg_rTrack: "Obligatoire dans votre spécialisation {x}", sg_rTrackEl: "Option de votre spécialisation {x}",
      sg_rMinor: "Requis pour votre mineure {m}", sg_rChoice: "Votre choix pour {b} (modifiable)",
      sg_rComp: "Votre option en informatique (modifiable)", sg_rPh: "Emplacement : choisissez le vrai cours plus tard",
      sg_rCoreq: "Pris avec {c} (corequis)", sg_rEx: "Approuvé à {h} pour {t}", sg_unlock1: "Débloque 1 cours",
      sg_notes: "À décider vous-même",
      sg_noTrack: "Choisissez votre spécialisation dans la vue organigramme ({x}) : GoPlan pourra alors planifier ses {n} crédits.",
      sg_noComp: "Votre option en informatique attend aussi votre spécialisation.",
      sg_free: "Options libres ({n} crédits) : choisissez les cours que vous voulez.", sg_room: "Place disponible : {list}.",
      sg_ph: "Emplacements à remplacer par de vrais cours : {codes}.",
      sg_min: "{t} compte {n} crédits, sous votre minimum de bourse de {m} : aucun autre cours qu’il vous reste n’y entre. Ajoutez un cours de votre choix pour atteindre {m}.",
      sg_stuck: "{c} n’est pas planifié : {why}.",
      sg_whyPre: "il faut d’abord {p}", sg_whyCls: "il faut le statut Junior ({n} crédits)",
      sg_whyEx: "il n’est pas approuvé dans votre université d’échange", sg_whyTerms: "aucun semestre restant du planificateur ne peut le prendre",
      sg_noHost: "Choisissez d’abord votre université d’accueil pour {t} : ouvrez Cours approuvés sur sa carte.",
      sg_full: "{t} a déjà une charge complète ({n} crédits).",
      sg_nothing: "Rien à ajouter en {t} : aucun des cours qu’il vous reste ne peut être pris à ce moment.",
      sg_allDone: "Tout ce que votre diplôme exige est déjà dans votre plan.",
      sg_noTerm: "Aucun semestre d’automne ou de printemps futur n’est libre à planifier.",
      sg_sugEx: "{t} est votre échange à {h} : ces cours y sont approuvés."
    },
    ar: {
      sg_group: "التخطيط الذكي",
      sg_next: "خطّط للفصل القادم", sg_nextHint: "املأ فصلك القادم بعبء كامل من المقررات المتاحة لك",
      sg_all: "خطة تلقائية حتى التخرج", sg_allHint: "خطّط لكل فصل حتى لا يبقى أي مقرر مطلوب",
      sg_nextTitle: "خطة {t}", sg_allTitle: "الخطة حتى التخرج",
      sg_leadNext: "هذه مقررات ما زلت تحتاجها ويمكنك أخذها في {t}. راجعها ثم طبّقها.",
      sg_leadAll: "تم ملء {n} فصول بالمقررات التي ما زلت تحتاجها. تبقى المقررات التي خططت لها في أماكنها.",
      sg_leadAll1: "تم ملء فصل واحد بالمقررات التي ما زلت تحتاجها. تبقى المقررات التي خططت لها في أماكنها.",
      sg_leadEx: "{t} هو فصل تبادلك في {h}: لا يقبل إلا مقرراتها المعتمدة.",
      sg_kept: "مخطط له مسبقاً", sg_credits: "{n} ساعة", sg_limit: "الحد {m}",
      sg_sum: "المقررات المضافة: {n}، الساعات: {c}",
      sg_grad: "التخرج المتوقع", sg_move: "{a} ← {b}",
      sg_same: "دون تغيير", sg_earlier: "أبكر بفصل واحد", sg_earlierN: "أبكر بـ {n} فصول",
      sg_later: "متأخر بفصل واحد", sg_laterN: "متأخر بـ {n} فصول",
      sg_gradOwn: "يَحسب التوقع الساعات الـ {n} التي تختارها بنفسك (أدناه) فصلاً إضافياً. أضفها إلى فصل فيه مكان لتحافظ على الموعد الأبكر.",
      sg_apply: "تطبيق", sg_applied: "المقررات المضافة إلى خطتك: {n}.", sg_applied1: "أُضيف مقرر واحد إلى خطتك.",
      sg_rReq: "إجباري لشهادتك", sg_rTrack: "إجباري في تخصص {x}", sg_rTrackEl: "اختياري في تخصص {x}",
      sg_rMinor: "مطلوب لتخصصك الفرعي {m}", sg_rChoice: "اختيارك لخانة {b} (يمكنك تغييره)",
      sg_rComp: "مقررك الاختياري في الحوسبة (يمكنك تغييره)", sg_rPh: "خانة مؤقتة: اختر المقرر الفعلي لاحقاً",
      sg_rCoreq: "يؤخذ مع {c} (متطلب متزامن)", sg_rEx: "معتمد في {h} لفصل {t}", sg_unlock1: "يفتح مقرراً لاحقاً واحداً",
      sg_notes: "عليك أن تقرر",
      sg_noTrack: "اختر تخصصك في عرض المخطط ({x}): بعدها يخطط GoPlan لساعاته الـ {n}.",
      sg_noComp: "مقررك الاختياري في الحوسبة ينتظر تخصصك أيضاً.",
      sg_free: "المقررات الحرة ({n} ساعة): اختر ما يعجبك من المقررات.", sg_room: "المكان المتاح لها: {list}.",
      sg_ph: "خانات مؤقتة يجب استبدالها بمقررات فعلية: {codes}.",
      sg_min: "في {t} {n} ساعة، أقل من الحد الأدنى لمنحتك ({m}): لا يتسع لأي مقرر آخر ما زلت تحتاجه. أضف مقرراً تختاره لتبلغ {m}.",
      sg_stuck: "لم يُخطَّط {c}: {why}.",
      sg_whyPre: "يتطلب {p} أولاً", sg_whyCls: "يتطلب مستوى السنة الثالثة ({n} ساعة)",
      sg_whyEx: "غير معتمد في جامعة التبادل", sg_whyTerms: "لا يوجد فصل متبقٍّ في المخطِّط يتسع له",
      sg_noHost: "اختر أولاً جامعتك المضيفة لفصل {t}: افتح المقررات المعتمدة في بطاقته.",
      sg_full: "في {t} عبء كامل مسبقاً ({n} ساعة).",
      sg_nothing: "لا شيء يُضاف إلى {t}: لا يمكن أخذ أي مقرر ما زلت تحتاجه في ذلك الفصل.",
      sg_allDone: "كل ما تتطلبه شهادتك موجود في خطتك.",
      sg_noTerm: "لا يوجد فصل خريف أو ربيع قادم متاح للتخطيط.",
      sg_sugEx: "{t} هو فصل تبادلك في {h}: هذه المقررات معتمدة هناك."
    }
  };
  Object.entries(strings).forEach(([lang, entries]) => Object.assign(window.GP_I18N[lang] = window.GP_I18N[lang] || {}, entries));

  /* ---------- Small helpers ---------- */
  const CATS = Object.keys(D.requirements);
  const REG = i => !!D.terms[i] && (D.terms[i].season === "fall" || D.terms[i].season === "spring");
  const credit = code => (byCode[code] || { cr: 0 }).cr;
  const sum = codes => (codes || []).reduce((a, c) => a + credit(c), 0);
  const hasText = e => !!e && (e.text ? true : Array.isArray(e) ? e.some(hasText) : e.any ? e.any.some(hasText) : false);
  // Options GoPlan avoids when a choice box has others: placeholders, printed conditions, corequisites
  const awkward = code => { const c = byCode[code]; return !c || !!c.placeholder || hasText(c.req) || (c.coreq || []).length > 0; };
  const isolate = s => "⁨" + s + "⁩";
  const cmp = (a, b) => { for (let i = 0; i < a.length; i++) { if (a[i] < b[i]) return -1; if (a[i] > b[i]) return 1; } return 0; };
  // Courses that list each course as a prerequisite
  const DEP = {};
  D.courses.forEach(c => (c.pre || R.leaves(c.req)).forEach(p => { if (p !== c.code) (DEP[p] = DEP[p] || []).push(c.code); }));
  const S = () => G.S;
  const openTerm = tid => !G.isOff(tid) || G.isExchange(tid);
  const futureRegular = () => D.terms.map((x, i) => i).filter(i => i > CUR && REG(i) && openTerm(D.terms[i].id)).map(i => D.terms[i].id);
  // The next Fall or Spring that still has room (a plan made earlier may already fill the next ones)
  const nextTerm = () => { const all = futureRegular(); return all.find(tid => (G.S.plan[tid] || []).reduce((a, c) => a + ((byCode[c] || {}).cr || 0), 0) < 15) || all[0] || null; };
  const trackOf = st => (st.track && P && (P.specializations || []).find(s => s.id === st.track)) || null;
  const minorName = () => { const m = (window.GP_MINORS || []).find(x => x.id === window.GP_MINOR); return m ? (m.name[S().lang] || m.name.en) : ""; };
  const hostOf = tid => { const p = R.exchangePartner(tid, S()); return p ? (p.id === "your-choice" ? t("exPelPartner") : p.name) : ""; };
  // The chart's own name for its tracks ("Specializations", "Thematic areas"), as the flowchart view prints it
  const trackLabel = () => { const o = P && P.strings && (P.strings[S().lang] || P.strings.en); return (o && o.fc_tracks) || t("fc_tracks"); };
  const clone = st => { const s = R.clone(st); s.slots = { ...(st.slots || {}) }; return s; };
  // Credits each category still needs (same count as the dashboard: done, in progress and planned, by chart box)
  function catLeft(st) {
    const asg = R.assign(st), got = {}, planned = new Set(Object.values(st.plan).flat());
    CATS.forEach(k => got[k] = 0);
    for (const c of D.courses) if (st.done[c.code] || st.inprog.includes(c.code) || planned.has(c.code)) { const k = R.catOf(c.code, st, asg); if (k in got) got[k] += c.cr; }
    return Object.fromEntries(CATS.map(k => [k, Math.max(0, D.requirements[k] - got[k])]));
  }
  // The student's chart semester in term index ti (1 = first Fall), counting semesters off as not studied
  function chartSem(ti) {
    let n = 0;
    for (let i = R.FIRST; i <= ti; i++) if (REG(i) && (i <= CUR || openTerm(D.terms[i].id))) n++;
    return Math.max(1, n);
  }

  /* ---------- What the degree still asks for ---------- */
  // items: { kind, cands (codes, best first), box, col }. kind: core | track | trackEl | choice | comp | minor | ph
  function needs(st) {
    const items = [], notes = {};
    const have = code => R.inPlan(code, st);
    const left = catLeft(st);
    if (!P) {
      for (const k of CATS) { let n = left[k]; for (const c of D.courses) { if (n <= 0) break; if (c.cat === k && !have(c.code) && !c.placeholder) { items.push({ kind: "core", cands: [c.code], col: 1 }); n -= c.cr; } } }
      return { items, notes };
    }
    const asg = R.assign(st), tr = trackOf(st), hasTracks = (P.specializations || []).length > 0;
    const boxed = new Set(P.boxes.flatMap(b => b.code ? [b.code] : b.options || []));
    const trackCodes = new Set(tr ? [...tr.required, ...tr.electives].map(e => e.code) : []);
    const prefer = (b, opts) => {
      const pick = st.slots && st.slots[b.id];
      opts = opts.filter(o => byCode[o] && !have(o));
      opts = [...opts.filter(o => !awkward(o)), ...opts.filter(awkward)];
      return pick && opts.includes(pick) ? [pick, ...opts.filter(o => o !== pick)] : opts;
    };
    for (const b of P.boxes) {
      if (b.kind === "course" && b.code) {
        const c = byCode[b.code];
        if (c && !have(b.code)) items.push({ kind: c.placeholder ? "ph" : "core", cands: [b.code], box: b.id, col: b.col });
      } else if (b.kind === "choice") {
        if (asg.box[b.id]) continue;
        const opts = prefer(b, b.options);
        if (opts.length) items.push({ kind: "choice", cands: opts, box: b.id, col: b.col, name: b.name });
      } else if (b.slot === "spec") {
        if (!tr) continue;
        if (b.n < tr.required.length) { const code = tr.required[b.n].code; if (byCode[code] && !have(code)) items.push({ kind: "track", cands: [code], col: b.col }); }
        else {
          const cur = asg.box[b.id]; if (cur && have(cur)) continue;
          const opts = prefer(b, tr.electives.map(e => e.code));
          if (opts.length) items.push({ kind: "trackEl", cands: opts, box: b.id, col: b.col });
        }
      } else if (b.slot === "comp") {
        if (asg.box[b.id]) continue;
        if (!tr && hasTracks) { notes.comp = true; continue; }
        const re = P.computingElective && P.computingElective.match;
        const opts = re ? prefer(b, D.courses.filter(c => re.test(c.code) && !boxed.has(c.code) && !trackCodes.has(c.code)).map(c => c.code)) : [];
        if (opts.length) items.push({ kind: "comp", cands: opts, box: b.id, col: b.col });
      } else if (b.slot === "free") {
        if (!asg.box[b.id]) notes.free = (notes.free || 0) + (b.cr || 3);
      }
    }
    const specCat = P.specCat || "spe";
    if (hasTracks && !tr && left[specCat] > 0) notes.track = left[specCat];
    // The minor: its courses until its credits are met (chart boxes in BSCSC, on top of the degree elsewhere)
    if (D.requirements.min && left.min > 0) {
      const pool = D.courses.filter(c => c.cat === "min" && !have(c.code)).map(c => c.code);
      const boxes = P.boxes.filter(b => b.slot === "minor"), filled = D.courses.filter(c => c.cat === "min" && have(c.code)).length;
      for (let n = left.min, k = 0; n > 0 && k < pool.length; n -= 3, k++) items.push({ kind: "minor", cands: pool, col: boxes[filled + k] ? boxes[filled + k].col : 3 + filled + k });
    }
    return { items, notes };
  }

  /* ---------- Ranking ---------- */
  const TIER = { core: 0, track: 0, minor: 1, choice: 1, trackEl: 1, comp: 1, ph: 2 };
  function ranker(items) {
    const need = new Set(items.flatMap(it => it.cands)), memo = {}, umemo = {};
    const depth = (code, path = new Set()) => {
      if (memo[code] != null) return memo[code];
      if (path.has(code)) return 0;
      path.add(code);
      let d = 1;
      for (const x of DEP[code] || []) if (need.has(x)) d = Math.max(d, 1 + depth(x, path));
      path.delete(code);
      return memo[code] = d;
    };
    const unlocks = code => {
      if (umemo[code] != null) return umemo[code];
      const out = new Set(), go = c => (DEP[c] || []).forEach(x => { if (need.has(x) && !out.has(x)) { out.add(x); go(x); } });
      go(code);
      return umemo[code] = out.size;
    };
    const total = items.reduce((a, it) => a + credit(it.cands[0]), 0);
    return { depth, unlocks, total };
  }
  // Candidates for term ti: every course still needed that passes the rules there (with its corequisites when needed)
  function candidates(st, ti, items, room) {
    const rk = ranker(items), E = Math.max(1, Math.ceil(rk.total / 16)), sem = chartSem(ti), out = [], seen = new Set();
    items.forEach(it => it.cands.forEach((code, pos) => {
      if (seen.has(code) || !byCode[code] || R.inPlan(code, st)) return;
      const ev = R.evaluate(code, ti, st);
      let group = [code];
      if (!ev.ok) {
        if (!ev.blocks.length || !ev.blocks.every(b => b.type === "coreq")) return;
        const extra = [...new Set(ev.blocks.map(b => b.code))];
        if (!extra.every(x => byCode[x] && !R.inPlan(x, st) && R.evaluate(x, ti, st).ok)) return;
        group = [...extra, code];
      }
      if (room && !room(sum(group))) return;
      seen.add(code);
      const d = rk.depth(code), col = it.col || 8;
      // Chains that must start now first; then what the chart puts in this semester or before, then the next one, then later
      const due = col <= sem ? 0 : col === sem + 1 ? 1 : 2;
      out.push({ code, group, it, d, unlocks: rk.unlocks(code), ahead: col > sem + 2, key: [d >= E ? 0 : 1, due, TIER[it.kind] ?? 1, -d, col, pos, -rk.unlocks(code), code] });
    }));
    return out.sort((a, b) => cmp(a.key, b.key));
  }

  /* ---------- Fill one semester ---------- */
  function fillTerm(st, tid, log, cap = 17) {
    const ti = R.tIndex[tid], lim = R.termLimit(tid).cr, hi = Math.min(cap, lim), lo = Math.min(15, lim);
    const list = st.plan[tid] = st.plan[tid] || [];
    const added = [], rejected = new Set();
    for (let guard = 0; guard < 24; guard++) {
      const { items } = needs(st);
      if (!items.length) break;
      const now = sum(list);
      const room = add => now + add <= hi || (now < lo && now + add <= lim);
      let cands = candidates(st, ti, items, room).filter(c => !rejected.has(c.code));
      // Courses far ahead of the student's chart semester only fill a semester that would stay light
      if (now >= lo) cands = cands.filter(c => !c.ahead);
      const best = cands[0];
      if (!best) break;
      best.group.forEach(x => list.push(x));
      if (!best.group.every(x => R.evaluate(x, ti, st).ok)) { best.group.forEach(x => list.splice(list.lastIndexOf(x), 1)); rejected.add(best.code); continue; }
      if (best.it.box && ["choice", "trackEl", "comp"].includes(best.it.kind)) st.slots[best.it.box] = best.code;
      best.group.forEach(x => added.push(x === best.code ? { code: x, kind: best.it.kind, box: best.it.box, unlocks: best.unlocks } : { code: x, kind: "coreq", with: best.code }));
    }
    if (!list.length) delete st.plan[tid];
    if (log) log[tid] = added;
    return added;
  }

  /* ---------- Checks ---------- */
  // Rule problems in the future semesters of a plan: the same checks as the plan warnings (analyze)
  function problems(st) {
    const out = new Set();
    for (const [tid, cs] of Object.entries(st.plan)) {
      const ti = R.tIndex[tid]; if (ti == null || ti <= CUR) continue;
      for (const code of cs) R.evaluate(code, ti, st).blocks.forEach(b => out.add(tid + "|" + code + "|" + b.type));
      const lim = R.termLimit(tid); if (sum(cs) > lim.cr || (lim.courses && cs.length > lim.courses)) out.add(tid + "|limit");
    }
    return out;
  }
  // Safety net: drop any added course that would bring a new problem (none should)
  function sanitize(st, base, log) {
    const before = problems(base);
    for (let k = 0; k < 40; k++) {
      const fresh = [...problems(st)].filter(x => !before.has(x));
      if (!fresh.length) return;
      const [tid, code] = fresh[0].split("|");
      const mine = log[tid] || [];
      const drop = code && mine.some(a => a.code === code) ? code : mine.length ? mine[mine.length - 1].code : null;
      if (!drop) return;
      st.plan[tid] = (st.plan[tid] || []).filter(c => c !== drop);
      log[tid] = mine.filter(a => a.code !== drop);
      if (!st.plan[tid].length) delete st.plan[tid];
    }
  }
  // Projection (the planner's own) for a would-be plan
  function projectionOf(st) {
    const s = S(), keep = { plan: s.plan, slots: s.slots };
    s.plan = st.plan; s.slots = st.slots;
    try { return G.projection(); } finally { s.plan = keep.plan; s.slots = keep.slots; }
  }
  const regIdx = pr => G.regIndex(pr.season, pr.year);

  /* ---------- Plans ---------- */
  function planNext() {
    const s = S(), tid = nextTerm();
    if (!tid) return { tid: null, msg: t("sg_noTerm") };
    const st = clone(s), log = {};
    if (G.isExchange(tid) && !R.exchangePartner(tid, s)) return { tid, msg: t("sg_noHost", { t: G.termName(tid) }) };
    const had = sum(s.plan[tid]);
    fillTerm(st, tid, log);
    sanitize(st, s, log);
    return { tid, st, log, had, ...report(st, log, [tid], false) };
  }
  // Auto-plan: 15-17 credits a semester; when that leaves a light last semester or a later graduation, 18 is tried too
  function planAll() {
    const a = planAllWith(17);
    const lightLast = r => { const k = Object.keys(r.log).sort((x, y) => R.tIndex[x] - R.tIndex[y]).pop(); return k && !G.isExchange(k) && sum(r.st.plan[k]) < Math.max(S().scholarship || 0, 12); };
    if (!lightLast(a) && regIdx(a.after) <= regIdx(a.before)) return a;
    const b = planAllWith(18), score = r => [regIdx(r.after), r.left, lightLast(r) ? 1 : 0, Object.keys(r.log).length];
    return cmp(score(b), score(a)) < 0 ? b : a;
  }
  function planAllWith(cap) {
    const s = S(), st = clone(s), log = {}, terms = futureRegular();
    let idle = 0;
    for (const tid of terms) {
      if (!needs(st).items.length) break;
      if (G.isExchange(tid) && !R.exchangePartner(tid, s)) continue;
      const added = fillTerm(st, tid, log, cap);
      if (!added.length) delete log[tid];
      if (added.length) idle = 0;
      else if (!G.isExchange(tid) && sum(st.plan[tid]) < 15 && ++idle >= 4) break;
    }
    compact(st, log);
    balance(st, log);
    sanitize(st, s, log);
    Object.keys(log).forEach(k => { if (!log[k].length) delete log[k]; });
    return { st, log, ...report(st, log, Object.keys(log), true) };
  }
  // A light last semester: move its new courses into earlier new semesters with room, so it isn't needed at all
  function compact(st, log) {
    const mine = Object.keys(log).filter(k => log[k].length).sort((a, b) => R.tIndex[a] - R.tIndex[b]);
    if (mine.length < 2) return;
    const last = mine[mine.length - 1], lastI = R.tIndex[last];
    const ours = new Set(log[last].map(a => a.code));
    if ((st.plan[last] || []).some(c => !ours.has(c))) return; // the student planned something there too
    if (Object.entries(st.plan).some(([k, cs]) => cs.length && R.tIndex[k] > lastI)) return;
    if (sum(st.plan[last]) >= Math.max(S().scholarship || 0, 12)) return;
    const trial = clone(st), moved = [];
    for (const code of [...trial.plan[last]]) {
      let ok = false;
      for (const k of mine.slice(0, -1)) {
        const lim = R.termLimit(k).cr;
        if (sum(trial.plan[k]) + credit(code) > lim) continue;
        trial.plan[last] = trial.plan[last].filter(c => c !== code);
        (trial.plan[k] = trial.plan[k] || []).push(code);
        if (R.evaluate(code, R.tIndex[k], trial).ok) { ok = true; moved.push([code, k]); break; }
        trial.plan[k] = trial.plan[k].filter(c => c !== code); trial.plan[last].push(code);
      }
      if (!ok) return;
    }
    if (problems(trial).size > problems(st).size) return;
    delete trial.plan[last];
    st.plan = trial.plan;
    for (const [code, k] of moved) { const a = log[last].find(x => x.code === code); log[k].push(a); }
    delete log[last];
  }
  // A last semester below the scholarship minimum: bring courses over from earlier new semesters that stay at the minimum
  function balance(st, log) {
    const min = S().scholarship || 0, mine = Object.keys(log).filter(k => log[k].length).sort((a, b) => R.tIndex[a] - R.tIndex[b]);
    const last = mine[mine.length - 1];
    if (!min || !last || mine.length < 2 || G.isExchange(last)) return;
    for (let guard = 0; guard < 12 && sum(st.plan[last]) < min; guard++) {
      let done = false;
      const donors = mine.slice(0, -1).filter(k => !G.isExchange(k)).sort((a, b) => sum(st.plan[b]) - sum(st.plan[a]));
      for (const k of donors) {
        for (const a of [...log[k]].reverse()) {
          const n = sum(st.plan[k]) - credit(a.code);
          if (n < min || sum(st.plan[last]) + credit(a.code) > R.termLimit(last).cr) continue;
          const trial = clone(st);
          trial.plan[k] = trial.plan[k].filter(c => c !== a.code); trial.plan[last].push(a.code);
          if (!R.evaluate(a.code, R.tIndex[last], trial).ok) continue;
          const now = problems(st), fresh = [...problems(trial)].filter(x => !now.has(x));
          if (fresh.length) continue;
          st.plan = trial.plan; log[k] = log[k].filter(x => x !== a); log[last].push(a); done = true; break;
        }
        if (done) break;
      }
      if (!done) return;
    }
  }
  // What the preview says besides the courses: graduation before/after and what is left for the student
  function report(st, log, tids, all) {
    const s = S(), before = G.projection(), after = projectionOf(st), { items, notes } = needs(st), out = [];
    if (all) futureRegular().filter(k => G.isExchange(k) && !R.exchangePartner(k, s)).forEach(k => out.push(t("sg_noHost", { t: G.termName(k) })));
    if (notes.track) out.push(t("sg_noTrack", { x: trackLabel(), n: notes.track }));
    if (notes.comp) out.push(t("sg_noComp"));
    if (notes.free) {
      const room = Object.keys(st.plan).filter(k => (all || tids.includes(k)) && R.tIndex[k] > CUR && REG(R.tIndex[k]) && !G.isOff(k) && sum(st.plan[k]) <= 15).sort((a, b) => R.tIndex[a] - R.tIndex[b]).slice(0, 3);
      out.push(t("sg_free", { n: notes.free }) + (room.length ? " " + t("sg_room", { list: room.map(k => `${G.termName(k)} (${t("sg_credits", { n: sum(st.plan[k]) })})`).join(", ") }) : ""));
    }
    const ph = Object.values(log).flat().filter(a => a.kind === "ph").map(a => a.code);
    if (ph.length) out.push(t("sg_ph", { codes: ph.join(", ") }));
    for (const k of tids) {
      const n = sum(st.plan[k]);
      if (!G.isExchange(k) && s.scholarship > 0 && n > 0 && n < s.scholarship) out.push(t("sg_min", { t: G.termName(k), n, m: s.scholarship }));
    }
    // Courses still needed that no semester could take, with the first reason the rules give
    if (!all) return { before, after, notes: out, left: items.length, own: (notes.free || 0) + (notes.track || 0) + (notes.comp ? 3 : 0) };
    const lastOpen = futureRegular().filter(k => !G.isExchange(k)).pop();
    const seen = new Set();
    for (const it of items) {
      const code = it.cands[0]; if (seen.has(code) || it.kind === "minor" && seen.has("minor")) continue;
      seen.add(code); if (it.kind === "minor") seen.add("minor");
      const ev = lastOpen ? R.evaluate(code, R.tIndex[lastOpen], st) : { ok: true, blocks: [] };
      const b = ev.blocks.find(x => x.type === "course" || x.type === "any" || x.type === "cls");
      const why = !b ? t("sg_whyTerms") : b.type === "cls" ? t("sg_whyCls", { n: b.need }) : t("sg_whyPre", { p: b.type === "any" ? b.codes.join(" " + t("or") + " ") : b.code });
      if (out.length < 14) out.push(t("sg_stuck", { c: code, why }));
    }
    return { before, after, notes: out, left: items.length, own: (notes.free || 0) + (notes.track || 0) + (notes.comp ? 3 : 0) };
  }

  /* ---------- Preview ---------- */
  const catVar = code => `--c:var(--c-${(byCode[code] || {}).cat || "maj"})`;
  function reason(a, tid) {
    const tr = trackOf(S()), x = tr ? tr.short || tr.name : "", parts = [];
    if (G.isExchange(tid)) parts.push(t("sg_rEx", { h: isolate(hostOf(tid)), t: G.termName(tid) }));
    if (a.kind === "core") parts.push(t("sg_rReq"));
    else if (a.kind === "track") parts.push(t("sg_rTrack", { x }));
    else if (a.kind === "trackEl") parts.push(t("sg_rTrackEl", { x }));
    else if (a.kind === "minor") parts.push(t("sg_rMinor", { m: minorName() }));
    else if (a.kind === "choice") { const b = P && P.boxes.find(y => y.id === a.box); parts.push(t("sg_rChoice", { b: isolate(b ? b.name || b.id : G.catLabel((byCode[a.code] || {}).cat)) })); }
    else if (a.kind === "comp") parts.push(t("sg_rComp"));
    else if (a.kind === "ph") parts.push(t("sg_rPh"));
    else if (a.kind === "coreq") parts.push(t("sg_rCoreq", { c: a.with }));
    if (a.unlocks > 0) parts.push(a.unlocks === 1 ? t("sg_unlock1") : t("r_unlock", { n: a.unlocks }));
    return parts.join(" · ");
  }
  const row = (code, why, kept) => { const c = byCode[code]; return `<li class="sg-row${kept ? " kept" : ""}" style="${catVar(code)}"><span class="sg-code"><bdi>${esc(code)}</bdi></span><span class="sg-name">${esc(c ? c.title : code)}</span><span class="sg-cr">${esc(t("cr", { n: credit(code) }))}</span><span class="sg-why">${esc(why)}</span></li>`; };
  function termBlock(st, tid, added) {
    const ours = new Set(added.map(a => a.code)), kept = (st.plan[tid] || []).filter(c => !ours.has(c)), n = sum(st.plan[tid]), lim = R.termLimit(tid).cr;
    const low = !G.isExchange(tid) && S().scholarship > 0 && n > 0 && n < S().scholarship;
    return `<section class="sg-term" aria-label="${esc(G.termName(tid))}">
      <div class="sg-term-head"><h3>${esc(G.termName(tid))}${G.isExchange(tid) ? ` <span class="pill pill-warn">${esc(G.offLabel(tid))}</span>` : ""}</h3><span class="sg-total${low ? " low" : ""}">${esc(t("sg_credits", { n }))} <small>(${esc(t("sg_limit", { m: lim }))})</small></span></div>
      <div class="meter sg-meter" aria-hidden="true"><span class="${low ? "low" : ""}" style="width:${Math.min(100, n / lim * 100)}%"></span></div>
      <ul class="sg-list">${added.map(a => row(a.code, reason(a, tid))).join("")}${kept.map(c => row(c, t("sg_kept"), true)).join("")}</ul></section>`;
  }
  function gradLine(r) {
    const diff = regIdx(r.after) - regIdx(r.before);
    const change = diff === 0 ? t("sg_same") : diff < 0 ? t(diff === -1 ? "sg_earlier" : "sg_earlierN", { n: -diff }) : t(diff === 1 ? "sg_later" : "sg_laterN", { n: diff });
    const why = diff > 0 && r.own ? `<small class="sg-gradwhy">${esc(t("sg_gradOwn", { n: r.own }))}</small>` : "";
    return `<p class="sg-grad${diff < 0 ? " good" : diff > 0 ? " bad" : ""}"><span>${esc(t("sg_grad"))}</span> <b>${diff === 0 ? esc(r.after.label) : esc(t("sg_move", { a: r.before.label, b: r.after.label }))}</b> <span class="sg-change">(${esc(change)})</span>${why}</p>`;
  }
  const notesBlock = r => r.notes.length ? `<div class="sg-notes"><h3>${esc(t("sg_notes"))}</h3><ul>${r.notes.map(n => `<li>${esc(n)}</li>`).join("")}</ul></div>` : "";
  let lastOpener = null;
  function show(title, html, n, st, opener) {
    lastOpener = opener;
    const buttons = n ? [{ label: t("sg_apply"), primary: true, run: () => apply(st, n, opener) }, { label: t("cancel") }] : [{ label: t("close"), primary: true }];
    G.richDialog(title, `<div class="sg-body">${html}</div>`, buttons, "sg-dlg");
  }
  function openNext(opener) {
    const r = planNext(), tid = r.tid;
    const title = tid ? t("sg_nextTitle", { t: G.termName(tid) }) : t("sg_next");
    if (!r.st) { show(title, `<p class="sg-lead">${esc(r.msg)}</p>`, 0, null, opener); return; }
    const added = r.log[tid] || [], n = sum(r.st.plan[tid]);
    let lead = added.length ? t("sg_leadNext", { t: G.termName(tid) }) : !needs(S()).items.length ? t("sg_allDone") : r.had >= 15 ? t("sg_full", { t: G.termName(tid), n: r.had }) : t("sg_nothing", { t: G.termName(tid) });
    const ex = G.isExchange(tid) ? `<p class="sg-ex">${esc(t("sg_leadEx", { t: G.termName(tid), h: isolate(hostOf(tid)) }))}</p>` : "";
    const html = `<p class="sg-lead">${esc(lead)}</p>${ex}${added.length || n ? termBlock(r.st, tid, added) : ""}${added.length ? gradLine(r) : ""}${notesBlock(r)}`;
    show(title, html, added.length, r.st, opener);
  }
  function openAll(opener) {
    const r = planAll(), tids = Object.keys(r.log).sort((a, b) => R.tIndex[a] - R.tIndex[b]);
    const added = tids.flatMap(k => r.log[k]);
    if (!added.length) {
      const msg = !needs(S()).items.length ? t("sg_allDone") : futureRegular().length ? t("sg_nothing", { t: G.termName(nextTerm()) }) : t("sg_noTerm");
      show(t("sg_allTitle"), `<p class="sg-lead">${esc(msg)}</p>${notesBlock(r)}`, 0, null, opener); return;
    }
    const lead = tids.length === 1 ? t("sg_leadAll1") : t("sg_leadAll", { n: tids.length });
    const html = `<p class="sg-lead">${esc(lead)} <b>${esc(t("sg_sum", { n: added.length, c: sum(added.map(a => a.code)) }))}</b></p>${gradLine(r)}
      ${tids.map(k => termBlock(r.st, k, r.log[k])).join("")}${notesBlock(r)}`;
    show(t("sg_allTitle"), html, added.length, r.st, opener);
  }
  function apply(st, n, opener) {
    const s = S();
    G.snap();
    s.plan = st.plan; s.slots = st.slots;
    G.save(); G.render();
    const b = opener && document.querySelector(opener); if (b) b.focus();
    const msg = n === 1 ? t("sg_applied1") : t("sg_applied", { n });
    G.announce(msg); undoToast(msg);
  }
  // A short message with Undo (the planner header also has Undo when the flowchart feature is on)
  let toastTimer;
  function undoToast(msg) {
    let el = document.querySelector(".sg-toast");
    if (!el) { el = document.createElement("div"); el.className = "sg-toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    const other = document.getElementById("toast"); if (other) other.hidden = true; // one message at a time
    el.innerHTML = `<span>${esc(msg)}</span><button type="button" data-sg-undo>${esc(t("undo"))}</button>`;
    el.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 8000);
  }

  /* ---------- "★ Suggested" in the course catalog ---------- */
  // A handful of courses for the next semester, with a short reason; the next semester's exchange host's approved courses first
  function suggestions(limit = 5) {
    const s = S(), tid = nextTerm(), out = [];
    if (!tid) return out;
    const { items } = needs(s);
    const pick = (ti, why) => {
      const used = new Set(out.map(o => o.c.code));
      const byItem = new Set();
      for (const c of candidates(s, ti, items)) {
        if (out.length >= limit) break;
        if (used.has(c.code) || c.group.length > 1) continue;
        const one = c.it.cands.length > 1 ? c.it.cands.join("|") + c.it.kind : null; // one course per choice box
        if (one && byItem.has(one)) continue;
        if (one) byItem.add(one);
        used.add(c.code);
        out.push({ c: byCode[c.code], why: why(c), unlocks: c.unlocks, fill: true });
      }
    };
    const fmt = (c, ex) => reason({ code: c.code, kind: c.it.kind, box: c.it.box, unlocks: c.unlocks }, ex);
    if (G.isExchange(tid)) {
      if (R.exchangePartner(tid, s)) pick(R.tIndex[tid], c => fmt(c, tid));
      const after = futureRegular().find(k => R.tIndex[k] > R.tIndex[tid] && !G.isOff(k));
      if (after && out.length < 3) pick(R.tIndex[after], c => fmt(c, after));
    } else pick(R.tIndex[tid], c => fmt(c, tid));
    return out;
  }
  function suggestHint() {
    const tid = nextTerm();
    if (!tid || !G.isExchange(tid) || !R.exchangePartner(tid, S())) return "";
    return `<p class="hint sg-sughint">${esc(t("sg_sugEx", { t: G.termName(tid), h: isolate(hostOf(tid)) }))} <button class="linkish sg-link" type="button" data-exchange="${esc(tid)}">${esc(t("exApproved"))}</button></p>`;
  }

  /* ---------- Planner header buttons (both views, every width) ---------- */
  const ICON_NEXT = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 10h17M8 3v4M16 3v4M12 12.5v5M9.5 15h5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`;
  const ICON_ALL = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20V4.5M5 5h11l-2.2 3.5L16 12H5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 20h10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`;
  function tools() {
    return `<div class="sg-tools" role="group" aria-label="${esc(t("sg_group"))}">
      <button class="btn btn-quiet btn-sm" type="button" data-sg-next title="${esc(t("sg_nextHint"))}">${ICON_NEXT}<span>${esc(t("sg_next"))}</span></button>
      <button class="btn btn-quiet btn-sm" type="button" data-sg-all title="${esc(t("sg_allHint"))}">${ICON_ALL}<span>${esc(t("sg_all"))}</span></button>
    </div>`;
  }
  document.addEventListener("click", e => {
    if (e.target.closest("[data-sg-next]")) { openNext("[data-sg-next]"); return; }
    if (e.target.closest("[data-sg-all]")) { openAll("[data-sg-all]"); return; }
    if (e.target.closest("[data-sg-undo]")) { const el = document.querySelector(".sg-toast"); if (el) el.hidden = true; G.undo(); const b = lastOpener && document.querySelector(lastOpener); if (b) b.focus(); }
  });

  window.GPSuggest = { tools, suggestions, suggestHint, needs, planNext, planAll, fillTerm, problems, nextTerm, futureRegular, openNext, openAll };
  // app.js drew the page before this file loaded: draw it again with the buttons and the new suggestions
  if (G.S.signedIn) G.render();
})();
