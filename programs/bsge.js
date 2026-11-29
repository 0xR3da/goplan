/* GoPlan: B.S. in General Engineering (BSGE), Catalog 2025-2027.
   Transcribed from "BSGE Course Sequence (136 SCH)", last updated on October 17, 2025 (3 pages).
   Page 1 (the chart) is drawn on a slightly different sheet; positions were converted to the same 1210 x 935 grid as the
   other majors, keeping every box in its printed semester and row. Every arrow on page 1 is one prerequisite below.
   Page 2 ("BSGE Thematic Areas Courses") gives the six thematic areas: they work like the CS specializations.
   Credits follow the AUI course number and add up to the chart's totals:
   Area 2 31 (math 15 + basic sciences 16) + Area 5 Free 6 + Area 3 Engineering Core 57 + Area 4 Thematic 12 + Area 1 GenEd 30 = 136.
   The student, history and plan are sample data. */
(function () {
  const C = window.GP_COMMON, ph = C.placeholder;
  const chk = { text: "The student needs to check the course prerequisites" };
  // Computer Science thematic area: "CSC courses that are not part of the GE Engineering Core". Taken from the BSCSC catalog.
  const csc = window.GP_MAJOR_DATA && window.GP_MAJOR_DATA.BSCSC ? window.GP_MAJOR_DATA.BSCSC : window.GP_DATA;
  const cscElectives = csc.courses.filter(c => /^CSC [234]\d{3}$/.test(c.code) && !["CSC 3308", "CSC 3324"].includes(c.code) && c.title !== "New code for CSC 2309")
    .map(c => ({ code: c.code, title: c.title, cr: c.cr, cat: "spe", req: [chk] }));
  const courses = [
    // Area 2 a) Mathematics (15 SCH)
    { code: "MTH 1311", title: "Calculus I", cr: 3, cat: "sci" },
    { code: "MTH 1312", title: "Calculus II", cr: 3, cat: "sci", req: ["MTH 1311"] },
    { code: "MTH 2301", title: "Multivariable Calculus", cr: 3, cat: "sci", req: ["MTH 1312"] },
    { code: "MTH 2320", title: "Linear Algebra", cr: 3, cat: "sci", req: ["MTH 2301"] },
    { code: "MTH 2304", title: "Differential Equations", cr: 3, cat: "sci", req: ["MTH 2320"] },
    // Area 2 b) Basic Sciences (16 SCH)
    { code: "PHY 1401", title: "Physics I", cr: 4, cat: "sci", req: ["MTH 1311"] },
    { code: "PHY 1402", title: "Physics II", cr: 4, cat: "sci", req: ["PHY 1401"] },
    { code: "CHE 1401", title: "Chemistry I", cr: 4, cat: "sci" },
    { code: "CHE 1402", title: "Chemistry II", cr: 4, cat: "sci", req: ["CHE 1401"] },
    // Area 3: Engineering Core (57 SCH)
    { code: "CSC 1402", title: "Computer Programming for Engineers", cr: 4, cat: "maj" },
    { code: "EGR 2201", title: "Introduction to Engineering and Design", cr: 2, cat: "maj" },
    { code: "EGR 2210", title: "Computer Aided Engineering", cr: 2, cat: "maj", req: ["EGR 2201"] },
    { code: "EGR 2301", title: "Statics", cr: 3, cat: "maj", req: ["MTH 2301", "PHY 1401"] },
    { code: "EGR 2311", title: "Dynamics", cr: 3, cat: "maj", req: ["EGR 2301"] },
    { code: "EGR 2402", title: "Electric Circuits", cr: 4, cat: "maj", req: ["PHY 1402", "EGR 2210"] },
    { code: "EGR 2412", title: "Mechanics of Materials", cr: 4, cat: "maj", req: ["EGR 2301"] },
    { code: "EGR 3302", title: "Thermodynamics", cr: 3, cat: "maj", req: ["PHY 1402"] },
    { code: "EGR 3304", title: "Materials Science", cr: 3, cat: "maj", req: ["CHE 1402"] },
    { code: "EGR 3305", title: "Signals & Systems", cr: 3, cat: "maj", req: ["EGR 2402"] },
    { code: "EGR 3306", title: "Engineering Instrumentation & Mechatronics", cr: 3, cat: "maj", req: ["EGR 3331", "EGR 2402"] },
    { code: "EGR 3310", title: "Micro-Controllers", cr: 3, cat: "maj", req: ["EGR 3331"] },
    { code: "EGR 3331", title: "Digital Design", cr: 3, cat: "maj", req: ["EGR 2201"] },
    { code: "EGR 3393", title: "Engineering Probability and Statistics", cr: 3, cat: "maj", req: ["MTH 2301"] },
    { code: "CSC 3308", title: "Data Analysis (with Python)", cr: 3, cat: "maj", req: ["EGR 3393"] },
    { code: "EGR 3401", title: "Fluid Mechanics", cr: 4, cat: "maj", req: ["EGR 3302"] },
    { code: "EGR 4300", title: "Internship", cr: 3, cat: "maj", req: ["ENG 2303", "FRN 3210"] },
    { code: "EGR 4402", title: "Capstone Design", cr: 4, cat: "maj", req: ["ENG 2303", "FRN 3210"] },
    // Area 4: Engineering Thematic Area (12 SCH), page 2. Prerequisites as printed there
    { code: "EGR 3314", title: "Power Electronic Systems", cr: 3, cat: "spe", req: ["EGR 2402"] },
    { code: "EGR 3320", title: "Industrial Robitics", cr: 3, cat: "spe", req: ["EGR 3331"] },
    { code: "EGR 3316", title: "Control Systems", cr: 3, cat: "spe", req: ["EGR 3305"] },
    { code: "EGR 3319", title: "Introduction to FPGA Design for Embedded Systems", cr: 3, cat: "spe", req: ["EGR 3331"] },
    { code: "EGR 3328", title: "Embedded Systems", cr: 3, cat: "spe", req: ["EGR 3331"] },
    { code: "EGR 33XX-MD", title: "Introduction to mechanical design (code printed as EGR 33XX)", cr: 3, cat: "spe", req: ["EGR 2301", "EGR 2210"] },
    { code: "EGR 33XX-SD", title: "Structural Dynamics (code printed as EGR 33XX)", cr: 3, cat: "spe", req: ["EGR 2311", "EGR 2412"] },
    { code: "EGR 4333", title: "Numerical Methods for Engineers", cr: 3, cat: "spe", req: ["MTH 2320"] },
    { code: "EGR 3399", title: "Special Topics in Mechanical Engineering", cr: 3, cat: "spe", req: [{ text: "Depends on the topic" }] },
    { code: "AER 3301", title: "Aircraft Structure", cr: 3, cat: "spe", req: ["EGR 2412"] },
    { code: "AER 3302", title: "Aerodynamics", cr: 3, cat: "spe", req: [{ text: "EGR 3301 (this course is not on the BSGE chart)" }] },
    { code: "AER 3303", title: "Applied Thermal Sciences", cr: 3, cat: "spe", req: ["EGR 3302"] },
    { code: "AER 3312", title: "Flight Dynamics", cr: 3, cat: "spe", req: ["AER 3302"] },
    { code: "BIO 1401", title: "Principles of Biology", cr: 4, cat: "spe" },
    { code: "BTC 2301", title: "Cellular and Molecular Biology", cr: 3, cat: "spe" },
    { code: "BTC 3351", title: "Biotechnology", cr: 3, cat: "spe" },
    { code: "BTC 4355", title: "Technics and Regulations in Applied Biotechnology", cr: 3, cat: "spe", req: [{ text: "BTC 3355 (this course is not on the BSGE chart)" }] },
    { code: "EGR 3392", title: "Operations Research and Optimization", cr: 3, cat: "spe", req: ["MTH 2320"] },
    { code: "MLE 3301", title: "Manufacturing/Supply Chain Management and Sustainability", cr: 3, cat: "spe", req: ["EGR 3392"] },
    { code: "MLE 4305", title: "Transportation and Logistics", cr: 3, cat: "spe", req: ["EGR 3392"] },
    { code: "MLE 3305", title: "Quality Management and Control", cr: 3, cat: "spe", req: ["EGR 3392"] },
    { code: "CSC 3324", title: "Software Engineering I", cr: 3, cat: "spe", req: ["MTH 2320"] },
    ...cscElectives,
    // Area 5: Free Electives (6 SCH)
    ph("FREE 1", "Free Elective 1 (any course)", "ele"),
    ph("FREE 2", "Free Elective 2 (any course)", "ele"),
    // Area 1: General Education (30 SCH)
    ...C.gened()
  ];

  (window.GP_MAJOR_DATA = window.GP_MAJOR_DATA || {}).BSGE = {
    student: { name: "Amina", program: "major", programId: "BSGE", firstTerm: "F25" },
    programLabel: { en: "BSc General Engineering", fr: "Licence en ingénierie générale", ar: "بكالوريوس الهندسة العامة" },
    onTimeTerm: "S29", maxClass: 18, minClass: 15, juniorSCH: 60,
    // GenEd 30 + Math & Basic Sciences 31 + Engineering Core 57 + Thematic 12 + Free 6 = 136
    requirements: { hum: 30, sci: 31, maj: 57, spe: 12, ele: 6 },
    catLabels: {
      sci: { en: "Math & Basic Sciences", fr: "Maths et sciences fondamentales", ar: "الرياضيات والعلوم الأساسية" },
      maj: { en: "Engineering Core", fr: "Tronc commun ingénierie", ar: "المقررات الأساسية للهندسة" },
      spe: { en: "Engineering Thematic Area", fr: "Domaine thématique", ar: "المجال الموضوعاتي الهندسي" },
      ele: { en: "Free Electives", fr: "Options libres", ar: "المقررات الاختيارية الحرة" }
    },
    courses,
    terms: C.terms(),
    history: {
      F25: ["CSC 1402", "MTH 1311", "FYE 1101", "FAS 0210", "ENG 1301", "ARB 1241"],
      S26: ["MTH 1312", "PHY 1401", "FYE 1102", "FAS 1220", "COM 1301"]
    },
    inProgress: ["SSC 1310"],
    plan: {
      F26: ["MTH 2301", "PHY 1402", "EGR 2201", "CHE 1401", "ENG 2303"],
      S27: ["MTH 2320", "EGR 2210", "CHE 1402", "EGR 3331", "HUM 2305"],
      F27: ["MTH 2304", "EGR 2301", "EGR 2402", "EGR 3393"]
    },
    demand: [
      { code: "EGR 3331", F27: 12, S28: 21 },
      { code: "EGR 2412", F27: 4, S28: 27 },
      { code: "EGR 3306", F27: 19, S28: 8 },
      { code: "EGR 3310", F27: 7, S28: 18 },
      { code: "EGR 3314", F27: 0, S28: 14 },
      { code: "AER 3301", F27: 9, S28: 11 },
      { code: "MLE 3301", F27: 13, S28: 6 },
      { code: "CSC 3324", F27: 16, S28: 10 }
    ],
    away: C.away()
  };

  const G = C.genedBoxes({
    art: { col: 6, y: 662, h: 76, text: ["Art Appreciation &", "Creation(c) :", "ART 1301, ART 1302,", "ART 1303, ART 1304,", "ART 1305, ART 3399,", "ENG 2320, HUM 2301,", "COM 2327, LIT 3370"], marks: ["(c)"] },
    civic: { col: 4, y: 679, h: 50, text: ["Civic Engagement", "XXX ****SL(f),", "SLP 1101(g) or CIP"], marks: ["(f)", "(g)"] },
    fas0210: { y: 707, h: 48, text: ["(a)", "FAS 0210 (0 SCH)", "Foundations for", "Academic Success:", "Strategic Academic", "Skills"], marks: ["(a)"] },
    fas1220: { y: 707, h: 48 },
    hist: { col: 7, y: 777, h: 50 },
    socsci: { col: 8, y: 777, h: 50, text: ["Social Sciences", "ECO 1300(b),", "GEO 1301, PSY", "1301, SOC 1301,", "SSC 1310"], marks: ["(b)"] },
    hum: { col: 4, y: 783, h: 38 },
    french: { col: 5, y: 785, h: 36, text: ["French", "FRN 3210(e)"], marks: ["(e)"] },
    arabic: { text: ["Arabic(d)", "ARA 1201, ARA 1202,", "ARA 1203, ARA 3299,", "ARB 1201, ARB 1202,", "ARB 1203, ARB 1241"], marks: ["(d)"] }
  });
  const thm = n => ({ id: "spec" + (n + 1), kind: "slot", slot: "spec", n, style: "res", col: 5 + n, y: 596, h: 38, text: ["Engineering Thematic", `Area ${n + 1} (3 SCH)`], fs: 7.5, cr: 3, name: `Engineering Thematic Area ${n + 1}` });
  const r = (code, pre) => ({ code, pre });

  // Notes use letters on this chart; the texts are the same as on the other SSE charts unless shown here
  const base = C.notes(), map = { "*": "(a)", "**": "(b)", "***": "(c)", "(1)": "(d)", "(2)": "(e)", "(3)": "(f)", "(4)": "(g)" };
  const notes = base.map(n => ({ ...n, mark: map[n.mark] || n.mark }));
  const f = notes.find(n => n.mark === "(f)"); if (f) f.text += " (e.g. EGR 3331 SL)";
  notes.push({ mark: "(j)", text: "EGR 4300 may be combined with EGR 4402 for 7 SCH with approval (Catalog 2021-2023, page 240)." });

  (window.GP_PROGRAMS = window.GP_PROGRAMS || {}).BSGE = {
    id: "BSGE",
    title: "BSGE Course Sequence (136 SCH) | Catalog 2025-2027 | B.S. in General Engineering (BSGE)",
    tabular: "BSGE Tabular Sequence",
    lastUpdated: "Last updated on October 17, 2025",
    sheet: { w: 1210, h: 935 },
    semesters: C.semesters(), colX: C.colX, colW: C.colW,
    styles: C.styles({ res: { fill: "#e6e0f8", stroke: "#7f6f9f" } }),
    areas: [
      { label: "Area 2: a) Mathematics Requirements (15 SCH)", y0: 95, y1: 185, style: "area1" },
      { label: "Area 2: b) Basic Sciences Requirements (16 SCH)", y0: 188, y1: 274, style: "area1" },
      { label: "Area 5: Free Electives (6 SCH)", y0: 277, y1: 330, style: "free" },
      { label: "Area 3: Engineering Core Requirements (57 SCH)", y0: 333, y1: 580, style: "core" },
      { label: "Area 4: Engineering Thematic Area (12 SCH)", y0: 583, y1: 633, style: "res" },
      { label: "Area 1: General Education (GenEd) Program (30 SCH)", y0: 636, y1: 906, style: "gened" }
    ],
    boxes: [
      // Area 2 a)
      { id: "mth1311", kind: "course", code: "MTH 1311", style: "area1", col: 1, y: 97, h: 36, text: ["MTH 1311", "Calculus I"], fs: 8 },
      { id: "mth1312", kind: "course", code: "MTH 1312", style: "area1", col: 2, y: 97, h: 36, text: ["MTH 1312", "Calculus II"], fs: 8 },
      { id: "mth2301", kind: "course", code: "MTH 2301", style: "area1", col: 3, y: 97, h: 36, text: ["MTH 2301", "Multivariable", "Calculus"], fs: 7.5 },
      { id: "mth2320", kind: "course", code: "MTH 2320", style: "area1", col: 4, y: 97, h: 36, text: ["MTH 2320", "Linear Algebra"], fs: 9.5 },
      { id: "mth2304", kind: "course", code: "MTH 2304", style: "area1", col: 5, y: 97, h: 36, text: ["MTH 2304", "Differential", "Equations"], fs: 9 },
      // Area 2 b)
      { id: "phy1401", kind: "course", code: "PHY 1401", style: "area1", col: 2, y: 214, h: 36, text: ["PHY 1401", "Physics I"], fs: 9.5 },
      { id: "phy1402", kind: "course", code: "PHY 1402", style: "area1", col: 3, y: 214, h: 36, text: ["PHY 1402", "Physics II"], fs: 9.5 },
      { id: "che1401", kind: "course", code: "CHE 1401", style: "area1", col: 4, y: 214, h: 36, text: ["CHE 1401", "Chemistry I"], fs: 9.5 },
      { id: "che1402", kind: "course", code: "CHE 1402", style: "area1", col: 5, y: 214, h: 36, text: ["CHE 1402", "Chemistry II"], fs: 9.5 },
      // Area 5: Free electives
      { id: "free1", kind: "course", code: "FREE 1", style: "free", col: 7, y: 286, h: 36, text: ["Free Elective", "(3 SCH)"], fs: 9 },
      { id: "free2", kind: "course", code: "FREE 2", style: "free", col: 8, y: 286, h: 36, text: ["Free Elective", "(3 SCH)"], fs: 9 },
      // Area 3: Engineering Core (glow = "Program's Course Differentiator")
      { id: "csc1402", kind: "course", code: "CSC 1402", style: "core", col: 1, y: 340, h: 52, text: ["CSC 1402", "Computer", "Programming", "for Engineers"], fs: 9.5 },
      { id: "egr2201", kind: "course", code: "EGR 2201", style: "core", col: 3, y: 340, h: 36, text: ["EGR 2201", "Introduction to", "Engineering and", "Design"], fs: 7.5 },
      { id: "egr2210", kind: "course", code: "EGR 2210", style: "core", col: 4, y: 340, h: 36, text: ["EGR 2210", "Computer Aided", "Engineering"], fs: 9 },
      { id: "egr2311", kind: "course", code: "EGR 2311", style: "core", col: 5, y: 340, h: 36, text: ["EGR 2311", "Dynamics"], fs: 9 },
      { id: "egr3302", kind: "course", code: "EGR 3302", style: "core", col: 6, y: 340, h: 36, text: ["EGR 3302", "Thermodynamics"], fs: 9 },
      { id: "egr3401", kind: "course", code: "EGR 3401", style: "core", col: 7, y: 340, h: 36, text: ["EGR 3401", "Fluid Mechanics"], fs: 9 },
      { id: "egr4300", kind: "course", code: "EGR 4300", style: "core", col: 8, y: 340, h: 36, text: ["(j)", "EGR 4300", "Internship"], fs: 8.5, marks: ["(j)"] },
      { id: "egr3331", kind: "course", code: "EGR 3331", style: "core", glow: true, col: 5, y: 397, h: 38, text: ["EGR 3331", "Digital Design"], fs: 8 },
      { id: "egr3304", kind: "course", code: "EGR 3304", style: "core", col: 6, y: 399, h: 36, text: ["EGR 3304", "Materials Science"], fs: 9 },
      { id: "egr3306", kind: "course", code: "EGR 3306", style: "core", glow: true, col: 7, y: 397, h: 38, text: ["EGR 3306 Engineering", "Instrumentation &", "Mechatronics"], fs: 6.8 },
      { id: "egr4402", kind: "course", code: "EGR 4402", style: "core", col: 8, y: 399, h: 36, text: ["(j)", "EGR 4402", "Capstone Design"], fs: 8.5, marks: ["(j)"] },
      { id: "egr2301", kind: "course", code: "EGR 2301", style: "core", col: 4, y: 425, h: 36, text: ["EGR 2301", "Statics"], fs: 9 },
      { id: "egr2402", kind: "course", code: "EGR 2402", style: "core", col: 5, y: 473, h: 36, text: ["EGR 2402", "Electric Circuits"], fs: 9 },
      { id: "egr3305", kind: "course", code: "EGR 3305", style: "core", col: 6, y: 473, h: 36, text: ["EGR 3305", "Signals &", "Systems"], fs: 9 },
      { id: "egr3310", kind: "course", code: "EGR 3310", style: "core", col: 7, y: 473, h: 36, text: ["EGR 3310", "Micro-Controllers"], fs: 9 },
      { id: "egr3393", kind: "course", code: "EGR 3393", style: "core", col: 4, y: 496, h: 40, text: ["EGR 3393", "Engineering", "Probability and", "Statistics"], fs: 8 },
      { id: "egr2412", kind: "course", code: "EGR 2412", style: "core", col: 6, y: 537, h: 36, text: ["EGR 2412", "Mechanics of", "Materials"], fs: 9 },
      { id: "csc3308", kind: "course", code: "CSC 3308", style: "core", col: 7, y: 537, h: 36, text: ["CSC 3308", "Data Analysis", "(with Python)"], fs: 9 },
      // Area 4: Engineering Thematic Area (filled from the thematic area the student picks, page 2)
      thm(0), thm(1), thm(2), thm(3),
      // Area 1: General Education
      ...G
    ],
    edgeLabels: C.edgeLabels(),
    extraLinks: C.extraLinks(),
    printedAs: C.printedAs(),
    aliases: {},
    noteMarks: { eco: "(b)", art: "(c)" },
    legend: [
      { label: "Area 2: Mathematics and Basic Sciences (31 SCH)", style: "area1" },
      { label: "Area 5: Free Elective (6 SCH)", style: "free" },
      { label: "Area 3: Engineering Core (57 SCH)", style: "core" },
      { label: "Area 4: Engineering Thematic Area (12 SCH)", style: "res" },
      { label: "Area 1: General Education (30 SCH)", style: "gened" }
    ],
    areasTop: 78,
    panels: [
      { top: 322, title: ["Thematic Areas", "(12 SCH)"], tracks: true, items: [
        { track: "MECA", label: "Mechatronics" }, { track: "ME", label: "Mechanical Engineering" }, { track: "BIO", label: "BioTech" },
        { track: "AER", label: "Aeronautics" }, { track: "MLE", label: "Manufacturing and Logistics" }, { track: "CS", label: "Computer Science" }] }
    ],
    keyTop: 688,
    differentiator: true,
    // Thematic areas count in their own category; the four boxes take the required courses first, then the electives
    specCat: "spe",
    trackPage: "BSGE Thematic Areas Courses",
    trackSuffix: [],
    strings: {
      en: { fc_tracks: "Thematic areas", fc_track: "Area: {t}", tr_title: "Thematic Areas (12 SCH)", tr_sub: "Choose one thematic area. Its four boxes take the area's required courses first, then its electives.",
        tr_choose: "Choose this area", tr_yours: "Your area", tr_clear: "Clear area", tr_set: "Thematic area set to {t}. The four Thematic Area boxes now show it.",
        tr_cleared: "Thematic area cleared. Planned courses stay in your plan.", tr_pick_first: "Choose a thematic area first." },
      fr: { fc_tracks: "Domaines thématiques", fc_track: "Domaine : {t}", tr_title: "Domaines thématiques (12 crédits)", tr_sub: "Choisissez un domaine. Ses quatre cases prennent d'abord les cours obligatoires du domaine, puis ses options.",
        tr_choose: "Choisir ce domaine", tr_yours: "Votre domaine", tr_clear: "Retirer le domaine", tr_set: "Domaine thématique : {t}. Les quatre cases du domaine l'affichent.",
        tr_cleared: "Domaine thématique retiré. Les cours prévus restent dans votre plan.", tr_pick_first: "Choisissez d'abord un domaine thématique." },
      ar: { fc_tracks: "المجالات الموضوعاتية", fc_track: "المجال: {t}", tr_title: "المجالات الموضوعاتية (12 ساعة)", tr_sub: "اختر مجالاً واحداً. تأخذ خاناته الأربع المقررات الإجبارية أولاً ثم الاختيارية.",
        tr_choose: "اختر هذا المجال", tr_yours: "مجالك", tr_clear: "إلغاء المجال", tr_set: "تم اختيار المجال {t}. تعرضه الآن خانات المجال الأربع.",
        tr_cleared: "تم إلغاء المجال. تبقى المقررات المخطط لها في خطتك.", tr_pick_first: "اختر مجالاً موضوعاتياً أولاً." }
    },
    specializations: [
      { id: "MECA", name: "Mechatronics", short: "Mechatronics",
        required: [r("EGR 3314", "EGR 2402"), r("EGR 3320", "EGR 3331"), r("EGR 3316", "EGR 3305")],
        electivesLabel: "Electives (Choose 1)",
        electives: [r("EGR 3319", "EGR 3331"), r("EGR 3328", "EGR 3331"), r("EGR 33XX-MD", "EGR 2301, EGR 2210")] },
      { id: "ME", name: "Mechanical Engineering", short: "Mechanical Engineering",
        required: [r("EGR 4333", "MTH 2320"), r("AER 3303", "EGR 3302")],
        electivesLabel: "Electives (Choose 2)",
        electives: [r("EGR 33XX-SD", "EGR 2311, EGR 2412"), r("AER 3302", "EGR 3301"), r("EGR 3320", "EGR 3331"), r("EGR 33XX-MD", "EGR 2301, EGR 2210"), r("EGR 3399", "Depends on the topic")] },
      { id: "BIO", name: "BioTech", short: "BioTech",
        required: [r("BIO 1401", ""), r("BTC 2301", ""), r("BTC 3351", ""), r("BTC 4355", "BTC 3355")], electives: [] },
      { id: "AER", name: "Aeronautics", short: "Aeronautics",
        required: [r("AER 3301", "EGR 2412"), r("AER 3302", "EGR 3301"), r("AER 3303", "EGR 3302"), r("AER 3312", "AER 3302")], electives: [] },
      { id: "MLE", name: "Manufacturing and Logistics", short: "Manufacturing and Logistics",
        required: [r("EGR 3392", "MTH 2320"), r("MLE 3301", "EGR 3392"), r("MLE 4305", "EGR 3392"), r("MLE 3305", "EGR 3392")], electives: [] },
      { id: "CS", name: "Computer Science", short: "Computer Science",
        required: [r("CSC 3324", "MTH 2320")],
        electivesLabel: "Electives: 12 SCH",
        note: "Choose the equivalent of 12 SCH in Computer Science (CSC) courses that are not part of the GE Engineering Core. The student needs to check the course prerequisites.",
        electives: cscElectives.map(c => r(c.code, "Check the course prerequisites")) }
    ],
    arrowKey: C.arrowKey(),
    summerNote: C.summerNote,
    notes
  };
})();
