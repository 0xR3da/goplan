/* GoPlan flowchart: B.S. in Computer Science (BSCSC), Catalog 2023-2025.
   Transcribed from "BSCSC Course Sequence (134 SCH)", last updated on December 20, 2023 (3 pages).
   This file only describes how the chart looks: where each box sits, what it says and which courses it holds.
   Courses, credits and prerequisites live in data.js. Arrows are generated from those prerequisites, so
   nothing here draws a line. To add another major, copy this file, change the layout and register it under its id.
   Coordinates are in chart units (the printed sheet is 1210 x 935). Columns are the 8 semesters. */
(window.GP_PROGRAMS = window.GP_PROGRAMS || {}).BSCSC = {
  id: "BSCSC",
  title: "BSCSC Course Sequence (134 SCH) | Catalog 2023-2025 | B.S. in Computer Science (BSCSC)",
  tabular: "BSCSC Tabular Sequence",
  lastUpdated: "Last updated on December 20, 2023",
  sheet: { w: 1210, h: 935 },
  semesters: [
    ["Freshman", "Semester 1"], ["Freshman", "Semester 2"], ["Sophomore", "Semester 3"], ["Sophomore", "Semester 4"],
    ["Junior", "Semester 5"], ["Junior", "Semester 6"], ["Senior", "Semester 7"], ["Senior", "Semester 8"]
  ],
  colX: [44, 154, 278, 402, 526, 650, 774, 898], colW: 84,
  // Box styles follow the chart's "Areas" legend
  styles: {
    area1: { fill: "#dae3f3", stroke: "#2f5597", edge: "#4472c4" },
    free: { fill: "#ffffff", stroke: "#c00000" },
    core: { fill: "#f4b183", stroke: "#c00000", edge: "#c00000" },
    spec: { fill: "#e6e0f8", stroke: "#c00000", glow: "#ffd966" },
    comp: { fill: "#fff2a8", stroke: "#c00000", glow: "#ffd966" },
    minor: { fill: "#fdf1e4", stroke: "#7f6f68" },
    gened: { fill: "#a9d18e", stroke: "#538135", edge: "#538135" }
  },
  areas: [
    { label: "Area 1: a) Mathematics Requirements (15 SCH)", y0: 95, y1: 185, style: "area1" },
    { label: "Area 1: b) Sciences and Engineering Requirements (15 SCH)", y0: 188, y1: 276, style: "area1" },
    { label: "Free Electives (6 SCH)", y0: 279, y1: 328, style: "free" },
    { label: "Area 2: Computer Science Core & Major & Specialization Requirements (53 SCH)", y0: 331, y1: 580, style: "core" },
    { label: "Area 3: Minor (15 SCH)", y0: 583, y1: 631, style: "minor" },
    { label: "Area 4: General Education (GenEd) Program (30 SCH)", y0: 634, y1: 906, style: "gened" }
  ],
  /* kind: course = one course. choice = pick one of "options". slot = a placeholder filled by the student
     (free elective, minor, computing elective, specialization). Text is exactly as printed. */
  boxes: [
    // Area 1a
    { id: "mth1303", kind: "course", code: "MTH 1303", style: "area1", col: 1, y: 97, h: 35, text: ["MTH 1303 Calculus I:", "Differential and", "Integral Calculus"], fs: 8 },
    { id: "mth2301", kind: "course", code: "MTH 2301", style: "area1", col: 2, y: 97, h: 35, text: ["MTH 2301 Calculus II:", "Multivariable", "Calculus"], fs: 8 },
    { id: "mth2320", kind: "course", code: "MTH 2320", style: "area1", col: 3, y: 97, h: 35, text: ["MTH 2320", "Linear Algebra"], fs: 10 },
    { id: "mth3301", kind: "course", code: "MTH 3301", style: "area1", col: 4, y: 97, h: 35, text: ["MTH 3301 Probability", "and Statistics for", "Engineers"], fs: 8 },
    { id: "mth1304", kind: "course", code: "MTH 1304", style: "area1", col: 2, y: 149, h: 34, text: ["MTH 1304", "Discrete Mathematics"], fs: 7.5 },
    // Area 1b
    { id: "bse", kind: "choice", style: "area1", col: 1, y: 212, h: 38, text: ["Basic Sciences", "Elective: BIO 1401 ,", "BIO 1402, or CHE", "1401"], fs: 8, cr: 4,
      name: "Basic Sciences Elective", options: ["BIO 1401", "BIO 1402", "CHE 1401"] },
    { id: "phy1401", kind: "course", code: "PHY 1401", style: "area1", col: 3, y: 214, h: 36, text: ["PHY 1401", "Physics I"], fs: 10 },
    { id: "phy1402", kind: "course", code: "PHY 1402", style: "area1", col: 4, y: 196, h: 36, text: ["PHY 1402", "Physics II"], fs: 10 },
    { id: "egr2302", kind: "course", code: "EGR 2302", style: "area1", col: 4, y: 242, h: 37, text: ["EGR 2302 (3 SCH)", "Engineering", "Economics"], fs: 8 },
    // Free electives
    { id: "free1", kind: "slot", slot: "free", style: "free", col: 6, y: 286, h: 35, text: ["Free Elective 1", "(3 SCH)"], fs: 9, cr: 3, name: "Free Elective 1" },
    { id: "free2", kind: "slot", slot: "free", style: "free", col: 8, y: 286, h: 35, text: ["Free Elective 2", "(3 SCH)"], fs: 9, cr: 3, name: "Free Elective 2" },
    // Area 2: CS core
    { id: "csc1401", kind: "course", code: "CSC 1401", style: "core", col: 1, y: 340, h: 37, text: ["CSC 1401", "Computer", "Programming"], fs: 9.5 },
    { id: "csc2302", kind: "course", code: "CSC 2302", style: "core", col: 2, y: 340, h: 37, text: ["CSC 2302", "Data Structures"], fs: 9.5 },
    { id: "csc2306", kind: "course", code: "CSC 2306", style: "core", col: 3, y: 340, h: 37, text: ["CSC 2306", "Object Oriented", "Programming"], fs: 9.5 },
    { id: "csc3315", kind: "course", code: "CSC 3315", style: "core", col: 5, y: 340, h: 37, text: ["CSC 3315", "Languages and", "Compilers"], fs: 8 },
    { id: "csc3351", kind: "course", code: "CSC 3351", style: "core", col: 6, y: 340, h: 37, text: ["CSC 3351", "Operating", "Systems"], fs: 9.5 },
    { id: "csc3374", kind: "course", code: "CSC 3374", style: "core", col: 7, y: 340, h: 37, text: ["CSC 3374", "Advanced and", "Distributed", "Programming Paradigms"], fs: 7 },
    { id: "egr4300", kind: "course", code: "EGR 4300", style: "core", col: 8, y: 340, h: 37, text: ["EGR 4300 (3 SCH)", "Internship"], fs: 8, marks: ["****"] },
    { id: "csc3323", kind: "course", code: "CSC 3323", style: "core", col: 5, y: 398, h: 35, text: ["CSC 3323", "Analysis of Algorithms"], fs: 8 },
    { id: "csc3371", kind: "course", code: "CSC 3371", style: "core", col: 7, y: 393, h: 37, text: ["CSC 3371", "Computer", "Communications", "and Networks"], fs: 7.5 },
    { id: "egr4402", kind: "course", code: "EGR 4402", style: "core", col: 8, y: 398, h: 35, text: ["EGR 4402 (4 SCH)", "Capstone Design"], fs: 8, marks: ["****"] },
    { id: "csc3324", kind: "course", code: "CSC 3324", style: "core", col: 5, y: 458, h: 37, text: ["CSC 3324", "Software", "Engineering"], fs: 9.5 },
    { id: "csc3326", kind: "course", code: "CSC 3326", style: "core", col: 6, y: 458, h: 37, text: ["CSC 3326^", "Database", "Systems"], fs: 9.5, marks: ["^"] },
    { id: "comp", kind: "slot", slot: "comp", style: "comp", col: 8, y: 447, h: 36, text: ["Computing", "Elective (3 SCH)"], fs: 8.5, cr: 3, name: "Computing Elective" },
    { id: "csc2305", kind: "course", code: "CSC 2305", style: "core", col: 5, y: 531, h: 37, text: ["CSC 2305", "Computer", "Organization", "and Architecture"], fs: 8 },
    { id: "spec1", kind: "slot", slot: "spec", n: 0, style: "spec", col: 6, y: 531, h: 37, text: ["Specialization", "Course 1"], fs: 8.5, cr: 3, name: "Specialization Course 1" },
    { id: "spec2", kind: "slot", slot: "spec", n: 1, style: "spec", col: 7, y: 531, h: 37, text: ["Specialization", "Course 2"], fs: 8.5, cr: 3, name: "Specialization Course 2" },
    { id: "spec3", kind: "slot", slot: "spec", n: 2, style: "spec", col: 8, y: 531, h: 37, text: ["Specialization", "Course 3"], fs: 8.5, cr: 3, name: "Specialization Course 3" },
    // Area 3: Minor
    { id: "minor1", kind: "slot", slot: "minor", n: 0, style: "minor", col: 3, y: 588, h: 36, text: ["Minor Course 1", "(3 SCH)"], fs: 8.5, cr: 3, name: "Minor Course 1" },
    { id: "minor2", kind: "slot", slot: "minor", n: 1, style: "minor", col: 4, y: 588, h: 36, text: ["Minor Course 2", "(3 SCH)"], fs: 8.5, cr: 3, name: "Minor Course 2" },
    { id: "minor3", kind: "slot", slot: "minor", n: 2, style: "minor", col: 5, y: 588, h: 36, text: ["Minor Course 3", "(3 SCH)"], fs: 8.5, cr: 3, name: "Minor Course 3" },
    { id: "minor4", kind: "slot", slot: "minor", n: 3, style: "minor", col: 6, y: 588, h: 36, text: ["Minor Course 4", "(3 SCH)"], fs: 8.5, cr: 3, name: "Minor Course 4" },
    { id: "minor5", kind: "slot", slot: "minor", n: 4, style: "minor", col: 7, y: 588, h: 36, text: ["Minor Course 5", "(3 SCH)"], fs: 8.5, cr: 3, name: "Minor Course 5" },
    // Area 4: General Education
    { id: "fye1101", kind: "course", code: "FYE 1101", style: "gened", col: 1, y: 654, h: 36, text: ["FYE 1101", "First Year Experience"], fs: 8 },
    { id: "fye1102", kind: "course", code: "FYE 1102", style: "gened", col: 2, y: 654, h: 36, text: ["FYE 1102", "First Year Experience"], fs: 8 },
    { id: "art", kind: "choice", style: "gened", col: 6, y: 660, h: 92, text: ["Art Appreciation &", "Creation*** (3 SCH)", "ART 1301, ART 1302,", "ART 1303, ART 1304,", "ART 1305, ART 3399,", "ENG 2320, HUM 2301,", "COM 2327***, LIT", "3370***"], fs: 7, cr: 3,
      name: "Art Appreciation & Creation", marks: ["***"],
      options: ["ART 1301", "ART 1302", "ART 1303", "ART 1304", "ART 1305", "ART 1399", "ENG 2320", "HUM 2301", "COM 2327", "LIT 3370"] },
    { id: "civic", kind: "choice", style: "gened", col: 8, y: 674, h: 43, text: ["Civic Engagement⁽³⁾", "(1 SCH)", "XXX ****SL or SLP", "1101⁽⁴⁾"], fs: 8, cr: 1,
      name: "Civic Engagement", marks: ["(3)", "(4)"], options: ["SLP 1101"], anySL: true },
    { id: "fas0210", kind: "course", code: "FAS 0210", style: "gened", col: 1, y: 706, h: 47, text: ["FAS 0210* (0 SCH)", "Foundations for", "Academic Success:", "Strategic Academic", "Skills"], fs: 8, marks: ["*"] },
    { id: "fas1220", kind: "course", code: "FAS 1220", style: "gened", col: 2, y: 706, h: 47, text: ["FAS 1220", "Foundations for", "Academic Success:", "Introduction to Critical", "Thinking"], fs: 8 },
    { id: "eng1301", kind: "course", code: "ENG 1301", style: "gened", col: 1, y: 785, h: 36, text: ["ENG 1301", "English Composition I"], fs: 8 },
    { id: "hum", kind: "choice", style: "gened", col: 4, y: 782, h: 39, text: ["Humanities (3 SCH)", "HUM 2305, HUM 2306,", "HUM 2307, LIT 2301,", "PHI 2301, PHI 2302"], fs: 7, cr: 3,
      name: "Humanities", options: ["HUM 2305", "HUM 2306", "HUM 2307", "LIT 2301", "PHI 2301", "PHI 2302"] },
    { id: "french", kind: "choice", style: "gened", col: 5, y: 785, h: 36, text: ["French⁽²⁾ (2 SCH)", "FRN 3210"], fs: 8, cr: 2, name: "French", marks: ["(2)"], options: ["FRN 3210"] },
    { id: "hist", kind: "choice", style: "gened", col: 7, y: 773, h: 62, text: ["History or Political", "Science (3 SCH)", "HIS 1301, HIS 2301,", "HUM 1310, HUM 2302,", "PSC 2301"], fs: 7, cr: 3,
      name: "History or Political Science", options: ["HIS 1301", "HIS 2301", "HUM 1310", "HUM 2302", "PSC 2301"] },
    { id: "socsci", kind: "choice", style: "gened", col: 8, y: 773, h: 53, text: ["Social Sciences", "ECO 1300**,", "GEO 1301, PSY", "1301,", "SOC 1301, SSC 1310"], fs: 8, cr: 3,
      name: "Social Sciences", marks: ["**"], options: ["ECO 1300", "GEO 1301", "PSY 1301", "SOC 1301", "SSC 1310"] },
    { id: "arabic", kind: "choice", style: "gened", col: 1, y: 845, h: 47, text: ["Arabic⁽¹⁾ (2 SCH)", "ARA 1201, ARA 1202,", "ARA 1203, ARA 3299,", "ARB 1201, ARB 1202,", "ARB 1203, ARB 1241"], fs: 7.5, cr: 2,
      name: "Arabic", marks: ["(1)"], options: ["ARA 1201", "ARA 1202", "ARA 1203", "ARA 3299", "ARB 1201", "ARB 1202", "ARB 1203", "ARB 1241"] },
    { id: "com1301", kind: "course", code: "COM 1301", style: "gened", col: 2, y: 850, h: 34, text: ["COM 1301", "Public Speaking"], fs: 8 },
    { id: "eng2303", kind: "course", code: "ENG 2303", style: "gened", col: 3, y: 850, h: 34, text: ["ENG 2303", "Technical Writing"], fs: 8 }
  ],
  // Printed labels on conditional arrows ("from>to" box ids). Arrows without a label here get none, as on the chart.
  edgeLabels: {
    "fye1101>art": ["FYE 1101 Prerequisite for ART 1301", "through 1305 & ART 1399"],
    "eng1301>art": ["ENG1301 Prerequisite for ENG 2320"],
    "fas1220>art": ["FAS 1220 Prerequisite for HUM 2301"],
    "eng1301>hum": ["ENG 1301 Prerequisite for LIT", "2301 - PHI 2301 - PHI 2302"],
    "eng1301>hist": ["ENG 1301 Prerequisite for PSC 2301"]
  },
  // Links that are not hard rules: shown on the chart, never enforced
  extraLinks: [
    { from: "fas0210", to: "eng1301", type: "coreq", possible: true, label: "Possible Corequisite" }
  ],
  // Course codes printed differently on the chart (shown as printed, resolved to the catalog code)
  printedAs: { "ART 1399": "ART 3399 (printed in the Art box; the arrow label and note *** say ART 1399)" },
  aliases: { "CSC 2309": "CSC 3308", "CSC 4301": "CSC 3309" },
  aliasNotes: ["CSC 3308 is the new code for CSC 2309", "CSC 3309 is the original and resumed code for CSC 4301"],
  legend: [
    { label: "Area 1: Mathematics, Sciences and Engineering (30 SCH)", style: "area1" },
    { label: "Free Elective (6 SCH)", style: "free" },
    { label: "Computer Science Core (41 SCH)", style: "core" },
    { label: "Computer Science Specialization (9 SCH)", style: "spec" },
    { label: "Computing Elective (3 SCH)", style: "comp" },
    { label: "Area 3: Minor (15 SCH)", style: "minor" },
    { label: "Area 4: General Education (30 SCH)", style: "gened" }
  ],
  computingElective: { title: "Possible Computing Elective (3 SCH)", code: "CSC 33xx/43xx", text: "Computing courses at the 3000 or 4000 level", match: /^CSC [34]\d{3}$/ },
  // Page 2: five specializations, 9 SCH each: 2 required + 1 elective. "pre" is the prerequisite text as printed.
  specializations: [
    { id: "ACS", name: "Advanced Computer Science", short: "ACS",
      required: [{ code: "CSC 3309", pre: "CSC 2306, CSC 3323, MTH 3301" }, { code: "CSC 4308", pre: "CSC 3371, Junior classification" }],
      electives: [{ code: "CSC 3328", pre: "CSC 3351" }, { code: "CSC 4399", pre: "depends on the topic" }] },
    { id: "AI", name: "Artificial Intelligence", short: "AI",
      required: [{ code: "CSC 3309", pre: "CSC 2306, CSC 3323, MTH 3301" }, { code: "CSC 3347", pre: "CSC 3308 or CSC 3309" }],
      electives: [{ code: "CSC 3310", pre: "CSC 3308 or CSC 3309" }, { code: "CSC 3311", pre: "CSC 3308 or CSC 3309" }, { code: "CSC 3348", pre: "CSC 3308 or CSC 3309" }] },
    { id: "BDA", name: "Big Data Analytics", short: "BDA",
      required: [{ code: "CSC 3331", pre: "CSC 3326" }, { code: "CSC 4352", pre: "CSC 3331" }],
      electives: [{ code: "CSC 3329", pre: "CSC 3371" }, { code: "CSC 3346", pre: "CSC 3326" }, { code: "CSC 3349", pre: "CSC 3326" }, { code: "CSC 4351", pre: "MTH 3301" }] },
    { id: "CSys", name: "Computer Systems", short: "CSys",
      required: [{ code: "CSC 3373", pre: "CSC 3351 and CSC 3371" }, { code: "CSC 3328", pre: "CSC 3351" }],
      electives: [{ code: "CSC 3329", pre: "CSC 3371" }, { code: "CSC 3331", pre: "CSC 3326" }, { code: "CSC 3376", pre: "CSC 3351" }] },
    { id: "SE", name: "Software Engineering", short: "SE",
      required: [{ code: "CSC 4307", pre: "CSC 3326, CSC 3351 and Junior classification" }, { code: "CSC 4309", pre: "CSC 3374" }],
      electives: [{ code: "CSC 3357", pre: "CSC 2306 and Junior classification" }, { code: "CSC 3358", pre: "CSC 3326" }, { code: "CSC 3359", pre: "CSC 2306 and Junior classification" }, { code: "CSC 4306", pre: "CSC 3324 and Junior classification" }] }
  ],
  arrowKey: [
    { type: "prereq", text: "Prerequisite: The box from which a line originates indicates the pre-requisite for the destination box" },
    { type: "coreq", text: "Corequisite: two courses could be taken together during the same semester" }
  ],
  summerNote: "Note: Arranging for Summer Session(s) is recommended to readjust and mitigate the course load during regular semesters",
  // Page 3 notes, verbatim. "marks" ties a note to the boxes that carry the same marker.
  notes: [
    { mark: "○", text: "Several of the topics within the GenEd Program (41 SCH) are met by required courses in Areas 1, 2, and 3 of the BS programs in SSE (mathematics, computer science, basic science). The remaining topical areas (30 SCH) that satisfy the GenEd are listed in Area 4." },
    { mark: "*", text: "FAS 0210 is a non-degree credit-bearing course, and it is a graduation requirement. It counts for 2 non-degree credits, i.e. they do not count towards the degree. However, this course can be waived upon a successful test-out." },
    { mark: "**", text: "ECO 1300: requires no Course Prerequisites/ Co-Requisites (Catalog 2017-2019 p. 205). This course is designed only for students that are NOT majoring or minoring in Business Administration or Human Resource development. Therefore, it cannot serve as a substitute for ECO 2301 or ECO 2302. However, students that are eligible to take this course may also take it as an elective course (Catalog 2017-2019 p. 120)." },
    { mark: "***", text: "Art Appreciation & Creation:", list: ["ART 1301 “Music & Vocal Performance”", "ART 1302 “Dance & Choreography”", "ART 1303 “Painting & Sculpture”", "ART 1304 “Drama & Theater”", "ART 1305 “Art Appreciation”", "ART 1399 “Special Topics in Arts: ………….”", "ENG 2320 “Creative Writing”", "HUM 2301 “Islamic Art & Architecture”", "COM 2327 “Art & Design Production”: requires COM 2403 as Course Prerequisite/ Co-Requisite", "LIT 3370 “Aesthetics”: requires Junior Classification"] },
    { mark: "(1)", text: "All degree-seeking students must earn 2 SCH of Arabic language by taking one course from the list. Arabic courses are categorized depending on the student’s high school diploma and prior Arabic proficiency level.", list: ["Holders of the Moroccan baccalaureate take ARB 1241 without placement.", "Holders of a cultural mission baccalaureate in Morocco (French, Spanish, etc.) take one ARB course based on placement test results.", "Holders of international high school degrees with no prior Arabic language instruction take one ARA course based on placement test results."] },
    { mark: "(2)", text: "Holders of the Moroccan baccalaureate must earn 2 SCH of French language by taking FRN 3210 as an exit level. Every newly admitted student is required to take a free international official French placement test TEF (Test d’Evaluation de Français) in order to determine how many courses in French he/she needs to take and at what level. If based on TEF placement test results students have to take additional French courses as prerequisites, the latter will not count towards the degree. Students may not take French in their first semester of study, and they can also be exempted upon earning a minimum of C1 in TEF and 16 in GAT. International students with no prior knowledge of French may choose to take Spanish to satisfy GenEd language requirements." },
    { mark: "(3)", text: "A course with an SL component must be taken as co-requisites. Failing the course will de facto result in failing the SL component, too. Failing the SL component will result inan NRP in the SL component only. Students who fail the SL component must enroll in another course from their degree plan with an SL component in the subsequent semesters." },
    { mark: "(4)", text: "In case no subsequent course in the student’s degree plan is offered with an SL (Service Learning) component, he/she must submit an SL proposal to the SLP Committee and enroll in SLP 1101." },
    { mark: "****", text: "EGR 4300 may be combined with EGR 4402 for 7 SCH with approval (Catalog 2017-2019, page 214)." },
    { mark: "^", text: "Printed after CSC 3326 on the chart. The chart's notes do not explain this marker." }
  ]
};
