/* GoPlan: B.S. in Engineering and Management Science (BSEMS), Catalog 2023-2025.
   Transcribed from "BSEMS Course Sequence (134 SCH)", last updated on October 30, 2023 (2 pages).
   Courses, credits and prerequisites come from the chart: every arrow on page 1 is one prerequisite below.
   Credits follow the AUI course number (second digit) and add up to the chart's area totals:
   Area 1 31 (math 15 + basic sciences 16) + Free 6 + Engineering Core 37 + Management Science Core 21 + Thematic 9 + GenEd 30 = 134.
   The chart names 4 possible thematic areas but lists no courses for them, so the 3 thematic boxes are open placeholders.
   The student, history and plan are sample data. */
(function () {
  const C = window.GP_COMMON, ph = C.placeholder;
  const courses = [
    // Area 1 a) Mathematics (15 SCH)
    { code: "MTH 1303", title: "Calculus I: Differential and Integral Calculus", cr: 3, cat: "sci" },
    { code: "MTH 2301", title: "Calculus II: Multivariable Calculus", cr: 3, cat: "sci", req: ["MTH 1303"] },
    { code: "MTH 2320", title: "Linear Algebra", cr: 3, cat: "sci", req: ["MTH 2301"] },
    { code: "MTH 2304", title: "Differential Equations", cr: 3, cat: "sci", req: ["MTH 2320"] },
    { code: "MTH 3301", title: "Probability and Statistics for Engineers", cr: 3, cat: "sci", req: ["MTH 2301"] },
    // Area 1 b) Basic Sciences (16 SCH)
    { code: "PHY 1401", title: "Physics I", cr: 4, cat: "sci", req: ["MTH 1303"] },
    { code: "PHY 1402", title: "Physics II", cr: 4, cat: "sci", req: ["PHY 1401"] },
    { code: "CHE 1401", title: "Chemistry I", cr: 4, cat: "sci" },
    { code: "CHE 1402", title: "Chemistry II", cr: 4, cat: "sci", req: ["CHE 1401"] },
    // Area 2 a) Engineering Core (37 SCH)
    { code: "CSC 1402", title: "Computer Programming for Engineers", cr: 4, cat: "maj" },
    { code: "EGR 2201", title: "Introduction to Engineering and Design", cr: 2, cat: "maj" },
    { code: "EGR 2210", title: "Computer Aided Engineering", cr: 2, cat: "maj", req: ["EGR 2201"] },
    { code: "EGR 2302", title: "Engineering Economics", cr: 3, cat: "maj", req: ["MTH 1303"] },
    { code: "EGR 2402", title: "Electric Circuits", cr: 4, cat: "maj", req: ["PHY 1402", "EGR 2210"] },
    { code: "CSC 3308", title: "Data Analysis (with Python)", cr: 3, cat: "maj", req: ["CSC 1402", "MTH 3301"] },
    { code: "CSC 3326", title: "Database Systems", cr: 3, cat: "maj", req: ["CSC 1402"] },
    { code: "EGR 3302", title: "Thermodynamics", cr: 3, cat: "maj", req: ["PHY 1402"] },
    { code: "EGR 3303", title: "Engineering Statistics", cr: 3, cat: "maj", req: ["MTH 3301"] },
    { code: "EGR 3304", title: "Materials Science", cr: 3, cat: "maj", req: ["CHE 1402"] },
    { code: "EGR 4300", title: "Internship", cr: 3, cat: "maj", req: ["ENG 2303", "FRN 3210"] },
    { code: "EGR 4402", title: "Capstone Design", cr: 4, cat: "maj", req: ["ENG 2303", "FRN 3210"] },
    // Area 2 b) Management Science Core (21 SCH). ¤ = same course as the business code (see the chart's ¤ box)
    { code: "EGR 2391", title: "Accounting for Engineering Management", cr: 3, cat: "mgs", req: ["MTH 1303"] },
    { code: "EGR 3391", title: "Principles of Management", cr: 3, cat: "mgs", req: ["EGR 2391", "EGR 2302"] },
    { code: "EGR 3392", title: "Operations Research and Optimization", cr: 3, cat: "mgs", req: ["MTH 2320"] },
    { code: "EGR 4392", title: "Project Management", cr: 3, cat: "mgs", req: ["MTH 3301"] },
    { code: "EGR 4393", title: "Production and Operations Management", cr: 3, cat: "mgs", req: ["EGR 3391"] },
    { code: "EGR 4394", title: "Engineering Stochastic Processes", cr: 3, cat: "mgs", req: ["EGR 3303"] },
    { code: "EGR 4395", title: "Management Information Systems (MIS)", cr: 3, cat: "mgs", req: ["EGR 3391"] },
    // Area 3: Engineering Thematic Area (9 SCH). The chart lists no courses: open placeholders
    ph("THEMATIC 1", "Engineering Thematic Area course 1 (course list not on the chart)", "thm"),
    ph("THEMATIC 2", "Engineering Thematic Area course 2 (course list not on the chart)", "thm"),
    ph("THEMATIC 3", "Engineering Thematic Area course 3 (course list not on the chart)", "thm"),
    // Free Electives (6 SCH): any course
    ph("FREE 1", "Free Elective 1 (any course)", "ele"),
    ph("FREE 2", "Free Elective 2 (any course)", "ele"),
    // Area 4: General Education (30 SCH), same as on every SSE chart
    ...C.gened()
  ];

  (window.GP_MAJOR_DATA = window.GP_MAJOR_DATA || {}).BSEMS = {
    student: { name: "Amina", program: "major", programId: "BSEMS", firstTerm: "F25" },
    programLabel: { en: "BSc Engineering & Management Science", fr: "Licence en ingénierie et sciences de gestion", ar: "بكالوريوس الهندسة وعلوم التدبير" },
    onTimeTerm: "S29", maxClass: 18, minClass: 15, juniorSCH: 60,
    // GenEd 30 + Area 1 31 + Engineering Core 37 + Management Science Core 21 + Thematic 9 + Free 6 = 134
    requirements: { hum: 30, sci: 31, maj: 37, mgs: 21, thm: 9, ele: 6 },
    catLabels: {
      sci: { en: "Math & Basic Sciences", fr: "Maths et sciences fondamentales", ar: "الرياضيات والعلوم الأساسية" },
      maj: { en: "Engineering Core", fr: "Tronc commun ingénierie", ar: "المقررات الأساسية للهندسة" },
      mgs: { en: "Management Science Core", fr: "Tronc commun sciences de gestion", ar: "المقررات الأساسية لعلوم التدبير" },
      thm: { en: "Engineering Thematic Area", fr: "Domaine thématique", ar: "المجال الموضوعاتي الهندسي" },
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
      F26: ["MTH 2320", "MTH 3301", "PHY 1402", "EGR 2201", "EGR 2391", "ENG 2303"],
      S27: ["MTH 2304", "CHE 1401", "EGR 2210", "EGR 2302", "EGR 3392", "CSC 3308"],
      F27: ["CHE 1402", "CSC 3326", "EGR 3303", "EGR 2402"]
    },
    demand: [
      { code: "EGR 3391", F27: 4, S28: 26 },
      { code: "EGR 3303", F27: 22, S28: 7 },
      { code: "EGR 4392", F27: 3, S28: 19 },
      { code: "CSC 3326", F27: 18, S28: 12 },
      { code: "EGR 4394", F27: 0, S28: 15 },
      { code: "EGR 2402", F27: 21, S28: 9 },
      { code: "EGR 3392", F27: 11, S28: 13 },
      { code: "EGR 3304", F27: 6, S28: 17 }
    ],
    away: C.away()
  };

  const G = C.genedBoxes({ art: { col: 6, y: 661, h: 76 }, civic: { col: 8, y: 675, h: 50 }, fas0210: { y: 707, h: 48 }, fas1220: { y: 707, h: 48 },
    hist: { col: 7, y: 777, h: 50 }, socsci: { col: 8, y: 777, h: 50 }, hum: { col: 4, y: 784, h: 38 }, french: { col: 5, y: 785, h: 36 } });

  (window.GP_PROGRAMS = window.GP_PROGRAMS || {}).BSEMS = {
    id: "BSEMS",
    title: "BSEMS Course Sequence (134 SCH) | Catalog 2023-2025 | B.S. in Engineering and Management Science (BSEMS)",
    tabular: "BSEMS Tabular Sequence",
    lastUpdated: "Last updated on October 30, 2023",
    sheet: { w: 1210, h: 935 },
    semesters: C.semesters(), colX: C.colX, colW: C.colW,
    styles: C.styles({ mgmt: { fill: "#fba8a8", stroke: "#c00000", edge: "#c00000" }, theme: { fill: "#fff3e2", stroke: "#7f6f68" }, core: { fill: "#f4b183", stroke: "#c00000", edge: "#c00000" } }),
    areas: [
      { label: "Area 1: a) Mathematics Requirements (15 SCH)", y0: 95, y1: 185, style: "area1" },
      { label: "Area 1: b) Basic Sciences Requirements (16 SCH)", y0: 188, y1: 276, style: "area1" },
      { label: "Free Electives (6 SCH)", y0: 279, y1: 328, style: "free" },
      { label: "Area 2: Engineering Core and Computing and Management Science Core Requirements (58 SCH)", y0: 331, y1: 580, style: "core" },
      { label: "Area 3: Engineering Thematic Area (9 SCH)", y0: 583, y1: 631, style: "theme" },
      { label: "Area 4: General Education (GenEd) Program (30 SCH)", y0: 634, y1: 906, style: "gened" }
    ],
    boxes: [
      // Area 1 a)
      { id: "mth1303", kind: "course", code: "MTH 1303", style: "area1", col: 1, y: 97, h: 36, text: ["MTH 1303", "Calculus I:", "Differential and", "Integral Calculus"], fs: 7.5 },
      { id: "mth2301", kind: "course", code: "MTH 2301", style: "area1", col: 2, y: 97, h: 36, text: ["MTH 2301", "Multivariable", "Calculus"], fs: 7.5 },
      { id: "mth2320", kind: "course", code: "MTH 2320", style: "area1", col: 3, y: 97, h: 36, text: ["MTH 2320", "Linear Algebra"], fs: 9.5 },
      { id: "mth2304", kind: "course", code: "MTH 2304", style: "area1", col: 4, y: 97, h: 36, text: ["MTH 2304", "Differential", "Equations"], fs: 9.5 },
      { id: "mth3301", kind: "course", code: "MTH 3301", style: "area1", col: 3, y: 149, h: 36, text: ["MTH 3301 Probability", "and Statistics for", "Engineers"], fs: 7.5 },
      // Area 1 b)
      { id: "phy1401", kind: "course", code: "PHY 1401", style: "area1", col: 2, y: 214, h: 36, text: ["PHY 1401", "Physics I"], fs: 9.5 },
      { id: "phy1402", kind: "course", code: "PHY 1402", style: "area1", col: 3, y: 214, h: 36, text: ["PHY 1402", "Physics II"], fs: 9.5 },
      { id: "che1401", kind: "course", code: "CHE 1401", style: "area1", col: 4, y: 214, h: 36, text: ["CHE 1401", "Chemistry I"], fs: 9.5 },
      { id: "che1402", kind: "course", code: "CHE 1402", style: "area1", col: 5, y: 214, h: 36, text: ["CHE 1402", "Chemistry II"], fs: 9.5 },
      // Free electives
      { id: "free1", kind: "course", code: "FREE 1", style: "free", col: 5, y: 286, h: 36, text: ["Free Elective", "(3 SCH)"], fs: 9 },
      { id: "free2", kind: "course", code: "FREE 2", style: "free", col: 7, y: 286, h: 36, text: ["Free Elective", "(3 SCH)"], fs: 9 },
      // Area 2: Engineering core (orange) and Management Science core (pink). glow = "Program's Course Differentiator"
      { id: "csc1402", kind: "course", code: "CSC 1402", style: "core", col: 1, y: 340, h: 52, text: ["CSC 1402", "Computer", "Programming", "for Engineers"], fs: 9.5 },
      { id: "egr2201", kind: "course", code: "EGR 2201", style: "core", col: 3, y: 340, h: 36, text: ["EGR 2201", "Introduction to", "Engineering and", "Design"], fs: 7.5 },
      { id: "egr2210", kind: "course", code: "EGR 2210", style: "core", col: 4, y: 340, h: 36, text: ["EGR 2210", "Computer Aided", "Engineering"], fs: 9 },
      { id: "csc3326", kind: "course", code: "CSC 3326", style: "core", col: 5, y: 340, h: 36, text: ["CSC 3326", "Database", "Systems"], fs: 9 },
      { id: "egr3302", kind: "course", code: "EGR 3302", style: "core", col: 6, y: 340, h: 36, text: ["EGR 3302", "Thermodynamics"], fs: 9 },
      { id: "egr4392", kind: "course", code: "EGR 4392", style: "mgmt", glow: true, col: 7, y: 340, h: 37, text: ["EGR 4392¤", "Project Management"], fs: 7.5, marks: ["¤"] },
      { id: "egr3392", kind: "course", code: "EGR 3392", style: "mgmt", glow: true, col: 4, y: 399, h: 37, text: ["EGR 3392 Operations", "Research and", "Optimization"], fs: 7 },
      { id: "egr3303", kind: "course", code: "EGR 3303", style: "core", glow: true, col: 5, y: 398, h: 37, text: ["EGR 3303", "Engineering Statistics"], fs: 7.5 },
      { id: "egr4394", kind: "course", code: "EGR 4394", style: "mgmt", glow: true, col: 6, y: 398, h: 37, text: ["EGR 4394", "Engineering Stochastic", "Processes"], fs: 7.5 },
      { id: "egr4393", kind: "course", code: "EGR 4393", style: "mgmt", glow: true, col: 7, y: 398, h: 37, text: ["EGR 4393¤", "Production and Operations", "Management"], fs: 6.5, marks: ["¤"] },
      { id: "egr4300", kind: "course", code: "EGR 4300", style: "core", col: 8, y: 399, h: 36, text: ["EGR 4300", "Internship"], fs: 9 },
      { id: "egr2391", kind: "course", code: "EGR 2391", style: "mgmt", glow: true, col: 3, y: 472, h: 37, text: ["EGR 2391¤", "Accounting for", "Engineering Management"], fs: 6.8, marks: ["¤"] },
      { id: "egr2302", kind: "course", code: "EGR 2302", style: "core", col: 4, y: 473, h: 36, text: ["EGR 2302", "Engineering", "Economics"], fs: 9 },
      { id: "egr2402", kind: "course", code: "EGR 2402", style: "core", col: 5, y: 473, h: 36, text: ["EGR 2402", "Electric Circuits"], fs: 9 },
      { id: "egr3391", kind: "course", code: "EGR 3391", style: "mgmt", glow: true, col: 6, y: 472, h: 37, text: ["EGR 3391¤", "Principles of Management"], fs: 7, marks: ["¤"] },
      { id: "egr4395", kind: "course", code: "EGR 4395", style: "mgmt", glow: true, col: 7, y: 472, h: 37, text: ["EGR 4395¤", "Management Information", "Systems (MIS)"], fs: 6.8, marks: ["¤"] },
      { id: "egr4402", kind: "course", code: "EGR 4402", style: "core", col: 8, y: 473, h: 36, text: ["EGR 4402", "Capstone Design"], fs: 9 },
      { id: "csc3308", kind: "course", code: "CSC 3308", style: "core", col: 4, y: 536, h: 36, text: ["CSC 3308", "Data Analysis", "(with Phyton)"], fs: 9 },
      { id: "egr3304", kind: "course", code: "EGR 3304", style: "core", col: 6, y: 536, h: 36, text: ["EGR 3304", "Materials Science"], fs: 9 },
      // Area 3: Engineering Thematic Area
      { id: "thm1", kind: "course", code: "THEMATIC 1", style: "theme", col: 6, y: 586, h: 37, text: ["Engineering Thematic", "Area (3 SCH)"], fs: 7.5 },
      { id: "thm2", kind: "course", code: "THEMATIC 2", style: "theme", col: 7, y: 586, h: 37, text: ["Engineering Thematic", "Area (3 SCH)"], fs: 7.5 },
      { id: "thm3", kind: "course", code: "THEMATIC 3", style: "theme", col: 8, y: 586, h: 37, text: ["Engineering Thematic", "Area (3 SCH)"], fs: 7.5 },
      // Area 4: General Education
      ...G
    ],
    edgeLabels: C.edgeLabels(),
    extraLinks: C.extraLinks(),
    printedAs: C.printedAs(),
    // ¤ box: the EGR course and the business course are the same course
    aliases: { "ACC 2301": "EGR 2391", "MGT 3301": "EGR 3391", "MIS 3301": "EGR 4395", "MGT 4303": "EGR 4393", "MGT 4312": "EGR 4392" },
    legend: [
      { label: "Area 1: Mathematics and Basic Sciences (31 SCH)", style: "area1" },
      { label: "Free Elective (6 SCH)", style: "free" },
      { label: "Area 2: a) Engineering Core (37 SCH)", style: "core" },
      { label: "Area 2: b) Management Science Core (21 SCH)", style: "mgmt" },
      { label: "Area 3: Engineering Thematic Area (9 SCH)", style: "theme" },
      { label: "Area 4: General Education (30 SCH)", style: "gened" }
    ],
    areasTop: 78,
    panels: [
      { top: 346, title: ["Possible Thematic", "Areas (9 SCH)"], items: [
        { label: "Manufacturing and Logistics Engineering", sub: "(Launching in Spring 2024)" },
        { label: "Decision Support Systems Engineering" }, { label: "Finance" }, { label: "BioTech" }] },
      { top: 562, x: 1032, w: 158, cls: "fc-equiv", title: ["¤"], lines: ["EGR 2391 = ACC 2301", "EGR 3391 = MGT 3301", "EGR 4395 = MIS 3301", "EGR 4393 = MGT 4303", "EGR 4392 = MGT 4312"] }
    ],
    keyTop: 688,
    differentiator: true,
    specializations: [],
    arrowKey: C.arrowKey(),
    summerNote: C.summerNote,
    notes: [...C.notes(),
      { mark: "¤", text: "Same course under two codes: EGR 2391 = ACC 2301, EGR 3391 = MGT 3301, EGR 4395 = MIS 3301, EGR 4393 = MGT 4303, EGR 4392 = MGT 4312." },
      { mark: "Thematic", text: "The chart lists four possible thematic areas (Manufacturing and Logistics Engineering, launching in Spring 2024; Decision Support Systems Engineering; Finance; BioTech) but does not list their courses. The three Thematic Area boxes are kept open in GoPlan until the course lists are added." }]
  };
})();
