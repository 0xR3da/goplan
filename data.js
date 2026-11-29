/* GoPlan mockup: sample student data for the B.S. in Computer Science (BSCSC), Catalog 2023-2025.
   Course codes, titles, credits and prerequisites come from the official "BSCSC Course Sequence (134 SCH)" chart
   (last updated December 20, 2023). The student, their history and the plan are sample data.
   req: prerequisites. A list means "all of these". {any:[...]} = one of, {cls:"junior"} = classification,
        {text:"..."} = a printed condition that is shown as a warning but does not block.
   coreq: corequisites (completed, same term or earlier). Courses without "offered" can be taken in any term:
   the chart has no Fall-only / Spring-only data. (offered: F = Fall, S = Spring, U = Summer, I = Intersession) */
window.GP_DATA = {
  student: { name: "Amina", program: "major", programId: "BSCSC", firstTerm: "F25" },
  programLabel: { en: "BSc Computer Science", fr: "Licence en informatique", ar: "بكالوريوس علوم الحاسوب" },
  onTimeTerm: "S29",
  maxClass: 18,
  minClass: 15,
  juniorSCH: 60, // earned SCH needed for "Junior classification" (not printed on the chart: confirm with the registrar)
  // SCH per category: GenEd 30 + Area 1 30 + CS Core 41 + Specialization 9 + Minor 15 + Electives (computing 3 + free 6) 9 = 134
  requirements: { hum: 30, sci: 30, maj: 41, spe: 9, min: 15, ele: 9 },
  courses: [
    // Area 1a: Mathematics (15 SCH)
    { code: "MTH 1303", title: "Calculus I: Differential and Integral Calculus", cr: 3, cat: "sci" },
    { code: "MTH 1304", title: "Discrete Mathematics", cr: 3, cat: "sci" },
    { code: "MTH 2301", title: "Calculus II: Multivariable Calculus", cr: 3, cat: "sci", req: ["MTH 1303"] },
    { code: "MTH 2320", title: "Linear Algebra", cr: 3, cat: "sci", req: ["MTH 2301"] },
    { code: "MTH 3301", title: "Probability and Statistics for Engineers", cr: 3, cat: "sci", req: ["MTH 2301"] },
    // Area 1b: Sciences and Engineering (15 SCH)
    { code: "PHY 1401", title: "Physics I", cr: 4, cat: "sci", req: ["MTH 1303"] },
    { code: "PHY 1402", title: "Physics II", cr: 4, cat: "sci", req: ["PHY 1401"] },
    { code: "EGR 2302", title: "Engineering Economics", cr: 3, cat: "sci", req: ["MTH 1303"] },
    { code: "BIO 1401", title: "Basic Sciences Elective", cr: 4, cat: "sci" },
    { code: "BIO 1402", title: "Basic Sciences Elective", cr: 4, cat: "sci" },
    { code: "CHE 1401", title: "Basic Sciences Elective", cr: 4, cat: "sci" },
    // Area 2: Computer Science Core (41 SCH)
    { code: "CSC 1401", title: "Computer Programming", cr: 4, cat: "maj" },
    { code: "CSC 2302", title: "Data Structures", cr: 3, cat: "maj", req: ["CSC 1401"] },
    { code: "CSC 2306", title: "Object Oriented Programming", cr: 3, cat: "maj", req: ["CSC 2302", "MTH 1304"] },
    { code: "CSC 2305", title: "Computer Organization and Architecture", cr: 3, cat: "maj", req: ["CSC 2302", "PHY 1402"] },
    { code: "CSC 3315", title: "Languages and Compilers", cr: 3, cat: "maj", req: ["CSC 2306"] },
    { code: "CSC 3323", title: "Analysis of Algorithms", cr: 3, cat: "maj", req: ["CSC 2302"] },
    { code: "CSC 3324", title: "Software Engineering", cr: 3, cat: "maj", req: ["CSC 2306"] },
    { code: "CSC 3326", title: "Database Systems", cr: 3, cat: "maj", req: ["CSC 2306"] },
    { code: "CSC 3351", title: "Operating Systems", cr: 3, cat: "maj", req: ["CSC 2305"] },
    { code: "CSC 3371", title: "Computer Communications and Networks", cr: 3, cat: "maj", req: ["CSC 2305"] },
    { code: "CSC 3374", title: "Advanced and Distributed Programming Paradigms", cr: 3, cat: "maj", req: ["CSC 3351", "CSC 3326"] },
    { code: "EGR 4300", title: "Internship", cr: 3, cat: "maj", req: ["ENG 2303", "FRN 3210"] },
    { code: "EGR 4402", title: "Capstone Design", cr: 4, cat: "maj", req: ["ENG 2303", "FRN 3210"] },
    // Specialization courses (page 2 of the chart)
    { code: "CSC 3308", title: "New code for CSC 2309", cr: 3, cat: "spe" },
    { code: "CSC 3309", title: "Introduction to Artificial Intelligence", cr: 3, cat: "spe", req: ["CSC 2306", "CSC 3323", "MTH 3301"] },
    { code: "CSC 4308", title: "Cyber Security", cr: 3, cat: "spe", req: ["CSC 3371", { cls: "junior" }] },
    { code: "CSC 3328", title: "Embedded Systems", cr: 3, cat: "spe", req: ["CSC 3351"] },
    { code: "CSC 4399", title: "Special Topics in Computer Science", cr: 3, cat: "spe", req: [{ text: "depends on the topic" }] },
    { code: "CSC 3347", title: "Machine Learning and Data Mining", cr: 3, cat: "spe", req: [{ any: ["CSC 3308", "CSC 3309"] }] },
    { code: "CSC 3310", title: "Artificial Neural Networks", cr: 3, cat: "spe", req: [{ any: ["CSC 3308", "CSC 3309"] }] },
    { code: "CSC 3311", title: "Computer Vision", cr: 3, cat: "spe", req: [{ any: ["CSC 3308", "CSC 3309"] }] },
    { code: "CSC 3348", title: "Natural Language Processing and Text Mining", cr: 3, cat: "spe", req: [{ any: ["CSC 3308", "CSC 3309"] }] },
    { code: "CSC 3331", title: "Introduction to Big Data Environment and Applications", cr: 3, cat: "spe", req: ["CSC 3326"] },
    { code: "CSC 4352", title: "Big Data Analytics", cr: 3, cat: "spe", req: ["CSC 3331"] },
    { code: "CSC 3329", title: "IoT & Big Data Streaming", cr: 3, cat: "spe", req: ["CSC 3371"] },
    { code: "CSC 3346", title: "Data Engineering and Visualization", cr: 3, cat: "spe", req: ["CSC 3326"] },
    { code: "CSC 3349", title: "Data Warehousing", cr: 3, cat: "spe", req: ["CSC 3326"] },
    { code: "CSC 4351", title: "Statistical Analysis", cr: 3, cat: "spe", req: ["MTH 3301"] },
    { code: "CSC 3373", title: "Cloud Computing", cr: 3, cat: "spe", req: ["CSC 3351", "CSC 3371"] },
    { code: "CSC 3376", title: "Systems Programming", cr: 3, cat: "spe", req: ["CSC 3351"] },
    { code: "CSC 4307", title: "Agile Software Engineering and DevOps", cr: 3, cat: "spe", req: ["CSC 3326", "CSC 3351", { cls: "junior" }] },
    { code: "CSC 4309", title: "Enterprise Cloud and Mobile Applications", cr: 3, cat: "spe", req: ["CSC 3374"] },
    { code: "CSC 3357", title: "Object-oriented Design", cr: 3, cat: "spe", req: ["CSC 2306", { cls: "junior" }] },
    { code: "CSC 3358", title: "Blockchain Business Application", cr: 3, cat: "spe", req: ["CSC 3326"] },
    { code: "CSC 3359", title: "Software Testing", cr: 3, cat: "spe", req: ["CSC 2306", { cls: "junior" }] },
    { code: "CSC 4306", title: "Software Project Management", cr: 3, cat: "spe", req: ["CSC 3324", { cls: "junior" }] },
    // Area 3: Minor (sample minor in Business, 15 SCH)
    { code: "BUS 1301", title: "Intro to Business", cr: 3, cat: "min" },
    { code: "ACC 2301", title: "Financial Accounting", cr: 3, cat: "min", req: ["BUS 1301"] },
    { code: "MGT 3301", title: "Principles of Management", cr: 3, cat: "min", req: ["BUS 1301"] },
    { code: "MKT 3301", title: "Principles of Marketing", cr: 3, cat: "min", req: ["BUS 1301"] },
    { code: "FIN 3301", title: "Corporate Finance", cr: 3, cat: "min", req: ["ACC 2301"] },
    // Area 4: General Education (30 SCH)
    { code: "FYE 1101", title: "First Year Experience", cr: 1, cat: "hum" },
    { code: "FYE 1102", title: "First Year Experience", cr: 1, cat: "hum", req: ["FYE 1101"] },
    { code: "FAS 0210", title: "Foundations for Academic Success: Strategic Academic Skills", cr: 0, cat: "hum" },
    { code: "FAS 1220", title: "Foundations for Academic Success: Introduction to Critical Thinking", cr: 2, cat: "hum", req: ["FAS 0210"] },
    { code: "ENG 1301", title: "English Composition I", cr: 3, cat: "hum" },
    { code: "COM 1301", title: "Public Speaking", cr: 3, cat: "hum", req: ["ENG 1301"] },
    { code: "ENG 2303", title: "Technical Writing", cr: 3, cat: "hum", req: ["ENG 1301", "COM 1301"] },
    { code: "ARA 1201", title: "Arabic", cr: 2, cat: "hum" },
    { code: "ARA 1202", title: "Arabic", cr: 2, cat: "hum" },
    { code: "ARA 1203", title: "Arabic", cr: 2, cat: "hum" },
    { code: "ARA 3299", title: "Arabic", cr: 2, cat: "hum" },
    { code: "ARB 1201", title: "Arabic", cr: 2, cat: "hum" },
    { code: "ARB 1202", title: "Arabic", cr: 2, cat: "hum" },
    { code: "ARB 1203", title: "Arabic", cr: 2, cat: "hum" },
    { code: "ARB 1241", title: "Arabic", cr: 2, cat: "hum" },
    { code: "FRN 3210", title: "French", cr: 2, cat: "hum", rules: ["noFirstSemester"] },
    { code: "HUM 2305", title: "Humanities", cr: 3, cat: "hum" },
    { code: "HUM 2306", title: "Humanities", cr: 3, cat: "hum" },
    { code: "HUM 2307", title: "Humanities", cr: 3, cat: "hum" },
    { code: "LIT 2301", title: "Humanities", cr: 3, cat: "hum", req: ["ENG 1301"] },
    { code: "PHI 2301", title: "Humanities", cr: 3, cat: "hum", req: ["ENG 1301"] },
    { code: "PHI 2302", title: "Humanities", cr: 3, cat: "hum", req: ["ENG 1301"] },
    { code: "ART 1301", title: "Music & Vocal Performance", cr: 3, cat: "hum", req: ["FYE 1101"] },
    { code: "ART 1302", title: "Dance & Choreography", cr: 3, cat: "hum", req: ["FYE 1101"] },
    { code: "ART 1303", title: "Painting & Sculpture", cr: 3, cat: "hum", req: ["FYE 1101"] },
    { code: "ART 1304", title: "Drama & Theater", cr: 3, cat: "hum", req: ["FYE 1101"] },
    { code: "ART 1305", title: "Art Appreciation", cr: 3, cat: "hum", req: ["FYE 1101"] },
    { code: "ART 1399", title: "Special Topics in Arts", cr: 3, cat: "hum", req: ["FYE 1101"] },
    { code: "ENG 2320", title: "Creative Writing", cr: 3, cat: "hum", req: ["ENG 1301"] },
    { code: "HUM 2301", title: "Islamic Art & Architecture", cr: 3, cat: "hum", req: ["FAS 1220"] },
    { code: "COM 2327", title: "Art & Design Production", cr: 3, cat: "hum", coreq: ["COM 2403"] },
    { code: "LIT 3370", title: "Aesthetics", cr: 3, cat: "hum", req: [{ cls: "junior" }] },
    { code: "HIS 1301", title: "History or Political Science", cr: 3, cat: "hum", req: ["FAS 1220"] },
    { code: "HIS 2301", title: "History or Political Science", cr: 3, cat: "hum", req: ["FAS 1220"] },
    { code: "HUM 1310", title: "History or Political Science", cr: 3, cat: "hum", req: ["FAS 1220"] },
    { code: "HUM 2302", title: "History or Political Science", cr: 3, cat: "hum", req: ["FAS 1220"] },
    { code: "PSC 2301", title: "History or Political Science", cr: 3, cat: "hum", req: ["FAS 1220", "ENG 1301"] },
    { code: "ECO 1300", title: "Social Sciences", cr: 3, cat: "hum", coreq: ["FAS 1220"] },
    { code: "GEO 1301", title: "Social Sciences", cr: 3, cat: "hum", coreq: ["FAS 1220"] },
    { code: "PSY 1301", title: "Social Sciences", cr: 3, cat: "hum", coreq: ["FAS 1220"] },
    { code: "SOC 1301", title: "Social Sciences", cr: 3, cat: "hum", coreq: ["FAS 1220"] },
    { code: "SSC 1310", title: "Social Sciences", cr: 3, cat: "hum", coreq: ["FAS 1220"] },
    { code: "SLP 1101", title: "Civic Engagement (Service Learning)", cr: 1, cat: "hum" },
    // Needed by COM 2327 (prerequisite or co-requisite, chart note ***)
    { code: "COM 2403", title: "Required with COM 2327", cr: 4, cat: "ele" }
  ],
  // season: fall | spring | summer | inter (part: "winter" = January, between Fall and Spring; "summer" = May, between Spring and Summer)
  terms: [
    // Earlier semesters, so 3rd and 4th year students can have a history (they started in Fall 2024 or Fall 2023)
    { id: "F23", season: "fall", year: 2023 },
    { id: "I24", season: "inter", part: "winter", year: 2024 },
    { id: "S24", season: "spring", year: 2024 },
    { id: "M24", season: "inter", part: "summer", year: 2024 },
    { id: "U24", season: "summer", year: 2024 },
    { id: "F24", season: "fall", year: 2024 },
    { id: "I25", season: "inter", part: "winter", year: 2025 },
    { id: "S25", season: "spring", year: 2025 },
    { id: "M25", season: "inter", part: "summer", year: 2025 },
    { id: "U25", season: "summer", year: 2025 },
    { id: "F25", season: "fall", year: 2025 },
    { id: "I26", season: "inter", part: "winter", year: 2026 },
    { id: "S26", season: "spring", year: 2026 },
    { id: "M26", season: "inter", part: "summer", year: 2026 },
    { id: "U26", season: "summer", year: 2026 },
    { id: "F26", season: "fall", year: 2026, current: true }, // we are in Fall 2026/2027
    { id: "I27", season: "inter", part: "winter", year: 2027 },
    { id: "S27", season: "spring", year: 2027 },
    { id: "M27", season: "inter", part: "summer", year: 2027 }, // summer intersession (May), between Spring and Summer
    { id: "U27", season: "summer", year: 2027 },
    { id: "F27", season: "fall", year: 2027 },
    { id: "I28", season: "inter", part: "winter", year: 2028 },
    { id: "S28", season: "spring", year: 2028 },
    { id: "M28", season: "inter", part: "summer", year: 2028 }, // summer intersession (May), between Spring and Summer
    { id: "U28", season: "summer", year: 2028 },
    { id: "F28", season: "fall", year: 2028 },
    { id: "I29", season: "inter", part: "winter", year: 2029 },
    { id: "S29", season: "spring", year: 2029 },
    { id: "M29", season: "inter", part: "summer", year: 2029 }, // summer intersession (May), between Spring and Summer
    { id: "U29", season: "summer", year: 2029 },
    { id: "F29", season: "fall", year: 2029 },
    { id: "S30", season: "spring", year: 2030 },
    { id: "F30", season: "fall", year: 2030 },
    { id: "S31", season: "spring", year: 2031 }
  ],
  // Courses already finished, by term (Freshman Semesters 1 and 2)
  history: {
    F25: ["CSC 1401", "MTH 1303", "FYE 1101", "FAS 0210", "ENG 1301", "ARB 1241", "BIO 1401"],
    S26: ["CSC 2302", "MTH 2301", "MTH 1304", "FYE 1102", "FAS 1220", "COM 1301"]
  },
  inProgress: ["SSC 1310", "BUS 1301"],
  // Starting plan: CSC 3351 is planned before CSC 2305 on purpose, so a warning shows in the demo
  plan: {
    F26: ["CSC 2306", "MTH 2320", "PHY 1401", "ENG 2303", "HUM 2305"],
    I27: ["ACC 2301"],
    S27: ["PHY 1402", "MTH 3301", "CSC 3324", "CSC 3326", "EGR 2302"],
    F27: ["CSC 3351", "MGT 3301"]
  },
  // University view: anonymous totals from other students' saved plans (sample)
  demand: [
    { code: "CSC 4308", F27: 6, S28: 21 },
    { code: "CSC 3351", F27: 0, S28: 34 },
    { code: "MGT 3301", F27: 27, S28: 9 },
    { code: "CSC 3309", F27: 31, S28: 18 },
    { code: "PHY 1402", F27: 4, S28: 29 },
    { code: "FIN 3301", F27: 11, S28: 8 },
    { code: "CSC 3359", F27: 9, S28: 17 },
    { code: "CSC 3374", F27: 24, S28: 22 }
  ],
  // University view: how many students plan a semester off, an exchange or an internship (sample)
  away: {
    F27: { students: 412, off: 14, bilateral: 18, isep: 9, pel: 4, intern: 7 },
    S28: { students: 398, off: 11, bilateral: 23, isep: 12, pel: 6, intern: 10 }
  }
};
