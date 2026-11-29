/* GoPlan: B.S. in Renewable Energy Systems Engineering (BSRESE), Catalog 2023-2025.
   Transcribed from "BSRESE Course Sequence (135 SCH)", last updated on October 27, 2023 (2 pages).
   Every arrow on page 1 is one prerequisite below. Credits follow the AUI course number and add up to the chart's totals:
   Area 2 31 (math 15 + basic sciences 16) + Area 5 Free 6 + Area 3 General Engineering 50 + Area 4 Renewable Energy Major 18 + Area 1 GenEd 30 = 135.
   The three "Renewable Energy Elective" boxes are filled from the chart's list of possible elective courses.
   The student, history and plan are sample data. */
(function () {
  const C = window.GP_COMMON, ph = C.placeholder;
  const courses = [
    // Area 2 a) Mathematics (15 SCH)
    { code: "MTH 1303", title: "Calculus I: Differential and Integral Calculus", cr: 3, cat: "sci" },
    { code: "MTH 2301", title: "Calculus II: Multivariable Calculus", cr: 3, cat: "sci", req: ["MTH 1303"] },
    { code: "MTH 2320", title: "Linear Algebra", cr: 3, cat: "sci", req: ["MTH 2301"] },
    { code: "MTH 2304", title: "Differential Equations", cr: 3, cat: "sci", req: ["MTH 2320"] },
    { code: "MTH 3301", title: "Probability and Statistics for Engineers", cr: 3, cat: "sci", req: ["MTH 2301"] },
    // Area 2 b) Basic Sciences (16 SCH)
    { code: "PHY 1401", title: "Physics I", cr: 4, cat: "sci", req: ["MTH 1303"] },
    { code: "PHY 1402", title: "Physics II", cr: 4, cat: "sci", req: ["PHY 1401"] },
    { code: "CHE 1401", title: "Chemistry I", cr: 4, cat: "sci" },
    { code: "CHE 1402", title: "Chemistry II", cr: 4, cat: "sci", req: ["CHE 1401"] },
    // Area 3: General Engineering (50 SCH)
    { code: "CSC 1402", title: "Computer Programming for Engineers", cr: 4, cat: "maj" },
    { code: "EGR 2201", title: "Introduction to Engineering and Design", cr: 2, cat: "maj" },
    { code: "EGR 2210", title: "Computer Aided Engineering", cr: 2, cat: "maj", req: ["EGR 2201"] },
    { code: "EGR 2301", title: "Statics", cr: 3, cat: "maj", req: ["MTH 2301", "PHY 1401"] },
    { code: "EGR 2302", title: "Engineering Economics", cr: 3, cat: "maj", req: ["MTH 1303"] },
    { code: "EGR 2311", title: "Dynamics", cr: 3, cat: "maj", req: ["EGR 2301"] },
    { code: "EGR 2402", title: "Electric Circuits", cr: 4, cat: "maj", req: ["PHY 1402", "EGR 2210"] },
    { code: "CSC 3308", title: "Data Analysis (with Python)", cr: 3, cat: "maj", req: ["CSC 1402", "MTH 3301"] },
    { code: "EGR 3302", title: "Thermodynamics", cr: 3, cat: "maj", req: ["PHY 1402"] },
    { code: "EGR 3304", title: "Materials Science", cr: 3, cat: "maj", req: ["CHE 1402"] },
    { code: "EGR 3305", title: "Signals & Systems", cr: 3, cat: "maj", req: ["EGR 2402"] },
    { code: "EGR 3306", title: "Engineering Instrumentation & Mechatronics", cr: 3, cat: "maj", req: ["EGR 3331", "EGR 2402"] },
    { code: "EGR 3331", title: "Digital Design", cr: 3, cat: "maj", req: ["EGR 2201"] },
    { code: "EGR 3401", title: "Fluid Mechanics", cr: 4, cat: "maj", req: ["EGR 3302"] },
    { code: "EGR 4300", title: "Internship", cr: 3, cat: "maj", req: ["ENG 2303", "FRN 3210"] },
    { code: "EGR 4402", title: "Capstone Design", cr: 4, cat: "maj", req: ["ENG 2303", "FRN 3210"] },
    // Area 4: Renewable Energy Major (18 SCH): 3 required + 3 electives
    { code: "RES 3311", title: "Introduction to Physics of Energy", cr: 3, cat: "res", req: ["EGR 2402"] },
    { code: "RES 4323", title: "Power Distribution Systems and Smart Grids", cr: 3, cat: "res", req: ["EGR 2402"] },
    { code: "RES 4325", title: "Introduction to Renewable Energy Technologies & Sustainability", cr: 3, cat: "res", req: ["EGR 3304", "EGR 2402"] },
    // Possible elective Renewable Energy Major courses (9 SCH). The elective boxes take EGR 2402; RES 3321 takes EGR 3302 instead (printed on the chart)
    { code: "RES 3301", title: "Energy Storage and Conversion", cr: 3, cat: "res", req: ["EGR 2402"] },
    { code: "RES 4315", title: "Solar and Wind Systems", cr: 3, cat: "res", req: ["EGR 2402"] },
    { code: "RES 4317", title: "Geothermal, Hydro, and Ocean Systems", cr: 3, cat: "res", req: ["EGR 2402"] },
    { code: "RES 3321", title: "Conventional Energy Technologies and Energy Efficiency", cr: 3, cat: "res", req: ["EGR 3302"] },
    { code: "RES 4326", title: "Off-Grid and Hybrid Power Systems", cr: 3, cat: "res", req: ["EGR 2402"] },
    // Area 5: Free Electives (6 SCH)
    ph("FREE 1", "Free Elective 1 (any course)", "ele"),
    ph("FREE 2", "Free Elective 2 (any course)", "ele"),
    // Area 1: General Education (30 SCH)
    ...C.gened()
  ];

  (window.GP_MAJOR_DATA = window.GP_MAJOR_DATA || {}).BSRESE = {
    student: { name: "Amina", program: "major", programId: "BSRESE", firstTerm: "F25" },
    programLabel: { en: "BSc Renewable Energy Systems Engineering", fr: "Licence en ingénierie des systèmes d'énergies renouvelables", ar: "بكالوريوس هندسة أنظمة الطاقات المتجددة" },
    onTimeTerm: "S29", maxClass: 18, minClass: 15, juniorSCH: 60,
    // GenEd 30 + Math & Basic Sciences 31 + General Engineering 50 + Renewable Energy Major 18 + Free 6 = 135
    requirements: { hum: 30, sci: 31, maj: 50, res: 18, ele: 6 },
    catLabels: {
      sci: { en: "Math & Basic Sciences", fr: "Maths et sciences fondamentales", ar: "الرياضيات والعلوم الأساسية" },
      maj: { en: "General Engineering", fr: "Ingénierie générale", ar: "الهندسة العامة" },
      res: { en: "Renewable Energy Major", fr: "Majeure énergies renouvelables", ar: "تخصص الطاقات المتجددة" },
      ele: { en: "Free Electives", fr: "Options libres", ar: "المقررات الاختيارية الحرة" }
    },
    courses,
    terms: C.terms(),
    history: {
      F25: ["CSC 1402", "MTH 1303", "FYE 1101", "FAS 0210", "ENG 1301", "ARB 1241"],
      S26: ["MTH 2301", "PHY 1401", "FYE 1102", "FAS 1220", "COM 1301"]
    },
    inProgress: ["SSC 1310"],
    plan: {
      F26: ["MTH 2320", "MTH 3301", "PHY 1402", "EGR 2201", "EGR 2301", "ENG 2303"],
      S27: ["MTH 2304", "CHE 1401", "EGR 2210", "EGR 3331", "CSC 3308"],
      F27: ["CHE 1402", "EGR 2311", "EGR 2302", "EGR 2402"]
    },
    demand: [
      { code: "RES 3311", F27: 3, S28: 24 },
      { code: "RES 4315", F27: 14, S28: 19 },
      { code: "EGR 3302", F27: 8, S28: 22 },
      { code: "EGR 3306", F27: 17, S28: 6 },
      { code: "RES 4323", F27: 0, S28: 12 },
      { code: "EGR 2402", F27: 25, S28: 11 },
      { code: "EGR 3401", F27: 5, S28: 16 },
      { code: "RES 3321", F27: 9, S28: 7 }
    ],
    away: C.away()
  };

  const G = C.genedBoxes({ art: { col: 6, y: 661, h: 76 }, civic: { col: 4, y: 679, h: 50 }, fas0210: { y: 707, h: 48 }, fas1220: { y: 707, h: 48 },
    hist: { col: 7, y: 777, h: 50 }, socsci: { col: 8, y: 777, h: 50 }, hum: { col: 4, y: 784, h: 38 }, french: { col: 5, y: 785, h: 36 } });
  const REE = ["RES 3301", "RES 4315", "RES 4317", "RES 3321", "RES 4326"];
  const ree = (n, col) => ({ id: "ree" + n, kind: "choice", style: "res", col, y: 586, h: 37, text: ["Renewable Energy", `Elective ${"I".repeat(n)} (3 SCH)`], fs: 7.5, cr: 3,
    name: `Renewable Energy Elective ${"I".repeat(n)}`, options: REE });

  (window.GP_PROGRAMS = window.GP_PROGRAMS || {}).BSRESE = {
    id: "BSRESE",
    title: "BSRESE Course Sequence (135 SCH) | Catalog 2023-2025 | B.S. in Renewable Energy Systems Engineering (BSRESE)",
    tabular: "BSRESE Tabular Sequence",
    lastUpdated: "Last updated on October 27, 2023",
    sheet: { w: 1210, h: 935 },
    semesters: C.semesters(), colX: C.colX, colW: C.colW,
    styles: C.styles({ res: { fill: "#e6e0f8", stroke: "#7f6f9f" } }),
    areas: [
      { label: "Area 2: a) Mathematics Requirements (15 SCH)", y0: 95, y1: 185, style: "area1" },
      { label: "Area 2: b) Basic Sciences Requirements (16 SCH)", y0: 188, y1: 276, style: "area1" },
      { label: "Free Electives (6 SCH)", y0: 279, y1: 328, style: "free" },
      { label: "Area 3 General Engineering Requirements (50 SCH)", y0: 331, y1: 532, style: "core" },
      { label: "Area 4: Renewable Energy Major (18 SCH)", y0: 535, y1: 631, style: "res" },
      { label: "Area 1: General Education (GenEd) Program (30 SCH)", y0: 634, y1: 906, style: "gened" }
    ],
    boxes: [
      // Area 2 a)
      { id: "mth1303", kind: "course", code: "MTH 1303", style: "area1", col: 1, y: 97, h: 36, text: ["MTH 1303", "Calculus I:", "Differential and", "Integral Calculus"], fs: 7.5 },
      { id: "mth2301", kind: "course", code: "MTH 2301", style: "area1", col: 2, y: 97, h: 36, text: ["MTH 2301", "Multivariable", "Calculus"], fs: 7.5 },
      { id: "mth2320", kind: "course", code: "MTH 2320", style: "area1", col: 3, y: 97, h: 36, text: ["MTH 2320", "Linear Algebra"], fs: 9.5 },
      { id: "mth2304", kind: "course", code: "MTH 2304", style: "area1", col: 4, y: 97, h: 36, text: ["MTH 2304", "Differential", "Equations"], fs: 9.5 },
      { id: "mth3301", kind: "course", code: "MTH 3301", style: "area1", col: 3, y: 146, h: 36, text: ["MTH 3301 Probability", "and Statistics for", "Engineers"], fs: 7.5 },
      // Area 2 b)
      { id: "phy1401", kind: "course", code: "PHY 1401", style: "area1", col: 2, y: 214, h: 36, text: ["PHY 1401", "Physics I"], fs: 9.5 },
      { id: "phy1402", kind: "course", code: "PHY 1402", style: "area1", col: 3, y: 214, h: 36, text: ["PHY 1402", "Physics II"], fs: 9.5 },
      { id: "che1401", kind: "course", code: "CHE 1401", style: "area1", col: 4, y: 214, h: 36, text: ["CHE 1401", "Chemistry I"], fs: 9.5 },
      { id: "che1402", kind: "course", code: "CHE 1402", style: "area1", col: 5, y: 214, h: 36, text: ["CHE 1402", "Chemistry II"], fs: 9.5 },
      // Area 5: Free electives
      { id: "free1", kind: "course", code: "FREE 1", style: "free", col: 5, y: 286, h: 36, text: ["Free Elective", "(3 SCH)"], fs: 9 },
      { id: "free2", kind: "course", code: "FREE 2", style: "free", col: 7, y: 286, h: 36, text: ["Free Elective", "(3 SCH)"], fs: 9 },
      // Area 3: General Engineering (glow = "Program's Course Differentiator")
      { id: "csc1402", kind: "course", code: "CSC 1402", style: "core", col: 1, y: 340, h: 52, text: ["CSC 1402", "Computer", "Programming", "for Engineers"], fs: 9.5 },
      { id: "egr2201", kind: "course", code: "EGR 2201", style: "core", col: 3, y: 340, h: 36, text: ["EGR 2201", "Introduction to", "Engineering and", "Design"], fs: 7.5 },
      { id: "egr2210", kind: "course", code: "EGR 2210", style: "core", col: 4, y: 340, h: 36, text: ["EGR 2210", "Computer Aided", "Engineering"], fs: 9 },
      { id: "egr2311", kind: "course", code: "EGR 2311", style: "core", col: 5, y: 340, h: 36, text: ["EGR 2311", "Dynamics"], fs: 9 },
      { id: "egr3302", kind: "course", code: "EGR 3302", style: "core", col: 6, y: 340, h: 36, text: ["EGR 3302", "Thermodynamics"], fs: 9 },
      { id: "egr3401", kind: "course", code: "EGR 3401", style: "core", col: 7, y: 340, h: 36, text: ["EGR 3401", "Fluid Mechanics"], fs: 9 },
      { id: "egr4300", kind: "course", code: "EGR 4300", style: "core", col: 8, y: 340, h: 36, text: ["EGR 4300", "Internship"], fs: 9 },
      { id: "egr2301", kind: "course", code: "EGR 2301", style: "core", col: 3, y: 399, h: 36, text: ["EGR 2301", "Statics"], fs: 9 },
      { id: "egr3331", kind: "course", code: "EGR 3331", style: "core", glow: true, col: 4, y: 398, h: 37, text: ["EGR 3331", "Digital Design"], fs: 8 },
      { id: "egr2302", kind: "course", code: "EGR 2302", style: "core", col: 5, y: 399, h: 36, text: ["EGR 2302", "Engineering", "Economics"], fs: 9 },
      { id: "egr3304", kind: "course", code: "EGR 3304", style: "core", col: 6, y: 399, h: 36, text: ["EGR 3304", "Materials Science"], fs: 9 },
      { id: "egr3306", kind: "course", code: "EGR 3306", style: "core", glow: true, col: 7, y: 398, h: 37, text: ["EGR 3306 Engineering", "Instrumentation &", "Mechatronics"], fs: 6.8 },
      { id: "egr4402", kind: "course", code: "EGR 4402", style: "core", col: 8, y: 399, h: 36, text: ["EGR 4402", "Capstone Design"], fs: 9 },
      { id: "csc3308", kind: "course", code: "CSC 3308", style: "core", col: 4, y: 473, h: 36, text: ["CSC 3308", "Data Analysis", "(with Phyton)"], fs: 9 },
      { id: "egr2402", kind: "course", code: "EGR 2402", style: "core", col: 5, y: 473, h: 36, text: ["EGR 2402", "Electric Circuits"], fs: 9 },
      { id: "egr3305", kind: "course", code: "EGR 3305", style: "core", col: 6, y: 473, h: 36, text: ["EGR 3305", "Signals &", "Systems"], fs: 9 },
      // Area 4: Renewable Energy Major
      { id: "res3311", kind: "course", code: "RES 3311", style: "res", col: 6, y: 539, h: 37, text: ["RES 3311 Introduction", "to Physics of Energy"], fs: 6.8 },
      { id: "res4323", kind: "course", code: "RES 4323", style: "res", col: 7, y: 539, h: 37, text: ["RES 4323 Power", "Distribution Systems and", "Smart Grids"], fs: 6.5 },
      { id: "res4325", kind: "course", code: "RES 4325", style: "res", col: 8, y: 539, h: 37, text: ["RES 4325 Introduction to", "Renewable Energy", "Technologies & Sustainability"], fs: 5.8 },
      ree(1, 6), ree(2, 7), ree(3, 8),
      // Area 1: General Education
      ...G
    ],
    edgeLabels: C.edgeLabels(),
    extraLinks: C.extraLinks(),
    // RES 3321 takes EGR 3302 (printed in the elective list), but the chart draws no arrow from EGR 3302 to the elective boxes
    noEdges: ["egr3302>ree1", "egr3302>ree2", "egr3302>ree3"],
    printedAs: C.printedAs(),
    aliases: {},
    legend: [
      { label: "Area 2: Mathematics and Basic Sciences (31 SCH)", style: "area1" },
      { label: "Area 5: Free Elective (6 SCH)", style: "free" },
      { label: "Area 3: General Engineering (50 SCH)", style: "core" },
      { label: "Area 4: Renewable Energy Major (18 SCH)", style: "res" },
      { label: "Area 1: General Education (30 SCH)", style: "gened" }
    ],
    areasTop: 82,
    panels: [
      { top: 316, title: ["Possible Elective", "Renewable Energy Major", "courses", "(9 SCH)"], items: [
        { code: "RES 3301", label: "Energy Storage and Conversion", style: "res" },
        { code: "RES 4315", label: "Solar and Wind Systems", style: "res" },
        { code: "RES 4317", label: "Geothermal, Hydro, and Ocean Systems", style: "res" },
        { code: "RES 3321", label: "Conventional Energy Technologies and Energy Efficiency", sub: "Prerequisite: EGR 3302 (not EGR 2402)", style: "res" },
        { code: "RES 4326", label: "Off-Grid and Hybrid Power Systems", style: "res" }] }
    ],
    keyTop: 728,
    differentiator: true,
    specializations: [],
    arrowKey: C.arrowKey(),
    summerNote: C.summerNote,
    notes: C.notes()
  };
})();
