/* GoPlan flowchart view: the official course-sequence chart as a second window onto the same plan.
   Reads and writes the planner's own state through window.GoPlan (app.js) and checks every change
   with the shared rules engine (rules.js). The chart itself comes from programs/<id>.js.
   Arrows are generated from the course prerequisites in data.js and routed automatically. */
(function () {
  const K = 1.6; // chart units -> CSS pixels at 100% zoom

  /* ---------- Interface text (chart content stays as printed, in English) ---------- */
  const STR = {
    en: {
      fc_dragHint: "Drag a course onto a semester, or click it.", fc_zoomIn: "Zoom in", fc_zoomOut: "Zoom out", fc_fit: "Fit", fc_print: "Print / PDF",
      fc_resetSeq: "Reset to official sequence", fc_tracks: "Specializations", fc_track: "Track: {t}", fc_noTrack: "No track chosen",
      st_done: "Completed", st_now: "In progress", st_planned: "Planned ({t})", st_open: "Not taken", st_empty: "Not chosen yet",
      fc_sch: "{n} SCH", fc_termSch: "{t}, {n} SCH",
      add_q_next: "Add {c} to your next semester, {t}?", add_q: "Add {c} to {t}?", move_q: "Move {c} to {t}?",
      add_why: "Suggested for {t} because {r}.", why_course: "{p} must be completed first", why_any: "{p} must be completed first", why_cls: "you need Junior classification ({n} earned SCH) first", why_coreq: "{p} must be taken first or alongside it", why_offered: "it is not offered earlier", why_first: "French can't be taken in the first semester",
      add_btn: "Add to plan", move_btn: "Move here", cancel: "Cancel", close: "Close", choose_other: "Choose another semester", earliest_btn: "Use earliest available semester",
      area: "Area", prereqs: "Prerequisites", coreqs: "Corequisites", none: "None", notes: "Notes", status: "Status", grade: "Grade", grade_none: "Not recorded in GoPlan",
      err_course: "This course requires {p}, which you haven't completed. It can't be taken in {t}.",
      err_course_late: "This course requires {p}, which is planned for {pt}. It can't be taken in {t}.",
      err_any: "This course requires {p}. None of them is completed or planned before {t}.",
      err_cls: "This course requires Junior classification ({n} earned SCH). By {t} you will have {h} SCH.",
      err_coreq: "This course must be taken with or after {p}, which isn't completed or planned by {t}.",
      err_offered: "This course isn't offered in {s}.",
      err_first: "Students may not take French in their first semester of study.",
      err_earliest: "The earliest available semester is {t}.", err_noearliest: "Add the missing prerequisite to your plan first.",
      r_course: "Needs {p} first", r_any: "Needs {p} first", r_cls: "Needs Junior classification", r_coreq: "Needs {p} with it", r_offered: "Not offered", r_first: "Not in first semester",
      miss_title: "{p} isn't in your plan yet.", miss_body: "This course can't be scheduled until {p} is planned.", miss_btn: "Add the prerequisite first",
      chain_title: "Add the prerequisites first?", chain_body: "GoPlan will add these courses in the earliest semesters that work, then {c}:", chain_btn: "Add all to plan", back: "Back",
      chain_stuck: "{c} can't be placed in any remaining semester. Check its prerequisites with your advisor.",
      w_limit: "This brings {t} to {n} SCH, over the {m} SCH limit for that term. The planner will flag it as a warning.",
      w_inter1: "Intersession allows one course only. {t} already has one.",
      w_text: "Prerequisite: {x}. Check with your advisor. This doesn't block the plan.",
      w_breaks: "This would break courses that depend on it:", w_replace: "This replaces {c} in your plan.",
      move_title: "Move to another semester", remove_btn: "Remove from plan", remove_confirm: "Remove anyway",
      remove_q: "Remove {c} from your plan?", change_btn: "Choose a different course",
      added: "{c} added to {t}. {t} now has {n} SCH.", moved: "{c} moved to {t}. {t} now has {n} SCH.", removed: "{c} removed from your plan.", chainAdded: "{n} courses added to your plan.",
      undo: "Undo", pick_title: "Choose a course for {b}", pick_sub: "Courses from the chart that can fill this box.", pick_search: "Search courses",
      pick_none: "No eligible courses.", taken: "taken",
      tr_title: "Computing Specializations (9 SCH)", tr_sub: "Take the 2 required courses and 1 elective from one track.", tr_choose: "Choose this track", tr_yours: "Your track", tr_required: "Required", tr_electives: "Electives (Choose 1)", tr_pre: "Prerequisites", tr_set: "Specialization set to {t}. The three Specialization boxes now show it.", tr_clear: "Clear track", tr_cleared: "Specialization track cleared. Planned courses stay in your plan.",
      tr_pick_first: "Choose a specialization track first.",
      rs_title: "Reset to the official sequence?", rs_body: "Every course you haven't completed or started goes into the semester the official chart shows. Courses from semesters already behind you go into your next semester. Choice boxes you haven't picked a course for stay empty. You can undo this.", rs_btn: "Reset my plan", rs_done: "Plan reset to the official sequence.",
      notes_title: "Notes", spec_title: "BSCSC Specializations Courses", alias_title: "Course codes",
      sum_note: "Summer", drop_here: "Drop on {t}",
      sel_list: "Semesters through graduation", flag_off: ""
    },
    fr: {
      fc_dragHint: "Faites glisser un cours vers un semestre, ou cliquez dessus.", fc_zoomIn: "Zoom avant", fc_zoomOut: "Zoom arrière", fc_fit: "Ajuster", fc_print: "Imprimer / PDF",
      fc_resetSeq: "Revenir à la séquence officielle", fc_tracks: "Spécialisations", fc_track: "Parcours : {t}", fc_noTrack: "Aucun parcours choisi",
      st_done: "Validé", st_now: "En cours", st_planned: "Prévu ({t})", st_open: "Non suivi", st_empty: "Pas encore choisi",
      fc_sch: "{n} crédits", fc_termSch: "{t}, {n} crédits",
      add_q_next: "Ajouter {c} à votre prochain semestre, {t} ?", add_q: "Ajouter {c} à {t} ?", move_q: "Déplacer {c} vers {t} ?",
      add_why: "Proposé pour {t} car {r}.", why_course: "{p} doit être validé avant", why_any: "{p} doit être validé avant", why_cls: "il faut d'abord le statut Junior ({n} crédits validés)", why_coreq: "{p} doit être suivi avant ou en même temps", why_offered: "il n'est pas proposé plus tôt", why_first: "le français n'est pas permis au premier semestre",
      add_btn: "Ajouter au plan", move_btn: "Déplacer ici", cancel: "Annuler", close: "Fermer", choose_other: "Choisir un autre semestre", earliest_btn: "Prendre le premier semestre possible",
      area: "Domaine", prereqs: "Prérequis", coreqs: "Corequis", none: "Aucun", notes: "Notes", status: "Statut", grade: "Note", grade_none: "Non enregistrée dans GoPlan",
      err_course: "Ce cours exige {p}, que vous n'avez pas validé. Il ne peut pas être suivi en {t}.",
      err_course_late: "Ce cours exige {p}, prévu en {pt}. Il ne peut pas être suivi en {t}.",
      err_any: "Ce cours exige {p}. Aucun n'est validé ni prévu avant {t}.",
      err_cls: "Ce cours exige le statut Junior ({n} crédits validés). En {t}, vous en aurez {h}.",
      err_coreq: "Ce cours doit être suivi avec ou après {p}, qui n'est ni validé ni prévu d'ici {t}.",
      err_offered: "Ce cours n'est pas proposé en {s}.",
      err_first: "Le français ne peut pas être suivi au premier semestre d'études.",
      err_earliest: "Le premier semestre possible est {t}.", err_noearliest: "Ajoutez d'abord le prérequis manquant à votre plan.",
      r_course: "Exige {p} avant", r_any: "Exige {p} avant", r_cls: "Exige le statut Junior", r_coreq: "Exige {p} en même temps", r_offered: "Non proposé", r_first: "Pas au premier semestre",
      miss_title: "{p} n'est pas encore dans votre plan.", miss_body: "Ce cours ne peut pas être placé tant que {p} n'est pas prévu.", miss_btn: "Ajouter d'abord le prérequis",
      chain_title: "Ajouter d'abord les prérequis ?", chain_body: "GoPlan ajoutera ces cours aux premiers semestres possibles, puis {c} :", chain_btn: "Tout ajouter au plan", back: "Retour",
      chain_stuck: "{c} ne peut être placé dans aucun semestre restant. Vérifiez ses prérequis avec votre conseiller.",
      w_limit: "{t} passerait à {n} crédits, au-delà de la limite de {m}. Le planificateur le signalera.",
      w_inter1: "L'intersession n'autorise qu'un cours. {t} en a déjà un.",
      w_text: "Prérequis : {x}. Vérifiez avec votre conseiller. Cela ne bloque pas le plan.",
      w_breaks: "Cela invaliderait les cours qui en dépendent :", w_replace: "Ce cours remplace {c} dans votre plan.",
      move_title: "Déplacer vers un autre semestre", remove_btn: "Retirer du plan", remove_confirm: "Retirer quand même",
      remove_q: "Retirer {c} de votre plan ?", change_btn: "Choisir un autre cours",
      added: "{c} ajouté à {t}. {t} compte maintenant {n} crédits.", moved: "{c} déplacé vers {t}. {t} compte maintenant {n} crédits.", removed: "{c} retiré de votre plan.", chainAdded: "{n} cours ajoutés à votre plan.",
      undo: "Annuler", pick_title: "Choisir un cours pour {b}", pick_sub: "Cours de l'organigramme qui peuvent remplir cette case.", pick_search: "Rechercher",
      pick_none: "Aucun cours possible.", taken: "suivi",
      tr_title: "Spécialisations informatiques (9 crédits)", tr_sub: "Suivez les 2 cours obligatoires et 1 option d'un même parcours.", tr_choose: "Choisir ce parcours", tr_yours: "Votre parcours", tr_required: "Obligatoires", tr_electives: "Options (1 au choix)", tr_pre: "Prérequis", tr_set: "Spécialisation : {t}. Les trois cases de spécialisation l'affichent.", tr_clear: "Effacer le parcours", tr_cleared: "Parcours effacé. Les cours prévus restent dans votre plan.",
      tr_pick_first: "Choisissez d'abord un parcours de spécialisation.",
      rs_title: "Revenir à la séquence officielle ?", rs_body: "Chaque cours non validé ni commencé va au semestre indiqué par l'organigramme officiel. Les cours des semestres déjà passés vont à votre prochain semestre. Les cases à choix sans cours restent vides. Vous pourrez annuler.", rs_btn: "Réinitialiser mon plan", rs_done: "Plan aligné sur la séquence officielle.",
      notes_title: "Notes", spec_title: "Cours de spécialisation BSCSC", alias_title: "Codes de cours",
      sum_note: "Été", drop_here: "Déposer sur {t}", sel_list: "Semestres jusqu'au diplôme"
    },
    ar: {
      fc_dragHint: "اسحب مقرراً إلى فصل دراسي، أو انقر عليه.", fc_zoomIn: "تكبير", fc_zoomOut: "تصغير", fc_fit: "ملاءمة", fc_print: "طباعة / PDF",
      fc_resetSeq: "العودة إلى التسلسل الرسمي", fc_tracks: "التخصصات", fc_track: "المسار: {t}", fc_noTrack: "لم يُختر مسار",
      st_done: "مكتمل", st_now: "قيد الدراسة", st_planned: "مخطط ({t})", st_open: "لم يؤخذ", st_empty: "لم يُختر بعد",
      fc_sch: "{n} ساعة", fc_termSch: "{t}، {n} ساعة",
      add_q_next: "إضافة {c} إلى فصلك القادم، {t}؟", add_q: "إضافة {c} إلى {t}؟", move_q: "نقل {c} إلى {t}؟",
      add_why: "مقترح لـ {t} لأن {r}.", why_course: "{p} يجب إكماله أولاً", why_any: "{p} يجب إكماله أولاً", why_cls: "تحتاج أولاً إلى مستوى السنة الثالثة ({n} ساعة مكتسبة)", why_coreq: "{p} يجب أخذه قبله أو معه", why_offered: "لا يُطرح قبل ذلك", why_first: "لا يمكن أخذ الفرنسية في الفصل الأول",
      add_btn: "أضف إلى الخطة", move_btn: "انقل هنا", cancel: "إلغاء", close: "إغلاق", choose_other: "اختر فصلاً آخر", earliest_btn: "استخدم أقرب فصل متاح",
      area: "المجال", prereqs: "المتطلبات السابقة", coreqs: "المتطلبات المتزامنة", none: "لا يوجد", notes: "ملاحظات", status: "الحالة", grade: "الدرجة", grade_none: "غير مسجلة في GoPlan",
      err_course: "يتطلب هذا المقرر {p}، ولم تكمله بعد. لا يمكن أخذه في {t}.",
      err_course_late: "يتطلب هذا المقرر {p}، المخطط له في {pt}. لا يمكن أخذه في {t}.",
      err_any: "يتطلب هذا المقرر {p}. لا شيء منها مكتمل أو مخطط قبل {t}.",
      err_cls: "يتطلب هذا المقرر مستوى السنة الثالثة ({n} ساعة مكتسبة). بحلول {t} سيكون لديك {h} ساعة.",
      err_coreq: "يجب أخذ هذا المقرر مع {p} أو بعده، وهو غير مكتمل أو مخطط بحلول {t}.",
      err_offered: "لا يُطرح هذا المقرر في {s}.",
      err_first: "لا يجوز للطلاب أخذ الفرنسية في فصلهم الدراسي الأول.",
      err_earliest: "أقرب فصل متاح هو {t}.", err_noearliest: "أضف المتطلب الناقص إلى خطتك أولاً.",
      r_course: "يتطلب {p} أولاً", r_any: "يتطلب {p} أولاً", r_cls: "يتطلب السنة الثالثة", r_coreq: "يتطلب {p} معه", r_offered: "غير مطروح", r_first: "ليس في الفصل الأول",
      miss_title: "{p} ليس في خطتك بعد.", miss_body: "لا يمكن جدولة هذا المقرر قبل التخطيط لـ {p}.", miss_btn: "أضف المتطلب السابق أولاً",
      chain_title: "إضافة المتطلبات السابقة أولاً؟", chain_body: "سيضيف GoPlan هذه المقررات في أقرب الفصول الممكنة، ثم {c}:", chain_btn: "أضف الكل إلى الخطة", back: "رجوع",
      chain_stuck: "لا يمكن وضع {c} في أي فصل متبقٍ. راجع متطلباته مع مرشدك.",
      w_limit: "سيصبح مجموع {t} {n} ساعة، وهو أكثر من حد {m} ساعة لذلك الفصل. سيظهر ذلك كتحذير في الخطة.",
      w_inter1: "الفصل البيني يسمح بمقرر واحد فقط. {t} فيه مقرر بالفعل.",
      w_text: "المتطلب: {x}. راجع مرشدك. لا يمنع ذلك الخطة.",
      w_breaks: "سيؤثر هذا على مقررات تعتمد عليه:", w_replace: "يحل هذا محل {c} في خطتك.",
      move_title: "نقل إلى فصل آخر", remove_btn: "إزالة من الخطة", remove_confirm: "أزل على أي حال",
      remove_q: "إزالة {c} من خطتك؟", change_btn: "اختر مقرراً آخر",
      added: "أضيف {c} إلى {t}. أصبح في {t} {n} ساعة.", moved: "نُقل {c} إلى {t}. أصبح في {t} {n} ساعة.", removed: "أزيل {c} من خطتك.", chainAdded: "أضيف {n} مقررات إلى خطتك.",
      undo: "تراجع", pick_title: "اختر مقرراً لـ {b}", pick_sub: "مقررات من المخطط يمكنها ملء هذه الخانة.", pick_search: "ابحث في المقررات",
      pick_none: "لا توجد مقررات مؤهلة.", taken: "مأخوذ",
      tr_title: "تخصصات الحوسبة (9 ساعات)", tr_sub: "خذ المقررين الإجباريين ومقرراً اختيارياً واحداً من مسار واحد.", tr_choose: "اختر هذا المسار", tr_yours: "مسارك", tr_required: "إجباري", tr_electives: "اختياري (اختر 1)", tr_pre: "المتطلبات", tr_set: "التخصص الآن {t}. تظهره خانات التخصص الثلاث.", tr_clear: "مسح المسار", tr_cleared: "مُسح المسار. تبقى المقررات المخططة في خطتك.",
      tr_pick_first: "اختر مسار التخصص أولاً.",
      rs_title: "العودة إلى التسلسل الرسمي؟", rs_body: "كل مقرر لم تكمله أو تبدأه يذهب إلى الفصل الذي يحدده المخطط الرسمي. مقررات الفصول التي مضت تذهب إلى فصلك القادم. تبقى خانات الاختيار التي لم تختر لها مقرراً فارغة. يمكنك التراجع.", rs_btn: "أعد ضبط خطتي", rs_done: "أعيدت الخطة إلى التسلسل الرسمي.",
      notes_title: "ملاحظات", spec_title: "مقررات تخصصات BSCSC", alias_title: "رموز المقررات",
      sum_note: "الصيف", drop_here: "أفلت في {t}", sel_list: "الفصول حتى التخرج"
    }
  };
  for (const lang in STR) Object.assign(window.GP_I18N[lang] = window.GP_I18N[lang] || {}, STR[lang]);

  let G, P, R, D;
  const view0 = { z: null, x: 0, y: 0 };
  let ROUTES = null, EDGES = null;
  const $ = s => document.querySelector(s);
  const t = (k, p) => { const o = P && P.strings && (P.strings[G.S.lang] || P.strings.en); if (o && o[k] != null) return o[k].replace(/\{(\w+)\}/g, (m, x) => p && p[x] != null ? p[x] : m); return G.t(k, p); }, esc = v => G.esc(v);
  const init = () => { if (G) return; G = window.GoPlan; R = G.R; P = R.program; D = G.D; };

  /* ---------- Model helpers ---------- */
  const box = id => P.boxes.find(b => b.id === id);
  const bx = b => P.colX[b.col - 1], bw = b => b.w || P.colW;
  const course = code => G.byCode[code];
  const cname = code => course(code) ? `${code} ${course(code).title}` : code;
  const asg = () => R.assign(G.S);
  // Index CUR + n, not counting May intersessions (so adding them does not shorten the horizon)
  const horizon = n => { let k = 0, i = R.CUR; while (k < n && i < D.terms.length - 1) { i++; const x = D.terms[i]; if (!(x.season === "inter" && x.part === "summer")) k++; } return i; };
  const futureTerms = () => {
    const S = G.S, exchangeTerms = (S.off || []).filter(id => G.isExchange(id) && G.termById[id]);
    const last = Math.max(R.tIndex[D.onTimeTerm] || 0, ...exchangeTerms.map(id => R.tIndex[id]), ...Object.entries(S.plan).filter(([, v]) => v.length).map(([k]) => R.tIndex[k]));
    return D.terms.map((x, i) => i).filter(i => i > R.CUR && i <= Math.max(last, horizon(8))).map(i => D.terms[i].id).filter(id => G.termVisible(id));
  };
  const nextRegular = () => R.futureIdx().find(i => R.isRegular(i));
  const tn = id => G.termName(id);
  const credits = id => R.termCredits(id, G.S);
  const reqN = () => { const tr = G.S.track && (P.specializations || []).find(s => s.id === G.S.track); return tr ? tr.required.length : 2; };
  const hasTracks = () => !!(P.specializations && P.specializations.length);
  const areaLabel = b => { const cy = b.y + b.h / 2; const a = P.areas.find(a => cy >= a.y0 && cy <= a.y1); return a ? a.label : ""; };
  const notesFor = (b, code) => {
    const marks = new Set(b ? b.marks || [] : []);
    const nm = P.noteMarks || { eco: "**", art: "***" };
    if (code === "ECO 1300") marks.add(nm.eco);
    if (["COM 2327", "LIT 3370"].includes(code)) marks.add(nm.art);
    return P.notes.filter(n => marks.has(n.mark));
  };
  // Box status: from the course that fills it
  function boxState(b, A) {
    const code = A.box[b.id];
    if (!code) return { code: null, st: "empty" };
    const st = G.status(code);
    return { code, st: st === "now" ? "now" : st, term: st === "planned" ? G.plannedTerm(code) : st === "done" ? G.S.done[code] : null };
  }

  /* ---------- Edges: generated from prerequisites ---------- */
  function buildEdges() {
    const where = {};
    P.boxes.forEach(b => { if (b.kind === "course") where[b.code] = b.id; else if (b.kind === "choice") b.options.forEach(o => { if (!where[o]) where[o] = b.id; }); });
    const map = new Map();
    P.boxes.filter(b => b.kind !== "slot").forEach(b => {
      const codes = b.kind === "course" ? [b.code] : b.options;
      codes.forEach(code => {
        const c = course(code); if (!c) return;
        const add = (src, type) => {
          const from = where[R.canon(src)]; if (!from || from === b.id || (P.noEdges || []).includes(from + ">" + b.id)) return;
          const key = from + (type === "coreq" ? "~" : ">") + b.id;
          if (!map.has(key)) map.set(key, { key, from, to: b.id, type, users: new Set() });
          map.get(key).users.add(code);
        };
        R.leaves(c.req).forEach(p => add(p, "prereq"));
        (c.coreq || []).forEach(p => add(p, "coreq"));
      });
    });
    const out = [...map.values()].map(e => ({ ...e, conditional: box(e.to).kind === "choice" && e.users.size < box(e.to).options.length, label: P.edgeLabels[e.from + ">" + e.to] || null }));
    (P.extraLinks || []).forEach(l => out.push({ key: l.from + "~" + l.to, from: l.from, to: l.to, type: l.type, possible: l.possible, label: l.label ? [l.label] : null, users: new Set() }));
    out.forEach(e => e.color = (P.styles[box(e.from).style].edge) || "#555");
    return out;
  }

  /* ---------- Orthogonal router (A* on a grid, line jumps where lines cross) ---------- */
  function routeAll(edges) {
    const g = 4, X0 = 36, Y0 = 93, X1 = 990, Y1 = 910;
    const W = Math.ceil((X1 - X0) / g) + 1, H = Math.ceil((Y1 - Y0) / g) + 1, N = W * H;
    const ci = x => Math.round((x - X0) / g), cj = y => Math.round((y - Y0) / g);
    const px = i => X0 + i * g, py = j => Y0 + j * g;
    const blocked = new Uint8Array(N);
    const rect = b => ({ x: bx(b), y: b.y, w: bw(b), h: b.h });
    P.boxes.forEach(b => { const r = rect(b); for (let i = Math.max(0, ci(r.x - 3)); i <= Math.min(W - 1, ci(r.x + r.w + 3)); i++) for (let j = Math.max(0, cj(r.y - 3)); j <= Math.min(H - 1, cj(r.y + r.h + 3)); j++) blocked[j * W + i] = 1; });
    const occ = [new Map(), new Map()]; // 0 horizontal, 1 vertical: cell -> [edge]
    const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1]; // E S W N
    const ports = (b, out) => {
      const r = rect(b), mx = r.x + r.w / 2, my = r.y + r.h / 2, list = [];
      const j = cj(my), i = ci(mx);
      if (out) {
        list.push({ i: ci(r.x + r.w + 8), j, d: 0, pen: 0, pt: [r.x + r.w, py(j)] });
        list.push({ i, j: cj(r.y + r.h + 8), d: 1, pen: 14, pt: [px(i), r.y + r.h] });
        list.push({ i, j: cj(r.y - 8), d: 3, pen: 14, pt: [px(i), r.y] });
      } else {
        list.push({ i: ci(r.x - 8), j, d: 0, pen: 0, pt: [r.x, py(j)] });
        list.push({ i, j: cj(r.y - 8), d: 1, pen: 10, pt: [px(i), r.y] });
        list.push({ i, j: cj(r.y + r.h + 8), d: 3, pen: 10, pt: [px(i), r.y + r.h] });
        list.push({ i: ci(r.x + r.w + 8), j, d: 2, pen: 18, pt: [r.x + r.w, py(j)] });
      }
      return list.filter(p => p.i >= 0 && p.i < W && p.j >= 0 && p.j < H);
    };
    const share = (a, b) => a.from === b.from || (a.to === b.to && a.type === b.type);
    const results = new Map();
    const order = [...edges].sort((a, b) => {
      const A = box(a.from), B = box(a.to), C = box(b.from), E = box(b.to);
      return (Math.abs(bx(A) - bx(B)) + Math.abs(A.y - B.y)) - (Math.abs(bx(C) - bx(E)) + Math.abs(C.y - E.y));
    });
    const gs = new Float32Array(N * 4), came = new Int32Array(N * 4);
    for (const e of order) {
      const S0 = ports(box(e.from), true), G0 = ports(box(e.to), false);
      const goal = new Map(); G0.forEach(p => goal.set(p.j * W + p.i, p));
      gs.fill(Infinity); came.fill(-1);
      const heap = []; // [f, state]
      const push = (f, s) => { heap.push([f, s]); let k = heap.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
      const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top; };
      const hfn = idx => { const i = idx % W, j = (idx / W) | 0; let m = Infinity; G0.forEach(p => m = Math.min(m, Math.abs(p.i - i) + Math.abs(p.j - j))); return m; };
      S0.forEach(p => { const idx = p.j * W + p.i, s = idx * 4 + p.d; if (p.pen < gs[s]) { gs[s] = p.pen; came[s] = -2; push(p.pen + hfn(idx), s); } });
      let found = -1, guard = 0;
      while (heap.length && guard++ < 400000) {
        const [f, s] = pop(); const idx = s >> 2, d = s & 3; const gcur = gs[s];
        if (f - hfn(idx) > gcur + 1e-6) continue;
        if (goal.has(idx) && goal.get(idx).d === d) { found = s; break; }
        const i = idx % W, j = (idx / W) | 0;
        for (let nd = 0; nd < 4; nd++) {
          if (nd === ((d + 2) & 3)) continue;
          const ni = i + DX[nd], nj = j + DY[nd];
          if (ni < 0 || nj < 0 || ni >= W || nj >= H) continue;
          const nidx = nj * W + ni;
          const gp = goal.get(nidx);
          if (blocked[nidx] && !gp) continue;
          let cost = 1 + (nd !== d ? 10 : 0);
          const o = nd & 1, same = occ[o].get(nidx), cross = occ[1 - o].get(nidx);
          if (same) cost += same.some(x => !share(x, e)) ? 80 : 0.2; else if (occ[o].get(nidx + (o ? 1 : W)) || occ[o].get(nidx - (o ? 1 : W))) cost += 2;
          if (cross && cross.some(x => !share(x, e))) cost += 3;
          if (gp) cost += gp.pen + (gp.d !== nd ? 10 : 0);
          const ns = nidx * 4 + nd, ng = gcur + cost;
          if (ng < gs[ns]) { gs[ns] = ng; came[ns] = s; push(ng + hfn(nidx), ns); }
        }
      }
      if (found < 0) { results.set(e.key, null); continue; }
      const cells = []; for (let s = found; s >= 0; s = came[s]) { cells.push(s); if (came[s] === -2) break; }
      cells.reverse();
      const first = cells[0] >> 2, sp = S0.find(p => p.j * W + p.i === first && p.d === (cells[0] & 3)) || S0[0];
      const last = cells[cells.length - 1] >> 2, gp = goal.get(last);
      const pts = [sp.pt, ...cells.map(s => [px((s >> 2) % W), py(((s >> 2) / W) | 0)]), gp.pt];
      for (let k = 1; k < cells.length; k++) {
        const a = cells[k - 1] >> 2, b = cells[k] >> 2, o = Math.abs(a - b) === 1 ? 0 : 1;
        [a, b].forEach(c => { const m = occ[o]; if (!m.has(c)) m.set(c, []); if (!m.get(c).includes(e)) m.get(c).push(e); });
      }
      // compress collinear points
      const poly = [pts[0]];
      for (let k = 1; k < pts.length - 1; k++) {
        const a = poly[poly.length - 1], b = pts[k], c = pts[k + 1];
        if ((a[0] === b[0] && b[0] === c[0]) || (a[1] === b[1] && b[1] === c[1])) continue;
        poly.push(b);
      }
      poly.push(pts[pts.length - 1]);
      // the port point and the first/last grid point share x or y: fix tiny offsets so every segment is straight
      results.set(e.key, { pts: poly, end: gp.d });
    }
    return results;
  }
  function pathD(e, all) {
    const r = ROUTES.get(e.key); if (!r) return "";
    const pts = r.pts, J = 3;
    // vertical segments of other edges, for line jumps on horizontal segments
    const verts = [];
    all.forEach(o => { if (o === e || o.from === e.from) return; const q = ROUTES.get(o.key); if (!q) return; for (let k = 1; k < q.pts.length; k++) { const a = q.pts[k - 1], b = q.pts[k]; if (a[0] === b[0]) verts.push([a[0], Math.min(a[1], b[1]), Math.max(a[1], b[1])]); } });
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1], b = pts[k];
      if (a[1] === b[1] && a[0] !== b[0]) {
        const dir = b[0] > a[0] ? 1 : -1, y = a[1];
        const xs = verts.filter(v => v[1] < y - 1 && v[2] > y + 1 && (v[0] - a[0]) * dir > J + 1 && (b[0] - v[0]) * dir > J + 1).map(v => v[0]).sort((p, q) => (p - q) * dir);
        let last = null;
        xs.forEach(x => { if (last !== null && Math.abs(x - last) < 2 * J + 1) return; d += ` L${x - dir * J} ${y} A${J} ${J} 0 0 ${dir > 0 ? 1 : 0} ${x + dir * J} ${y}`; last = x; });
      }
      d += ` L${b[0]} ${b[1]}`;
    }
    return d;
  }
  // Label placement: try above/below each horizontal segment, at the middle or near either end; keep the spot that
  // crosses the fewest other lines and boxes
  function labelPos(e, fs) {
    const r = ROUTES.get(e.key); if (!r) return null;
    const n = e.label.length, w = Math.max(...e.label.map(l => l.length)) * fs * 0.47, h = n * 8.5;
    const segs = [];
    ROUTES.forEach((q, k) => { if (!q || k === e.key) return; for (let i = 1; i < q.pts.length; i++) segs.push([q.pts[i - 1], q.pts[i]]); });
    const rects = P.boxes.map(b => [bx(b), b.y, bx(b) + bw(b), b.y + b.h]);
    const hits = (x0, y0, x1, y1) => {
      let c = 0;
      segs.forEach(([a, b]) => { const sx0 = Math.min(a[0], b[0]), sx1 = Math.max(a[0], b[0]), sy0 = Math.min(a[1], b[1]), sy1 = Math.max(a[1], b[1]); if (sx1 >= x0 && sx0 <= x1 && sy1 >= y0 && sy0 <= y1) c++; });
      rects.forEach(([a, b, c2, d]) => { if (c2 >= x0 && a <= x1 && d >= y0 && b <= y1) c += 5; });
      return c;
    };
    let best = null;
    for (let k = 1; k < r.pts.length; k++) {
      const a = r.pts[k - 1], b = r.pts[k]; if (a[1] !== b[1]) continue;
      const lo = Math.min(a[0], b[0]), hi = Math.max(a[0], b[0]), len = hi - lo;
      if (len < 30) continue;
      [ (lo + hi) / 2, Math.min(hi - w / 2 - 6, Math.max(lo + w / 2 + 6, hi - w / 2 - 6)), Math.max(lo + w / 2 + 6, Math.min(hi - w / 2 - 6, lo + w / 2 + 6)) ].forEach(cx => {
        [-1, 1].forEach(side => {
          const top = side < 0 ? a[1] - 2 - h : a[1] + 2, x0 = cx - w / 2, x1 = cx + w / 2;
          const score = hits(x0, top, x1, top + h) * 10 + (side > 0 ? 2 : 0) - Math.min(len, 400) / 100;
          if (!best || score < best.score) best = { score, x: cx, top, len };
        });
      });
    }
    return best;
  }

  function possiblePos(e) { const r = ROUTES.get(e.key); if (!r) return null; const a = r.pts[0]; return { x: a[0], top: a[1] + 2, anchor: "middle" }; }

  /* ---------- Chart rendering ---------- */
  function sheetHTML() {
    const A = asg(), S = G.S;
    if (!EDGES) { EDGES = buildEdges(); ROUTES = routeAll(EDGES); }
    const sw = P.sheet.w, sh = P.sheet.h, st = P.styles;
    const headCells = [40, 142, 266, 390, 514, 638, 762, 886, 985];
    const heads = P.semesters.map((s, i) => `<div class="fc-sem" style="left:${headCells[i] * K}px;width:${(headCells[i + 1] - headCells[i]) * K}px">${esc(s[0])}<br>${esc(s[1])}</div>`).join("");
    const bands = P.areas.map(a => `<div class="fc-band sty-${a.style}" style="top:${a.y0 * K}px;height:${(a.y1 - a.y0) * K}px"><span>${esc(a.label)}</span></div>`).join("");
    const boxes = P.boxes.map(b => boxHTML(b, A)).join("");
    const markers = [...new Set(EDGES.map(e => e.color))].map(c => `<marker id="ah-${c.slice(1)}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>
      <marker id="co-${c.slice(1)}" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="9" markerHeight="9" orient="auto"><circle cx="8" cy="6" r="2.6" fill="#fff" stroke="${c}" stroke-width="1.4"/><path d="M3 2.5V9.5M1 2.5V9.5" stroke="${c}" stroke-width="1.2"/></marker>`).join("");
    const paths = EDGES.map(e => {
      const d = pathD(e, EDGES); if (!d) return "";
      const coreq = e.type === "coreq";
      return `<path class="fc-edge" data-from="${e.from}" data-to="${e.to}" d="${d}" stroke="${e.color}" stroke-width="1.1" fill="none" ${coreq ? `stroke-dasharray="2.5 2" marker-end="url(#co-${e.color.slice(1)})"` : `marker-end="url(#ah-${e.color.slice(1)})"`}/>`;
    }).join("");
    const labels = EDGES.filter(e => e.label).map(e => {
      const fs = e.possible ? 5.5 : 7.2, p = e.possible ? possiblePos(e) : labelPos(e, fs); if (!p) return "";
      return `<text class="fc-elabel" data-from="${e.from}" data-to="${e.to}" x="${p.x}" y="${p.top + 7}" font-size="${fs}" text-anchor="${p.anchor || "middle"}">${e.label.map((l, k) => `<tspan x="${p.x}" dy="${k ? 8.5 : 0}">${esc(l)}</tspan>`).join("")}</text>`;
    }).join("");
    const legend = P.legend.map(l => `<div class="fc-leg sty-${l.style}">${esc(l.label)}</div>`).join("");
    const trackNow = S.track && (P.specializations || []).find(s => s.id === S.track);
    const specs = (P.specializations || []).map(s => `<button type="button" class="fc-specitem${S.track === s.id ? " on" : ""}" data-fc-tracks>${esc(s.name)} <b>(${esc(s.short)})</b></button>`).join("");
    const key = (c, dashed) => `<svg viewBox="0 0 60 8" width="${60 * K * .7}" height="${8 * K * .7}" aria-hidden="true"><path d="M1 4H50" stroke="${c}" stroke-width="1.3" ${dashed ? 'stroke-dasharray="3 2"' : ""}/>${dashed ? `<path d="M49 1V7M51 1V7" stroke="${c}"/><circle cx="55" cy="4" r="2.6" fill="#fff" stroke="${c}"/>` : `<path d="M50 1L58 4L50 7z" fill="${c}"/>`}</svg>`;
    return `<div class="fc-sheet" id="fc-sheet" style="width:${sw * K}px;height:${sh * K}px;--k:${K}" dir="ltr">
      <div class="fc-title" style="left:${10 * K}px;top:${10 * K}px;width:${966 * K}px;height:${45 * K}px">${esc(P.title)}</div>
      <div class="fc-tab" style="left:${995 * K}px;top:${14 * K}px;width:${205 * K}px">${esc(P.tabular)} <span aria-hidden="true">⛓</span></div>
      <div class="fc-upd" style="left:${1020 * K}px;top:${44 * K}px;width:${150 * K}px">${esc(P.lastUpdated)}</div>
      <div class="fc-frame" style="left:${8 * K}px;top:${8 * K}px;width:${978 * K}px;height:${900 * K}px"></div>
      <div class="fc-frame2" style="left:${990 * K}px;top:${8 * K}px;width:${212 * K}px;height:${900 * K}px"></div>
      ${heads}${bands}
      <svg class="fc-svg" viewBox="0 0 ${sw} ${sh}" width="${sw * K}" height="${sh * K}" aria-hidden="true"><defs>${markers}</defs><g class="fc-edges">${paths}</g><g>${labels}</g></svg>
      ${boxes}
      <div class="fc-panel fc-areas" style="left:${1036 * K}px;top:${(P.areasTop || 72) * K}px;width:${150 * K}px"><h4>Areas</h4>${legend}</div>
      ${P.panels ? P.panels.map(p => panelHTML(p, S)).join("") : `<div class="fc-panel fc-comp" style="left:${1036 * K}px;top:${364 * K}px;width:${150 * K}px"><h4>${esc(P.computingElective.title.replace(" (3 SCH)", ""))}<br>(3 SCH)</h4>
        <div class="fc-leg sty-comp flat"><b>${esc(P.computingElective.code)}</b><br>${esc(P.computingElective.text)}</div></div>
      <div class="fc-panel fc-specs" style="left:${1036 * K}px;top:${494 * K}px;width:${150 * K}px"><h4>Computing<br>Specializations<br>(9 SCH)</h4>${specs}
        <button type="button" class="fc-p2" data-fc-tracks>Check page 2 for the list of courses</button>
        ${trackNow ? `<div class="fc-yourtrack">${esc(t("fc_track", { t: trackNow.short }))}</div>` : ""}</div>`}
      <div class="fc-panel fc-key" style="left:${1012 * K}px;top:${(P.keyTop || 764) * K}px;width:${178 * K}px"><h4>Arrow Key</h4>
        <div class="fc-keyrow"><div>${key("#4472c4")}${key("#c00000")}${key("#538135")}</div><p><b>Prerequisite:</b> The box from which a line originates indicates the pre-requisite for the destination box</p></div>
        <div class="fc-keyrow"><div>${key("#4472c4", 1)}${key("#538135", 1)}</div><p><b>Corequisite:</b> two courses could be taken together during the same semester</p></div>
        ${P.differentiator ? `<div class="fc-leg sty-core glow fc-diff">Program’s Course<br>Differentiator</div>` : ""}</div>
      <div class="fc-note" style="left:${300 * K}px;top:${914 * K}px;width:${880 * K}px">${esc(P.summerNote)}</div>
    </div>`;
  }
  // Extra side panels from the program file (thematic areas, elective lists, equivalences)
  function panelHTML(p, S) {
    const trackNow = S.track && (P.specializations || []).find(s => s.id === S.track);
    const items = (p.items || []).map(it => it.track ? `<button type="button" class="fc-specitem fc-themeitem${S.track === it.track ? " on" : ""}" data-fc-tracks>${esc(it.label)}</button>`
      : `<div class="fc-leg sty-${it.style || "theme"} flat${it.code ? " fc-codeitem" : ""}">${it.code ? `<b>${esc(it.code)}</b> ` : ""}${esc(it.label)}${it.sub ? `<br><i>${esc(it.sub)}</i>` : ""}</div>`).join("");
    const lines = (p.lines || []).map(l => `<div>${esc(l)}</div>`).join("");
    return `<div class="fc-panel ${p.cls || ""}" style="left:${(p.x || 1036) * K}px;top:${p.top * K}px;width:${(p.w || 150) * K}px">${p.title ? `<h4>${p.title.map(esc).join("<br>")}</h4>` : ""}${items}${lines}
      ${p.tracks && trackNow ? `<div class="fc-yourtrack">${esc(t("fc_track", { t: trackNow.short }))}</div>` : ""}</div>`;
  }
  function boxHTML(b, A) {
    const s = boxState(b, A), sty = P.styles[b.style];
    const x = bx(b), w = bw(b), code = s.code, c = code && course(code);
    let body = b.text.map(esc).join("<br>");
    if (b.kind === "slot" && c) body = `<span class="fc-slotname">${esc(b.text.join(" "))}</span><b>${esc(code)}</b> ${esc(c.title)}`;
    const badge = s.st === "done" ? `<span class="fc-st st-done" aria-hidden="true">✓</span>`
      : s.st === "now" ? `<span class="fc-st st-now" aria-hidden="true">◐</span>`
      : s.st === "planned" ? `<span class="fc-st st-planned" aria-hidden="true">${esc(shortTerm(s.term))}</span>`
      : b.kind === "course" ? `<span class="fc-st st-open" aria-hidden="true">○</span>` : "";
    const chosen = b.kind === "choice" && code ? `<span class="fc-chosen" aria-hidden="true">${esc(code)}</span>` : "";
    const stLabel = statusText(s);
    const label = `${b.kind === "course" ? cname(b.code) : (b.name || b.text.join(" "))}${code && b.kind !== "course" ? ": " + cname(code) : ""}. ${stLabel}`;
    const notes = notesFor(b, code).map(n => `${n.mark} ${n.text}`).join("\n");
    const drag = s.st === "open" || s.st === "planned" || s.st === "empty";
    return `<div class="fc-box sty-${b.style} fs-${s.st}${b.kind !== "course" ? " k-" + b.kind : ""}${b.glow ? " glow" : ""}" data-box="${b.id}" ${drag ? 'data-drag="1"' : ""} role="button" tabindex="0" aria-label="${esc(label)}" title="${esc(label + (notes ? "\n\n" + notes : ""))}"
      style="left:${x * K}px;top:${b.y * K}px;width:${w * K}px;height:${b.h * K}px;font-size:${(b.fs || 8) * K}px;--fill:${sty.fill};--stroke:${sty.stroke}${sty.glow ? ";--glow:" + sty.glow : ""}"><div class="fc-txt">${body}</div>${chosen}${badge}</div>`;
  }
  function shortTerm(id) { const x = G.termById[id]; if (!x) return ""; const y = G.acYear(id).split("/"); return `${x.season === "inter" ? t(x.part === "summer" ? "interSummer" : "interWinter") : t(x.season)} ${y[0].slice(2)}/${y[1].slice(2)}`; }
  function statusText(s) {
    return s.st === "done" ? t("st_done") : s.st === "now" ? t("st_now") : s.st === "planned" ? t("st_planned", { t: tn(s.term) }) : s.st === "empty" ? t("st_empty") : t("st_open");
  }

  /* ---------- Page ---------- */
  function view(tools, io) {
    init();
    const S = G.S, terms = futureTerms();
    const chips = terms.map(id => {
      const x = G.termById[id], cr = credits(id), lim = R.termLimit(id), over = cr > lim.cr || (lim.courses && (S.plan[id] || []).length > lim.courses);
      if (G.isExchange(id)) return `<div class="fc-chip ${x.season} is-exchange${over ? " warn" : ""}" role="listitem"><b>${esc(tn(id))}</b><span class="fc-ex-label">${esc(G.offLabel(id))}</span><span>${esc(t("fc_sch", { n: cr }))}</span></div>`;
      if (G.isOff(id)) return `<div class="fc-chip ${x.season} is-off" role="listitem"><b>${esc(tn(id))}</b><span>${esc(G.offLabel(id))}</span></div>`;
      return `<div class="fc-chip ${x.season}${over ? " warn" : ""}" data-term="${id}" role="listitem" aria-label="${esc(t("fc_termSch", { t: tn(id), n: cr }))}"><b>${esc(tn(id))}</b><span>${esc(t("fc_sch", { n: cr }))}</span></div>`;
    }).join("");
    const trackNow = S.track && (P.specializations || []).find(s => s.id === S.track);
    return `<div class="wrap fc-wrap">
      <div class="page-head"><div><h1>${esc(t("navPlan"))}</h1>${tools}</div>${io || ""}</div>
      <div class="fc-bar card">
        <div class="fc-bar-top"><p class="hint">${esc(t("fc_dragHint"))}</p>
          <div class="fc-tools">
            ${hasTracks() ? `<button class="btn btn-quiet btn-sm" type="button" data-fc-tracks>${esc(trackNow ? t("fc_track", { t: trackNow.short }) : t("fc_tracks"))}</button>` : ""}
            <button class="btn btn-quiet btn-sm" type="button" data-fc-reset>${esc(t("fc_resetSeq"))}</button>
            <button class="btn btn-quiet btn-sm" type="button" data-fc-print>${esc(t("fc_print"))}</button>
            <span class="fc-zoom" role="group" aria-label="Zoom"><button type="button" data-fc-zoom="-1" aria-label="${esc(t("fc_zoomOut"))}">−</button><button type="button" data-fc-zoom="0">${esc(t("fc_fit"))}</button><button type="button" data-fc-zoom="1" aria-label="${esc(t("fc_zoomIn"))}">+</button></span>
          </div></div>
        <div class="fc-terms" role="list" aria-label="${esc(t("sel_list"))}">${chips}</div>
      </div>
      <div class="fc-vp" id="fc-vp"><div class="fc-stage" id="fc-stage">${sheetHTML()}</div></div>
      ${pagesHTML()}
    </div>`;
  }
  function pagesHTML() {
    const S = G.S;
    const cards = (P.specializations || []).map(s => trackCard(s, S.track === s.id, false)).join("");
    const notes = P.notes.map(n => `<li><span class="fc-mk">${esc(n.mark)}</span><div>${esc(n.text)}${n.list ? `<ul>${n.list.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}</div></li>`).join("");
    const al = P.aliasNotes || [];
    return `${hasTracks() ? `<section class="card fc-page" dir="ltr"><h2 class="fc-pill">${esc(P.trackPage || P.id + " Specializations Courses")}</h2><div class="fc-tracks">${cards}</div>
      ${al.length ? `<div class="fc-aliases"><h3>Notes</h3><ul>${al.map(n => `<li>${esc(n)}</li>`).join("")}</ul></div>` : ""}</section>` : ""}
      <section class="card fc-page" dir="ltr"><h2>Notes</h2><ul class="fc-notes">${notes}</ul></section>`;
  }
  function trackCard(s, on, buttons) {
    const row = (e, cls) => { const c = course(e.code), st = G.status(e.code); return `<tr><td class="${cls}"><b>${esc(e.code)}</b> ${esc(c ? c.title : "")}${st !== "open" ? ` <span class="fc-tst st-${st}">${esc(st === "done" ? t("st_done") : st === "now" ? t("st_now") : shortTerm(G.plannedTerm(e.code)))}</span>` : ""}</td><td class="fc-arrow" aria-hidden="true">◀</td><td class="fc-pre">${esc(e.pre)}</td></tr>`; };
    const suf = P.trackSuffix || ["Specialization", "(9 SCH)"];
    return `<div class="fc-track${on ? " on" : ""}"><h3>${esc(s.name)}${s.short !== s.name ? ` (${esc(s.short)})` : ""}${suf.length ? "<br>" + suf.map(esc).join("<br>") : ""}</h3>
      <table><thead><tr><th class="req">Required</th><th></th><th>Prerequisites</th></tr></thead><tbody>${s.required.map(e => row(e, "req")).join("")}
      ${s.electives.length ? `<tr><th class="req" colspan="1">${esc(s.electivesLabel || "Electives (Choose 1)")}</th><th></th><th></th></tr>${s.electives.map(e => row(e, "ele")).join("")}` : ""}</tbody></table>${s.note ? `<p class="fc-trnote">${esc(s.note)}</p>` : ""}
      ${buttons ? `<p class="fc-trbtn">${on ? `<span class="pill pill-ok">${esc(t("tr_yours"))}</span> <button class="btn btn-quiet btn-sm" type="button" data-fc-cleartrack>${esc(t("tr_clear"))}</button>` : `<button class="btn btn-primary btn-sm" type="button" data-fc-settrack="${s.id}">${esc(t("tr_choose"))}</button>`}</p>` : ""}</div>`;
  }

  /* ---------- After render: zoom/pan + events ---------- */
  function applyView() {
    const st = $("#fc-stage"); if (!st) return;
    st.style.transform = `translate(${view0.x}px,${view0.y}px) scale(${view0.z})`;
  }
  function fit() {
    const vp = $("#fc-vp"); if (!vp) return;
    const z = Math.min(1.2, (vp.clientWidth - 8) / (P.sheet.w * K));
    view0.z = Math.max(0.3, z); view0.x = Math.max(0, (vp.clientWidth - P.sheet.w * K * view0.z) / 2); view0.y = 0; applyView();
  }
  function zoomAt(f, cx, cy) {
    const vp = $("#fc-vp"); if (!vp) return;
    const r = vp.getBoundingClientRect(); if (cx == null) { cx = r.width / 2; cy = r.height / 2; }
    const nz = Math.min(3, Math.max(0.25, view0.z * f));
    view0.x = cx - (cx - view0.x) * nz / view0.z; view0.y = cy - (cy - view0.y) * nz / view0.z; view0.z = nz; applyView();
  }
  function after() {
    init();
    if (view0.z === null) fit(); else applyView();
    if (activeBox) highlight(activeBox);
  }

  /* ---------- Highlight: requires / unlocks ---------- */
  let activeBox = null;
  function logicalEdges() {
    const A = asg(), list = EDGES.map(e => [e.from, e.to]);
    P.boxes.filter(b => b.kind === "slot").forEach(b => {
      const code = A.box[b.id]; if (!code || !course(code)) return;
      R.leaves(course(code).req).forEach(p => { const from = A.boxOf[p] || P.boxes.find(x => x.code === p)?.id; if (from && from !== b.id) list.push([from, b.id]); });
    });
    return list;
  }
  function highlight(id) {
    const sheet = $("#fc-sheet"); if (!sheet) return;
    clearHighlight();
    const L = logicalEdges(), up = new Set(), down = new Set();
    const walk = (cur, set, dir) => L.forEach(([a, b]) => { const [x, y] = dir ? [a, b] : [b, a]; if (x === cur && !set.has(y)) { set.add(y); walk(y, set, dir); } });
    walk(id, up, false); walk(id, down, true);
    sheet.classList.add("fc-hl");
    sheet.querySelectorAll(".fc-box").forEach(el => { const b = el.dataset.box; el.classList.toggle("hl-self", b === id); el.classList.toggle("hl-up", up.has(b)); el.classList.toggle("hl-down", down.has(b)); });
    sheet.querySelectorAll(".fc-edge,.fc-elabel").forEach(el => {
      const f = el.dataset.from, to = el.dataset.to;
      const on = ((up.has(f) || f === id) && (up.has(to) || to === id) && (up.has(f))) || ((down.has(to)) && (down.has(f) || f === id));
      el.classList.toggle("hl", !!on);
    });
  }
  function clearHighlight() {
    const sheet = $("#fc-sheet"); if (!sheet) return;
    sheet.classList.remove("fc-hl");
    sheet.querySelectorAll(".hl-self,.hl-up,.hl-down,.hl").forEach(el => el.classList.remove("hl-self", "hl-up", "hl-down", "hl"));
  }

  /* ---------- Modal ---------- */
  let modalOpener = null;
  function openModal(html, opts = {}) {
    closeModal(true);
    const root = document.createElement("div");
    root.className = "fc-modal-root" + (opts.side ? " side" : "");
    root.innerHTML = `<div class="fc-backdrop" data-fc-close></div><div class="fc-modal${opts.wide ? " wide" : ""}" role="dialog" aria-modal="true" aria-labelledby="fc-mtitle" tabindex="-1">${html}</div>`;
    document.body.appendChild(root);
    modalOpener = opts.opener || modalOpener || document.activeElement;
    const m = root.querySelector(".fc-modal");
    const f = m.querySelector("[data-autofocus]") || m.querySelector("button:not([disabled]),[href],input,select,[tabindex]:not([tabindex='-1'])");
    (f || m).focus();
    return m;
  }
  function closeModal(keepOpener) {
    const r = document.querySelector(".fc-modal-root"); if (r) r.remove();
    if (!keepOpener) { const o = modalOpener; modalOpener = null; activeBox = null; clearHighlight(); if (o && document.body.contains(o)) o.focus(); else if (o && o.dataset && o.dataset.box) { const n = document.querySelector(`[data-box="${o.dataset.box}"]`); if (n) n.focus(); } }
  }
  document.addEventListener("keydown", e => {
    const root = document.querySelector(".fc-modal-root");
    if (root) {
      if (e.key === "Escape") { e.preventDefault(); const sub = window.matchMedia("(max-width: 640px)").matches && root.querySelector(".fc-sel.open"); if (sub) { if (popup) popup.showList = false; sub.classList.remove("open"); sub.querySelector("[aria-expanded]")?.setAttribute("aria-expanded", "false"); return; } closeModal(); return; }
      if (e.key === "Tab") { // focus trap
        const m = root.querySelector(".fc-modal"), f = [...m.querySelectorAll("button:not([disabled]),[href],input:not([disabled]),select,[tabindex]:not([tabindex='-1'])")].filter(x => x.offsetParent !== null);
        if (!f.length) return; const a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
      return;
    }
    const b = e.target.closest && e.target.closest(".fc-box");
    if (b && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); clickBox(b.dataset.box, b); }
  });

  /* ---------- Toast with Undo ---------- */
  let toastTimer;
  function toast(msg, undo = true) {
    let el = document.querySelector(".fc-toast");
    if (!el) { el = document.createElement("div"); el.className = "fc-toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.innerHTML = `<span>${esc(msg)}</span>${undo ? `<button type="button" data-fc-undo>${esc(t("undo"))}</button>` : ""}`;
    el.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => el.hidden = true, 7000);
    G.announce(msg);
  }

  /* ---------- Clicks on boxes ---------- */
  function clickBox(id, opener) {
    init();
    const b = box(id), A = asg(), s = boxState(b, A);
    activeBox = id; highlight(id); pendingTerm = null;
    modalOpener = opener || document.querySelector(`[data-box="${id}"]`);
    if (b.slot === "spec" && !G.S.track) { openTracks(t("tr_pick_first")); return; }
    if (s.code && s.st !== "open") { openDetail(s.code, b); return; }
    if (b.kind === "course") { openAdd(b.code, { box: id }); return; }
    if (b.slot === "spec" && b.n < reqN() && s.code) { openAdd(s.code, { box: id }); return; }
    openPicker(id);
  }

  /* Detail panel (completed / in progress = read only; planned = move or remove) */
  function detailHead(code, b) {
    const c = course(code), pre = R.summary(code), co = R.coreqSummary(code);
    const notes = notesFor(b, code);
    return `<div class="fc-mhead"><div><p class="fc-kicker">${esc(b ? areaLabel(b) : "")}</p><h2 id="fc-mtitle">${esc(code)} ${esc(c.title)}</h2><p class="fc-meta">${esc(t("fc_sch", { n: c.cr }))}</p></div><button class="fc-x" type="button" data-fc-close aria-label="${esc(t("close"))}">×</button></div>
      <dl class="fc-dl"><dt>${esc(t("prereqs"))}</dt><dd>${esc(pre || t("none"))}</dd>${co ? `<dt>${esc(t("coreqs"))}</dt><dd>${esc(co)}</dd>` : ""}
      ${notes.length ? `<dt>${esc(t("notes"))}</dt><dd>${notes.map(n => `<p class="fc-fn"><b>${esc(n.mark)}</b> ${esc(n.text)}${n.list ? " " + esc(n.list.join("; ")) : ""}</p>`).join("")}</dd>` : ""}</dl>`;
  }
  function openDetail(code, b) {
    const st = G.status(code), S = G.S;
    const term = st === "planned" ? G.plannedTerm(code) : st === "done" ? S.done[code] : null;
    const stTxt = st === "done" ? t("st_done") + (G.termById[term] ? ` · ${tn(term)}` : "") : st === "now" ? t("st_now") : t("st_planned", { t: tn(term) });
    const planned = st === "planned";
    const m = openModal(`${detailHead(code, b)}
      <dl class="fc-dl"><dt>${esc(t("status"))}</dt><dd><span class="fc-tst st-${st}">${esc(stTxt)}</span></dd>${!planned ? `<dt>${esc(t("grade"))}</dt><dd>${esc(t("grade_none"))}</dd>` : ""}</dl>
      <div class="fc-err" id="fc-rmwarn" hidden></div>
      <div class="fc-actions">${planned ? `<button class="btn btn-primary" type="button" data-fc-move="${esc(code)}" data-autofocus>${esc(t("move_title"))}</button><button class="btn btn-quiet" type="button" data-fc-remove="${esc(code)}">${esc(t("remove_btn"))}</button>${b && b.kind !== "course" && !(b.slot === "spec" && b.n < reqN()) ? `<button class="btn btn-quiet" type="button" data-fc-change="${b.id}">${esc(t("change_btn"))}</button>` : ""}` : ""}<button class="btn btn-quiet" type="button" data-fc-close>${esc(t("close"))}</button></div>`, { side: true });
    m.dataset.box = b ? b.id : "";
  }

  /* Picker for choice and slot boxes */
  function candidates(b) {
    const S = G.S, A = asg(), core = new Set(P.boxes.filter(x => x.kind === "course").map(x => x.code));
    if (b.kind === "choice") return b.options;
    if (b.slot === "minor") return D.courses.filter(c => c.cat === "min").map(c => c.code);
    if (b.slot === "spec") { const tr = (P.specializations || []).find(s => s.id === S.track); return tr ? (b.n < tr.required.length ? [tr.required[b.n].code] : tr.electives.map(e => e.code)) : []; }
    const trackCodes = new Set(P.boxes.filter(x => x.slot === "spec").map(x => A.box[x.id]).filter(Boolean));
    if (b.slot === "comp" && P.computingElective) return D.courses.map(c => c.code).filter(x => P.computingElective.match.test(x) && !core.has(x) && !trackCodes.has(x));
    // free elective: any course in the catalog that is not a required chart course
    return D.courses.map(c => c.code).filter(x => !core.has(x) && !trackCodes.has(x));
  }
  function openPicker(id, q = "") {
    const b = box(id), list = candidates(b), A = asg();
    const items = list.map(code => {
      const c = course(code); if (!c) return "";
      const st = G.status(code), usedElsewhere = A.boxOf[code] && A.boxOf[code] !== id;
      const dis = st === "done" || st === "now" || usedElsewhere;
      const pre = R.summary(code);
      return `<li><button type="button" class="fc-pick" data-fc-pick="${esc(code)}" data-for="${id}" ${dis ? "disabled" : ""}><b>${esc(code)}</b> ${esc(c.title)} <span class="fc-meta">${esc(t("fc_sch", { n: c.cr }))}${pre ? " · " + esc(t("prereqs")) + ": " + esc(pre) : ""}</span>${st !== "open" ? `<span class="fc-tst st-${st}">${esc(st === "done" ? t("st_done") : st === "now" ? t("st_now") : shortTerm(G.plannedTerm(code)))}</span>` : usedElsewhere ? `<span class="fc-tst">${esc(t("taken"))}</span>` : ""}</button></li>`;
    }).join("");
    const notes = notesFor(b, null);
    openModal(`<div class="fc-mhead"><div><p class="fc-kicker">${esc(areaLabel(b))}</p><h2 id="fc-mtitle">${esc(t("pick_title", { b: b.name || b.text.join(" ") }))}</h2><p class="fc-meta">${esc(t("pick_sub"))}</p></div><button class="fc-x" type="button" data-fc-close aria-label="${esc(t("close"))}">×</button></div>
      ${notes.map(n => `<p class="fc-fn"><b>${esc(n.mark)}</b> ${esc(n.text)}${n.list ? " " + esc(n.list.join("; ")) : ""}</p>`).join("")}
      ${list.length > 12 ? `<input class="field full fc-search" type="search" placeholder="${esc(t("pick_search"))}" aria-label="${esc(t("pick_search"))}" data-fc-filter>` : ""}
      <ul class="fc-picks">${items || `<li class="hint">${esc(t("pick_none"))}</li>`}</ul>
      <div class="fc-actions"><button class="btn btn-quiet" type="button" data-fc-close>${esc(t("cancel"))}</button></div>`);
  }

  /* Specialization tracks (page 2) */
  function openTracks(msg) {
    const S = G.S;
    openModal(`<div class="fc-mhead"><div><h2 id="fc-mtitle">${esc(t("tr_title"))}</h2><p class="fc-meta">${esc(msg || t("tr_sub"))}</p></div><button class="fc-x" type="button" data-fc-close aria-label="${esc(t("close"))}">×</button></div>
      <div class="fc-tracks in-modal" dir="ltr">${(P.specializations || []).map(s => trackCard(s, S.track === s.id, true)).join("")}</div>
      ${(P.aliasNotes || []).length ? `<div class="fc-aliases"><ul>${P.aliasNotes.map(n => `<li>${esc(n)}</li>`).join("")}</ul></div>` : ""}`, { wide: true });
  }

  /* ---------- The Add to plan pop-up ---------- */
  let popup = null; // { code, box, mode, sel, showList, chain }
  function placement(code, tid, base, replace) {
    const exchange = G.isExchange(tid);
    if (exchange && replace && replace !== code) base = R.without(replace, base);
    const ev = R.evaluate(code, R.tIndex[tid], base);
    if (ev.ok && exchange) {
      const max = R.termLimit(tid).cr;
      if (R.termCredits(tid, base) + course(code).cr > max) {
        return { ...ev, ok: false, blocks: [{ type: "exchangeLimit", max }] };
      }
    }
    return ev;
  }
  const earliestPlacement = (code, base, replace) => R.futureIdx().find(i => R.isRegular(i) && placement(code, D.terms[i].id, base, replace).ok);
  function reasonShort(bl, tid) {
    const b = bl[0]; if (!b) return "";
    if (b.type === "exchangeLimit") return t("exFull");
    if (b.type === "off" && G.isExchange(tid)) return t("exNotApproved", { t: tn(tid) });
    return b.type === "course" ? t("r_course", { p: b.code }) : b.type === "any" ? t("r_any", { p: b.codes.join(" / ") }) : b.type === "cls" ? t("r_cls") : b.type === "coreq" ? t("r_coreq", { p: b.code }) : b.type === "offered" ? t("r_offered") : b.type === "off" ? (tid ? G.offLabel(tid) : t("offLabel")) : t("r_first");
  }
  function errorText(bl, tid) {
    return bl.map(b => {
      if (b.type === "course") return b.term && !G.S.done[b.code] && !G.S.inprog.includes(b.code) ? t("err_course_late", { p: b.code, pt: tn(b.term), t: tn(tid) }) : t("err_course", { p: b.code, t: tn(tid) });
      if (b.type === "any") return t("err_any", { p: b.codes.join(" " + t("or") + " "), t: tn(tid) });
      if (b.type === "cls") return t("err_cls", { n: b.need, h: b.have, t: tn(tid) });
      if (b.type === "coreq") return t("err_coreq", { p: b.code, t: tn(tid) });
      if (b.type === "offered") return t("err_offered", { s: t(G.termById[tid].season) });
      if (b.type === "first") return t("err_first");
      if (b.type === "exchangeLimit") return t("exLimit", { max: b.max });
      if (b.type === "off" && G.isExchange(tid)) return t("exNotApproved", { t: tn(tid) });
      if (b.type === "off") return t("err_off", { t: tn(tid), k: G.offLabel(tid) });
      return "";
    }).join(" ");
  }
  function whyText(bl) {
    const b = bl[0]; if (!b) return "";
    if (b.type === "exchangeLimit") return t("exFull");
    return b.type === "course" ? t("why_course", { p: b.code }) : b.type === "any" ? t("why_any", { p: b.codes.join(" " + t("or") + " ") }) : b.type === "cls" ? t("why_cls", { n: b.need }) : b.type === "coreq" ? t("why_coreq", { p: b.code }) : b.type === "offered" ? t("why_offered") : b.type === "off" ? t("why_off") : t("why_first");
  }
  function openAdd(code, o = {}) {
    init();
    const S = G.S, base = R.without(code, S);
    const nxt = nextRegular(), e = earliestPlacement(code, base, o.replace);
    let sel = o.tid || D.terms[e ?? nxt].id;
    popup = { code, box: o.box || null, mode: o.mode || (G.plannedTerm(code) ? "move" : "add"), sel, showList: !!o.showList, chain: null, replace: o.replace || null };
    renderPopup();
  }
  function renderPopup() {
    const p = popup, S = G.S, code = p.code, c = course(code), b = p.box ? box(p.box) : P.boxes.find(x => x.code === code);
    const base = R.without(code, S);
    const nxtIdx = nextRegular(), nxt = D.terms[nxtIdx].id;
    const eIdx = earliestPlacement(code, base, p.replace), earliestId = eIdx === undefined ? null : D.terms[eIdx].id;
    const ev = placement(code, p.sel, base, p.replace), evNext = placement(code, nxt, base, p.replace);
    const missing = eIdx === undefined ? (R.evaluate(code, D.terms.length - 1, base).blocks.filter(x => (x.type === "course" || x.type === "any" || x.type === "coreq") && !x.inPlan)) : [];
    const name = `${code} ${c.title}`;
    if (p.chain) return renderChain();
    const q = p.mode === "move" ? t("move_q", { c: name, t: tn(p.sel) }) : p.sel === nxt ? t("add_q_next", { c: name, t: tn(p.sel) }) : t("add_q", { c: name, t: tn(p.sel) });
    const why = !evNext.ok && earliestId === p.sel ? t("add_why", { t: tn(p.sel), r: whyText(evNext.blocks) }) : "";
    // warnings
    const warns = [];
    if (ev.ok) {
      const after = R.withCourse(code, p.sel, S), cr = R.termCredits(p.sel, after), lim = R.termLimit(p.sel);
      if (lim.courses && (after.plan[p.sel] || []).length > lim.courses) warns.push(t("w_inter1", { t: tn(p.sel) }));
      else if (!G.isExchange(p.sel) && cr > lim.cr) warns.push(t("w_limit", { t: tn(p.sel), n: cr, m: lim.cr }));
      ev.warns.forEach(w => warns.push(t("w_text", { x: w.text })));
      const broken = R.brokenBy(code, p.sel, S);
      if (broken.length) warns.push(`${t("w_breaks")} ${broken.map(x => `${x.code} (${tn(x.tid)})`).join(", ")}`);
      if (p.replace && p.replace !== code) warns.push(t("w_replace", { c: p.replace }));
    }
    const terms = futureTerms();
    const opts = terms.map(id => {
      const evx = placement(code, id, base, p.replace), cr = R.termCredits(id, base);
      return `<li role="option" tabindex="-1" class="fc-opt${evx.ok ? "" : " blocked"}${id === p.sel ? " on" : ""}" aria-selected="${id === p.sel}" data-fc-term="${id}">
        <span class="n">${esc(tn(id))}</span><span class="c">${esc(t("fc_sch", { n: cr }))}</span>${evx.ok ? "" : `<span class="r">${esc(reasonShort(evx.blocks, id))}</span>`}</li>`;
    }).join("");
    const nb = notesFor(b, code);
    const html = `<div class="fc-mhead"><div><p class="fc-kicker">${esc(b ? areaLabel(b) : t(c.cat))}</p><h2 id="fc-mtitle">${esc(code)} ${esc(c.title)}</h2>
        <p class="fc-meta">${esc(t("fc_sch", { n: c.cr }))} · ${esc(t("prereqs"))}: ${esc(R.summary(code) || t("none"))}${R.coreqSummary(code) ? ` · ${esc(t("coreqs"))}: ${esc(R.coreqSummary(code))}` : ""}</p></div>
        <button class="fc-x" type="button" data-fc-close aria-label="${esc(t("close"))}">×</button></div>
      ${nb.length ? `<details class="fc-fns"><summary>${esc(t("notes"))} (${nb.map(n => esc(n.mark)).join(" ")})</summary>${nb.map(n => `<p class="fc-fn"><b>${esc(n.mark)}</b> ${esc(n.text)}${n.list ? " " + esc(n.list.join("; ")) : ""}</p>`).join("")}</details>` : ""}
      ${missing.length ? `<div class="fc-miss"><b>${esc(t("miss_title", { p: missing.map(m => m.code || m.codes.join(" " + t("or") + " ")).join(", ") }))}</b><p>${esc(t("miss_body", { p: missing.map(m => m.code || m.codes.join(" " + t("or") + " ")).join(", ") }))}</p>
        <button class="btn btn-primary btn-sm" type="button" data-fc-chain>${esc(t("miss_btn"))}</button></div>` : ""}
      <p class="fc-q" id="fc-q">${esc(q)}</p>
      ${why ? `<p class="fc-why">${esc(why)}</p>` : ""}
      ${!ev.ok ? `<div class="fc-err" role="alert">${esc(errorText(ev.blocks, p.sel))} ${esc(earliestId ? t("err_earliest", { t: tn(earliestId) }) : t("err_noearliest"))}
        ${earliestId && earliestId !== p.sel ? `<button class="btn btn-quiet btn-sm" type="button" data-fc-earliest="${earliestId}">${esc(t("earliest_btn"))}</button>` : ""}</div>` : ""}
      ${warns.map(w => `<div class="fc-warn">${esc(w)}</div>`).join("")}
      <div class="fc-sel${p.showList ? " open" : ""}"><button class="fc-selbtn" type="button" data-fc-togglelist aria-expanded="${p.showList}" aria-controls="fc-optlist"><span>${esc(t("choose_other"))}</span><b>${esc(t("fc_termSch", { t: tn(p.sel), n: R.termCredits(p.sel, base) }))}</b></button>
        <div class="fc-optwrap"><div class="fc-opthead"><b>${esc(t("sel_list"))}</b><button class="fc-x" type="button" data-fc-togglelist aria-label="${esc(t("close"))}">×</button></div>
        <ul class="fc-opts" id="fc-optlist" role="listbox" aria-label="${esc(t("choose_other"))}" aria-activedescendant="">${opts}</ul></div></div>
      <div class="fc-actions"><button class="btn btn-primary" type="button" data-fc-confirm ${ev.ok ? "" : "disabled"} ${ev.ok ? "data-autofocus" : ""}>${esc(p.mode === "move" ? t("move_btn") : t("add_btn"))}</button><button class="btn btn-quiet" type="button" data-fc-close>${esc(t("cancel"))}</button></div>`;
    const existing = document.querySelector(".fc-modal-root .fc-modal.fc-add");
    if (existing) { existing.innerHTML = html; const f = existing.querySelector("[data-autofocus]") || existing.querySelector(".fc-opt.on") || existing.querySelector("[data-fc-earliest]") || existing.querySelector(".fc-selbtn"); if (popup._focus) { const x = existing.querySelector(popup._focus); if (x) x.focus(); popup._focus = null; } }
    else { const m = openModal(html); m.classList.add("fc-add"); }
  }
  function renderChain() {
    const p = popup, ch = p.chain, c = course(p.code);
    const steps = ch.steps.map(s => `<li><b>${esc(s.code)}</b> ${esc(course(s.code).title)} <span class="fc-tst st-planned">${esc(tn(s.tid))}</span></li>`).join("");
    const m = document.querySelector(".fc-modal-root .fc-modal.fc-add");
    m.innerHTML = `<div class="fc-mhead"><div><h2 id="fc-mtitle">${esc(t("chain_title"))}</h2></div><button class="fc-x" type="button" data-fc-close aria-label="${esc(t("close"))}">×</button></div>
      ${ch.target ? `<p>${esc(t("chain_body", { c: p.code }))}</p><ol class="fc-chain">${steps}<li><b>${esc(p.code)}</b> ${esc(c.title)} <span class="fc-tst st-planned">${esc(tn(ch.target))}</span></li></ol>`
        : `<div class="fc-err">${esc(t("chain_stuck", { c: ch.stuck || p.code }))}</div>`}
      <div class="fc-actions">${ch.target ? `<button class="btn btn-primary" type="button" data-fc-chainok data-autofocus>${esc(t("chain_btn"))}</button>` : ""}<button class="btn btn-quiet" type="button" data-fc-chainback>${esc(t("back"))}</button></div>`;
    (m.querySelector("[data-autofocus]") || m.querySelector("button")).focus();
  }
  function commitAdd() {
    const p = popup, S = G.S, code = p.code, wasPlanned = !!G.plannedTerm(code);
    if (G.isExchange(p.sel) && !placement(code, p.sel, R.without(code, S), p.replace).ok) { renderPopup(); return; }
    G.snap();
    if (p.replace && p.replace !== code) G.removeFromPlan(p.replace);
    G.removeFromPlan(code);
    (S.plan[p.sel] = S.plan[p.sel] || []).push(code);
    if (p.box && box(p.box).kind !== "course") S.slots[p.box] = code;
    G.save(); closeModal(); G.render();
    toast(t(wasPlanned ? "moved" : "added", { c: code, t: tn(p.sel), n: R.termCredits(p.sel, S) }));
    popup = null;
  }
  function commitChain() {
    const p = popup, S = G.S, ch = p.chain;
    G.snap();
    ch.steps.forEach(s => { G.removeFromPlan(s.code); (S.plan[s.tid] = S.plan[s.tid] || []).push(s.code); });
    G.removeFromPlan(p.code); (S.plan[ch.target] = S.plan[ch.target] || []).push(p.code);
    if (p.box && box(p.box).kind !== "course") S.slots[p.box] = p.code;
    G.save(); closeModal(); G.render();
    toast(t("chainAdded", { n: ch.steps.length + 1 }));
    popup = null;
  }

  /* ---------- Reset to the official sequence ---------- */
  function officialPlan() {
    const S = G.S, A = asg();
    const regs = D.terms.map((x, i) => i).filter(i => i >= R.FIRST && R.isRegular(i));
    const nx = nextRegular();
    const plan = JSON.parse(JSON.stringify(S.plan));
    const strip = code => { for (const k in plan) plan[k] = plan[k].filter(c => c !== code); };
    P.boxes.forEach(b => {
      const code = A.box[b.id]; if (!code || !course(code)) return;
      if (S.done[code] || S.inprog.includes(code)) return;
      const previous = G.plannedTerm(code);
      if (previous && R.approvedExchangeCourse(code, previous, S)) return;
      let i = regs[b.col - 1]; if (i === undefined || i <= R.CUR) i = nx;
      if (G.isExchange(D.terms[i].id)) {
        i = regs.find(j => j > i && !G.isOff(D.terms[j].id));
        if (i === undefined) return;
      }
      strip(code); const id = D.terms[i].id; (plan[id] = plan[id] || []).push(code);
    });
    return plan;
  }

  /* ---------- Events ---------- */
  document.addEventListener("click", e => {
    if (!window.GoPlan || !document.querySelector(".fc-wrap, .fc-modal-root, .fc-toast")) return;
    init();
    const el = e.target;
    const fb = el.closest(".fc-box");
    if (fb) { if (!suppressClick) clickBox(fb.dataset.box, fb); return; }
    if (el.closest("[data-fc-undo]")) { G.undo(); const tt = document.querySelector(".fc-toast"); if (tt) tt.hidden = true; return; }
    if (el.closest("[data-fc-close]")) { closeModal(); popup = null; return; }
    const z = el.closest("[data-fc-zoom]"); if (z) { const v = +z.dataset.fcZoom; if (v === 0) fit(); else zoomAt(v > 0 ? 1.2 : 1 / 1.2); return; }
    if (el.closest("[data-fc-print]")) { window.print(); return; }
    if (el.closest("[data-fc-tracks]")) { modalOpener = el.closest("button"); openTracks(); return; }
    const stt = el.closest("[data-fc-settrack]");
    if (stt) { const S = G.S; G.snap(); S.track = stt.dataset.fcSettrack; G.save(); closeModal(); G.render(); toast(t("tr_set", { t: (P.specializations || []).find(s => s.id === S.track).name })); return; }
    if (el.closest("[data-fc-cleartrack]")) { const S = G.S; G.snap(); S.track = null; delete S.slots.spec3; G.save(); closeModal(); G.render(); toast(t("tr_cleared")); return; }
    if (el.closest("[data-fc-reset]")) {
      modalOpener = el.closest("button");
      const exchangeNote = (G.S.off || []).some(G.isExchange) ? " " + t("exKeepOnReset") : "";
      openModal(`<div class="fc-mhead"><div><h2 id="fc-mtitle">${esc(t("rs_title"))}</h2></div><button class="fc-x" type="button" data-fc-close aria-label="${esc(t("close"))}">×</button></div><p>${esc(t("rs_body") + exchangeNote)}</p>
        <div class="fc-actions"><button class="btn btn-primary" type="button" data-fc-resetok>${esc(t("rs_btn"))}</button><button class="btn btn-quiet" type="button" data-fc-close data-autofocus>${esc(t("cancel"))}</button></div>`);
      return;
    }
    if (el.closest("[data-fc-resetok]")) { const S = G.S; G.snap(); S.plan = officialPlan(); G.save(); closeModal(); G.render(); toast(t("rs_done")); return; }
    const pk = el.closest("[data-fc-pick]");
    if (pk) { const id = pk.dataset.for, code = pk.dataset.fcPick, A = asg(), prev = A.box[id]; const st = G.status(code);
      if (st === "planned") { closeModal(true); openDetail(code, box(id)); return; }
      closeModal(true); openAdd(code, { box: id, replace: prev && G.status(prev) === "planned" ? prev : null }); return; }
    const mv = el.closest("[data-fc-move]"); if (mv) { const code = mv.dataset.fcMove, bid = document.querySelector(".fc-modal")?.dataset.box || null; closeModal(true); openAdd(code, { box: bid, mode: "move", tid: G.plannedTerm(code), showList: true }); return; }
    const ch = el.closest("[data-fc-change]"); if (ch) { closeModal(true); openPicker(ch.dataset.fcChange); return; }
    const rm = el.closest("[data-fc-remove]");
    if (rm) {
      const code = rm.dataset.fcRemove, broken = R.brokenBy(code, null, G.S), w = document.getElementById("fc-rmwarn");
      if (broken.length && !rm.dataset.sure) { w.hidden = false; w.textContent = `${t("w_breaks")} ${broken.map(x => `${x.code} (${tn(x.tid)})`).join(", ")}`; rm.dataset.sure = "1"; rm.textContent = t("remove_confirm"); return; }
      G.snap(); G.removeFromPlan(code); G.save(); closeModal(); G.render(); toast(t("removed", { c: code })); return;
    }
    if (!popup) return;
    if (el.closest("[data-fc-togglelist]")) { popup.showList = !popup.showList; popup._focus = popup.showList ? ".fc-opt.on" : ".fc-selbtn"; renderPopup(); return; }
    const op = el.closest("[data-fc-term]"); if (op && el.closest(".fc-modal")) { popup.sel = op.dataset.fcTerm; popup.showList = window.matchMedia("(max-width: 640px)").matches ? false : popup.showList; popup._focus = popup.showList ? ".fc-opt.on" : ".fc-selbtn"; renderPopup(); return; }
    const ea = el.closest("[data-fc-earliest]"); if (ea) { popup.sel = ea.dataset.fcEarliest; popup._focus = "[data-fc-confirm]"; renderPopup(); return; }
    if (el.closest("[data-fc-confirm]")) { commitAdd(); return; }
    // Leave exchange seats available for courses you place individually.
    if (el.closest("[data-fc-chain]")) { popup.chain = R.prereqChain(popup.code, { ...G.S, host: {} }); renderChain(); return; }
    if (el.closest("[data-fc-chainback]")) { popup.chain = null; renderPopup(); return; }
    if (el.closest("[data-fc-chainok]")) { commitChain(); return; }
  });
  document.addEventListener("input", e => {
    if (!e.target.matches("[data-fc-filter]")) return;
    const q = e.target.value.trim().toLowerCase();
    document.querySelectorAll(".fc-picks li").forEach(li => li.hidden = q && !li.textContent.toLowerCase().includes(q));
  });
  // Arrow keys inside the semester list
  document.addEventListener("keydown", e => {
    const op = e.target.closest && e.target.closest(".fc-opt");
    if (!op || !popup) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); const sib = e.key === "ArrowDown" ? op.nextElementSibling : op.previousElementSibling; if (sib) sib.focus(); }
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); popup.sel = op.dataset.fcTerm; popup._focus = ".fc-opt.on"; renderPopup(); }
  });
  // Hover highlight
  document.addEventListener("mouseover", e => {
    const b = e.target.closest && e.target.closest(".fc-box"); if (!b || drag || document.querySelector(".fc-modal-root")) return;
    highlight(b.dataset.box);
  });
  document.addEventListener("mouseout", e => {
    const b = e.target.closest && e.target.closest(".fc-box"); if (!b || document.querySelector(".fc-modal-root")) return;
    if (!e.relatedTarget || !b.contains(e.relatedTarget)) clearHighlight();
  });
  document.addEventListener("focusin", e => { const b = e.target.closest && e.target.closest(".fc-box"); if (b && !document.querySelector(".fc-modal-root")) highlight(b.dataset.box); });

  /* ---------- Pointer: pan, pinch zoom, drag a box onto a semester ---------- */
  let drag = null, pan = null, suppressClick = false; const pts = new Map(); let pinch = null;
  document.addEventListener("pointerdown", e => {
    const vp = e.target.closest && e.target.closest("#fc-vp"); if (!vp || e.button > 0) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: view0.z }; drag = null; pan = null; return; }
    const bEl = e.target.closest(".fc-box");
    if (bEl) drag = { id: bEl.dataset.box, el: bEl, x: e.clientX, y: e.clientY, moved: false, ok: bEl.dataset.drag === "1", pid: e.pointerId };
    else pan = { x: e.clientX, y: e.clientY, ox: view0.x, oy: view0.y, pid: e.pointerId };
  });
  document.addEventListener("pointermove", e => {
    if (pts.has(e.pointerId)) pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y), r = $("#fc-vp").getBoundingClientRect(); zoomAt((pinch.z * d / pinch.d) / view0.z, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top); return; }
    if (pan && e.pointerId === pan.pid) { view0.x = pan.ox + e.clientX - pan.x; view0.y = pan.oy + e.clientY - pan.y; applyView(); $("#fc-vp").classList.add("panning"); return; }
    if (!drag || e.pointerId !== drag.pid) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    if (!drag.ok) { // not draggable: treat as pan
      pan = { x: drag.x, y: drag.y, ox: view0.x, oy: view0.y, pid: drag.pid }; drag = null; return;
    }
    if (!drag.moved) {
      drag.moved = true; clearHighlight();
      const g = document.createElement("div"); g.className = "fc-ghost"; g.textContent = ghostText(drag.id); document.body.appendChild(g); drag.ghost = g;
      document.body.classList.add("fc-dragging");
    }
    drag.ghost.style.transform = `translate(${e.clientX + 12}px,${e.clientY + 12}px)`;
    const over = document.elementFromPoint(e.clientX, e.clientY), chip = over && over.closest(".fc-chip[data-term]");
    document.querySelectorAll(".fc-chip.over").forEach(c => c !== chip && c.classList.remove("over"));
    if (chip) chip.classList.add("over");
  });
  const endPointer = e => {
    pts.delete(e.pointerId); if (pts.size < 2) pinch = null;
    if (pan && e.pointerId === pan.pid) { pan = null; const vp = $("#fc-vp"); if (vp) vp.classList.remove("panning"); return; }
    if (!drag || e.pointerId !== drag.pid) return;
    const d = drag; drag = null;
    document.body.classList.remove("fc-dragging");
    if (d.ghost) d.ghost.remove();
    document.querySelectorAll(".fc-chip.over").forEach(c => c.classList.remove("over"));
    if (!d.moved) return; // a tap or click: the click event opens the box (avoids a "ghost click" on the pop-up)
    suppressClick = true; setTimeout(() => suppressClick = false, 80);
    const over = document.elementFromPoint(e.clientX, e.clientY), chip = over && over.closest(".fc-chip[data-term]");
    if (chip && e.type === "pointerup") dropOn(d.id, chip.dataset.term, d.el);
  };
  document.addEventListener("pointerup", endPointer);
  document.addEventListener("pointercancel", endPointer);
  document.addEventListener("wheel", e => {
    const vp = e.target.closest && e.target.closest("#fc-vp"); if (!vp) return;
    e.preventDefault();
    const r = vp.getBoundingClientRect();
    if (e.ctrlKey || e.metaKey) zoomAt(Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top);
    else { view0.x -= e.deltaX; view0.y -= e.deltaY; applyView(); }
  }, { passive: false });
  function ghostText(id) { const b = box(id), A = asg(), code = A.box[id]; return code ? `${code} ${course(code).title}` : (b.name || b.text.join(" ")); }
  // Drop a box on a semester: same validation as the pop-up. Valid with no warnings = done (with Undo); otherwise the pop-up explains.
  function dropOn(id, tid, el) {
    const b = box(id), A = asg(), code = A.box[id];
    activeBox = id; modalOpener = el;
    if (b.slot === "spec" && !G.S.track) { openTracks(t("tr_pick_first")); return; }
    if (!code || (b.kind !== "course" && G.status(code) === "open" && b.slot !== "spec")) {
      // choice or slot box with no course yet: pick a course first, then the pop-up opens with this semester
      pendingTerm = tid; openPicker(id); return;
    }
    const S = G.S, ev = placement(code, tid, R.without(code, S));
    const after = R.withCourse(code, tid, S), lim = R.termLimit(tid), cr = R.termCredits(tid, after);
    const clean = ev.ok && !ev.warns.length && cr <= lim.cr && !(lim.courses && after.plan[tid].length > lim.courses) && !R.brokenBy(code, tid, S).length;
    if (clean) {
      popup = { code, box: id, sel: tid, mode: G.plannedTerm(code) ? "move" : "add" }; commitAdd(); return;
    }
    openAdd(code, { box: id, tid });
  }
  let pendingTerm = null;
  const _openAdd = openAdd;
  openAdd = function (code, o = {}) { if (pendingTerm && !o.tid) { o.tid = pendingTerm; } pendingTerm = null; _openAdd(code, o); };

  window.addEventListener("resize", () => { if (document.querySelector("#fc-vp") && view0.z !== null) { /* keep zoom */ } });
  window.addEventListener("beforeprint", () => { const s = $("#fc-stage"); if (s) s.dataset.tf = s.style.transform; });

  window.GPFlow = { view, after, _test: { buildEdges: () => (init(), buildEdges()), routes: () => ROUTES, openAdd: (c, o) => (init(), openAdd(c, o)), clickBox: id => (init(), clickBox(id)), popup: () => popup, dropOn: (id, tid) => (init(), dropOn(id, tid)) } };
})();
