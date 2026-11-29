/* GoPlan: minors. Loads after the major files and before majors.js, which adds the student's minor to the catalog.
   A minor is 15 SCH (5 courses). BSCSC requires one (Area 3 on its chart); the other majors may add one on top
   of their degree. The minor names come from the AUI catalog; the course lists are SAMPLE data for the demo
   (Business keeps the courses GoPlan always used): check the current catalog before relying on them.
   notFor: majors that can't take the minor (their core already covers it).
   Course codes must not clash with a major's catalog: a course counts once, in the major. */
window.GP_MINORS = [
  {
    id: "BUS", sch: 15, school: "SBA",
    name: { en: "Business Administration", fr: "Administration des affaires", ar: "إدارة الأعمال" },
    notFor: ["BSEMS"], // EMS's Management Science core already holds the same courses (ACC 2301 = EGR 2391, MGT 3301 = EGR 3391)
    courses: [
      { code: "BUS 1301", title: "Intro to Business", cr: 3 },
      { code: "ACC 2301", title: "Financial Accounting", cr: 3, req: ["BUS 1301"] },
      { code: "MGT 3301", title: "Principles of Management", cr: 3, req: ["BUS 1301"] },
      { code: "MKT 3301", title: "Principles of Marketing", cr: 3, req: ["BUS 1301"] },
      { code: "FIN 3301", title: "Corporate Finance", cr: 3, req: ["ACC 2301"] }
    ]
  },
  {
    id: "ENG", sch: 15, school: "SHSS",
    name: { en: "English", fr: "Anglais", ar: "اللغة الإنجليزية" },
    courses: [
      { code: "ENG 2311", title: "Introduction to Literary Studies", cr: 3, req: ["ENG 1301"] },
      { code: "ENG 3312", title: "Advanced Academic Writing", cr: 3, req: ["ENG 1301"] },
      { code: "ENG 3313", title: "Language and Society", cr: 3, req: ["ENG 2311"] },
      { code: "ENG 3314", title: "World Literatures in English", cr: 3, req: ["ENG 2311"] },
      { code: "ENG 4315", title: "Seminar in Literature and Culture", cr: 3, req: ["ENG 3314", { cls: "junior" }] }
    ]
  },
  {
    id: "INS", sch: 15, school: "SHSS",
    name: { en: "International Studies", fr: "Études internationales", ar: "الدراسات الدولية" },
    courses: [
      { code: "INS 2301", title: "Introduction to International Relations", cr: 3, req: ["ENG 1301"] },
      { code: "INS 3302", title: "Comparative Politics", cr: 3, req: ["INS 2301"] },
      { code: "INS 3303", title: "International Political Economy", cr: 3, req: ["INS 2301"] },
      { code: "INS 3304", title: "Diplomacy and Negotiation", cr: 3, req: ["INS 2301"] },
      { code: "INS 4305", title: "Morocco in World Affairs", cr: 3, req: ["INS 3302", { cls: "junior" }] }
    ]
  },
  {
    id: "GSR", sch: 15, school: "SHSS",
    name: { en: "Gender Studies", fr: "Études de genre", ar: "دراسات النوع الاجتماعي" },
    courses: [
      { code: "GSR 2301", title: "Introduction to Gender Studies", cr: 3, req: ["ENG 1301"] },
      { code: "GSR 3302", title: "Gender and Society in North Africa", cr: 3, req: ["GSR 2301"] },
      { code: "GSR 3303", title: "Gender, Media and Representation", cr: 3, req: ["GSR 2301"] },
      { code: "GSR 3304", title: "Women in Science and Engineering", cr: 3, req: ["GSR 2301"] },
      { code: "GSR 4305", title: "Feminist Theory", cr: 3, req: ["GSR 3302", { cls: "junior" }] }
    ]
  },
  {
    id: "AFS", sch: 15, school: "SHSS",
    name: { en: "African Studies", fr: "Études africaines", ar: "الدراسات الإفريقية" },
    courses: [
      { code: "AFS 2301", title: "Introduction to African Studies", cr: 3, req: ["ENG 1301"] },
      { code: "AFS 3302", title: "History of Modern Africa", cr: 3, req: ["AFS 2301"] },
      { code: "AFS 3303", title: "African Economies and Development", cr: 3, req: ["AFS 2301"] },
      { code: "AFS 3304", title: "Literatures of Africa", cr: 3, req: ["AFS 2301"] },
      { code: "AFS 4305", title: "Morocco and Sub-Saharan Africa", cr: 3, req: ["AFS 3302", { cls: "junior" }] }
    ]
  }
];
