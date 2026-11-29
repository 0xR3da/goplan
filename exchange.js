/* GoPlan study abroad. Host course codes, titles and equivalencies are sample demo data. */
(function () {
  function partner(id, name, city, country, lang, courses) {
    return { id, name, city, country, lang, courses: courses.map(([code, host]) => ({ code, host })) };
  }

  window.GP_EXCHANGE = { programs: {
    bilateral: [
      partner("iwu", "Illinois Wesleyan University", "Bloomington", "USA", "en", [
        ["COM 1301", "COMM 110 Public Speaking"],
        ["HUM 2305", "HUM 210 Humanities Seminar"],
        ["PSY 1301", "PSYC 100 General Psychology"],
        ["ART 1305", "ART 105 Art Appreciation"],
        ["HIS 1301", "HIST 101 World History"],
        ["MTH 2320", "MATH 205 Linear Algebra"],
        ["MTH 3301", "MATH 325 Probability and Statistics"],
        ["CHE 1401", "CHEM 101 General Chemistry I"],
        ["CSC 3326", "CS 310 Database Systems"],
        ["CSC 3323", "CS 305 Analysis of Algorithms"],
        ["CSC 4308", "CS 345 Cybersecurity"],
        ["EGR 3392", "MATH 330 Operations Research"],
        ["RES 3321", "PHYS 260 Energy and Efficiency"],
        ["EGR 3304", "PHYS 270 Materials Science"]
      ]),
      partner("acadia", "Acadia University", "Wolfville", "Canada", "en", [
        ["ENG 2303", "ENGL 2033 Technical Writing"],
        ["SOC 1301", "SOCI 1003 Introduction to Sociology"],
        ["LIT 2301", "ENGL 1403 Introduction to Literature"],
        ["PHI 2301", "PHIL 1013 Introduction to Philosophy"],
        ["MTH 2320", "MATH 2233 Linear Algebra"],
        ["PHY 1402", "PHYS 1123 Introductory Physics II"],
        ["CSC 3326", "COMP 3413 Database Systems"],
        ["CSC 3371", "COMP 3203 Computer Networks"],
        ["EGR 2391", "BUSI 2103 Financial Accounting"],
        ["RES 4315", "ENVS 3013 Solar and Wind Energy"],
        ["EGR 3331", "APSC 2153 Digital Design"]
      ]),
      partner("apu", "Ritsumeikan Asia Pacific University", "Beppu", "Japan", "en/ja", [
        ["COM 1301", "COM 110 Oral Communication"],
        ["HUM 2305", "APS 210 Society and Culture"],
        ["ECO 1300", "ECON 101 Introduction to Economics"],
        ["SOC 1301", "SOC 105 Introduction to Sociology"],
        ["MTH 2320", "MATH 210 Linear Algebra"],
        ["MTH 3301", "STAT 211 Applied Statistics"],
        ["CSC 3309", "DS 310 Introduction to Artificial Intelligence"],
        ["CSC 3347", "DS 320 Machine Learning"],
        ["EGR 3391", "MGT 201 Principles of Management"],
        ["RES 4325", "SUS 310 Renewable Energy and Sustainability"],
        ["EGR 4333", "DS 315 Numerical Methods"]
      ]),
      partner("tsukuba", "University of Tsukuba", "Tsukuba", "Japan", "en/ja", [
        ["HUM 2305", "HUM 210 Comparative Culture"],
        ["PHI 2301", "PHIL 220 Introduction to Ethics"],
        ["HIS 1301", "HIST 215 Global History"],
        ["MTH 2320", "MATH 211 Linear Algebra"],
        ["PHY 1402", "PHYS 202 Physics II"],
        ["CHE 1401", "CHEM 110 General Chemistry"],
        ["CSC 3323", "CS 301 Design and Analysis of Algorithms"],
        ["CSC 3347", "CS 340 Machine Learning and Data Mining"],
        ["EGR 4393", "MGT 340 Production and Operations Management"],
        ["RES 3301", "ENGR 340 Energy Conversion and Storage"],
        ["EGR 3316", "ENGR 350 Control Systems"]
      ]),
      partner("mercer", "Mercer University", "Macon", "USA", "en", [
        ["COM 1301", "COM 210 Public Speaking"],
        ["ART 1305", "ART 115 Art Appreciation"],
        ["LIT 2301", "ENG 225 World Literature"],
        ["ENG 2303", "TCO 341 Technical Communication"],
        ["MTH 3301", "MAT 320 Probability and Statistics"],
        ["CHE 1401", "CHM 111 General Chemistry I"],
        ["CSC 3326", "CSC 330 Database Systems"],
        ["CSC 3371", "CSC 340 Computer Networks"],
        ["EGR 4392", "EGR 405 Engineering Project Management"],
        ["RES 4323", "ECE 445 Electric Power Systems"],
        ["EGR 2412", "MAE 250 Mechanics of Materials"]
      ]),
      partner("willamette", "Willamette University", "Salem", "USA", "en", [
        ["PSY 1301", "PSYC 100 Introduction to Psychology"],
        ["ART 1305", "ARTH 114 Introduction to Art History"],
        ["HIS 1301", "HIST 125 World History"],
        ["PHI 2301", "PHIL 140 Introduction to Philosophy"],
        ["MTH 2320", "MATH 251 Linear Algebra"],
        ["PHY 1402", "PHYS 222 General Physics II"],
        ["CSC 3323", "CS 351 Algorithms"],
        ["CSC 3309", "CS 355 Artificial Intelligence"],
        ["EGR 4395", "BUS 340 Management Information Systems"],
        ["RES 4325", "ENVS 330 Renewable Energy and Society"],
        ["EGR 4333", "MATH 355 Numerical Analysis"]
      ])
    ],
    isep: [
      partner("kent-state", "Kent State University", "Kent", "USA", "en", [
        ["COM 1301", "COMM 15000 Introduction to Human Communication"],
        ["PSY 1301", "PSYC 11762 General Psychology"],
        ["HIS 1301", "HIST 11050 World History"],
        ["ENG 2303", "ENG 20002 Introduction to Technical Writing"],
        ["MTH 2320", "MATH 21001 Linear Algebra"],
        ["PHY 1402", "PHY 23102 General University Physics II"],
        ["CSC 3326", "CS 43005 Database Systems"],
        ["CSC 4308", "CS 43203 Introduction to Cybersecurity"],
        ["EGR 3391", "MGMT 24163 Principles of Management"],
        ["RES 4325", "ENGT 33010 Renewable Energy Technologies"],
        ["EGR 3328", "ENGT 33012 Embedded Systems"]
      ]),
      partner("ut-tyler", "The University of Texas at Tyler", "Tyler", "USA", "en", [
        ["HUM 2305", "HUMA 1301 Introduction to Humanities"],
        ["SOC 1301", "SOCI 1301 Introduction to Sociology"],
        ["ECO 1300", "ECON 2301 Principles of Macroeconomics"],
        ["ART 1305", "ART 1301 Art Appreciation"],
        ["MTH 3301", "MATH 3312 Engineering Statistics"],
        ["CHE 1401", "CHEM 1311 General Chemistry I with Lab"],
        ["CSC 3323", "COSC 3355 Analysis of Algorithms"],
        ["CSC 3371", "COSC 4336 Computer Networks"],
        ["EGR 4392", "ENGR 4301 Project Management"],
        ["RES 4323", "EENG 4313 Power Systems"],
        ["EGR 3401", "MENG 3310 Fluid Mechanics"]
      ]),
      partner("kennesaw-state", "Kennesaw State University", "Kennesaw", "USA", "en", [
        ["COM 1301", "COM 2129 Public Speaking"],
        ["LIT 2301", "ENGL 2110 World Literature"],
        ["PHI 2301", "PHIL 2010 Introduction to Philosophy"],
        ["ENG 2303", "TCOM 2010 Technical Writing"],
        ["MTH 2320", "MATH 3260 Linear Algebra"],
        ["PHY 1402", "PHYS 2212 Principles of Physics II with Lab"],
        ["CSC 3326", "CS 3410 Database Systems"],
        ["CSC 3347", "CS 4622 Machine Learning"],
        ["EGR 4393", "ISYE 3400 Operations Management"],
        ["RES 4315", "EE 4450 Solar and Wind Power"],
        ["EGR 3320", "MTRE 4100 Industrial Robotics"]
      ])
    ],
    pel: [
      partner("your-choice", "A university of your choice", "", "", "", [
        ["COM 1301", "COMM 101 Public Speaking"],
        ["HUM 2305", "HUM 201 Introduction to Humanities"],
        ["PSY 1301", "PSYC 101 General Psychology"],
        ["ECO 1300", "ECON 101 Introduction to Economics"],
        ["ENG 2303", "ENG 230 Technical Writing"],
        ["MTH 2320", "MATH 220 Linear Algebra"],
        ["MTH 3301", "MATH 310 Probability and Statistics"],
        ["PHY 1402", "PHYS 202 Physics II with Lab"],
        ["CHE 1401", "CHEM 101 General Chemistry I with Lab"],
        ["CSC 3326", "CS 310 Database Systems"],
        ["CSC 3371", "CS 320 Computer Networks"],
        ["EGR 2391", "ACCT 210 Financial Accounting"],
        ["RES 4325", "ENGR 310 Renewable Energy and Sustainability"],
        ["EGR 3304", "ENGR 320 Materials Science"]
      ])
    ]
  } };
  // With the server, the partners and their approved courses come from its database (db.js leaves GP_DB)
  if (window.GP_DB && window.GP_DB.source === "sqlite" && window.GP_DB.exchange) window.GP_EXCHANGE = window.GP_DB.exchange;

  const strings = {
    en: {
      exApproved: "Approved courses", exPartner: "Host university", exChoose: "Choose a university",
      exSample: "Sample list for the demo. The Office of International Programs keeps the official list.",
      exPelPartner: "A university of your choice", exPelHint: "Choose an accredited university and get your courses approved in advance.",
      exUS: "USA", exCanada: "Canada", exJapan: "Japan", exLocation: "{city}, {country}",
      exNeeded: "Still needed", exPlanned: "Planned in {t}", exHostCourse: "Host course", exSCH: "{n} SCH", exTotal: "{n} / {max} SCH selected",
      exLimit: "You can plan up to {max} SCH for this exchange.",
      exFull: "Over the SCH limit", exNotApproved: "This course isn't approved for your exchange in {t}.",
      exNoCourses: "This university has no sample courses for your major.",
      exDrops: "These courses will go back to the catalog if you save: {codes}.",
      exMoveBody: "Choose what to do with the other courses in {t}. You can shift them and your later Fall and Spring plan one semester later, or return them to the catalog.",
      exSave: "Save exchange", exSaved: "Your exchange courses are saved for {t}.",
      exKeepOnReset: "Your approved exchange courses will stay in their exchange semesters.",
      kNote_ex: "Your approved courses count as planned transfer credit."
    },
    fr: {
      exApproved: "Cours approuvés", exPartner: "Université d’accueil", exChoose: "Choisissez une université",
      exSample: "Liste d’exemple. Le Bureau des programmes internationaux tient la liste officielle.",
      exPelPartner: "Une université de votre choix", exPelHint: "Choisissez une université accréditée et faites approuver vos cours à l’avance.",
      exUS: "États-Unis", exCanada: "Canada", exJapan: "Japon", exLocation: "{city}, {country}",
      exNeeded: "À suivre", exPlanned: "Prévu en {t}", exHostCourse: "Cours à l’étranger", exSCH: "{n} crédits", exTotal: "{n} / {max} crédits sélectionnés",
      exLimit: "Vous pouvez prévoir jusqu’à {max} crédits pour cet échange.",
      exFull: "Limite de crédits dépassée", exNotApproved: "Ce cours n’est pas approuvé pour votre échange en {t}.",
      exNoCourses: "Cette université ne propose aucun cours d’exemple pour votre filière.",
      exDrops: "Si vous enregistrez, ces cours retourneront au catalogue : {codes}.",
      exMoveBody: "Choisissez quoi faire des autres cours de {t}. Vous pouvez les décaler d’un semestre avec votre plan des semestres suivants, ou les remettre au catalogue.",
      exSave: "Enregistrer l’échange", exSaved: "Vos cours d’échange sont enregistrés pour {t}.",
      exKeepOnReset: "Vos cours d’échange approuvés resteront dans leurs semestres d’échange.",
      kNote_ex: "Vos cours approuvés comptent comme crédits de transfert prévus."
    },
    ar: {
      exApproved: "المقررات المعتمدة", exPartner: "الجامعة المضيفة", exChoose: "اختر جامعة",
      exSample: "هذه قائمة تجريبية. يحتفظ مكتب البرامج الدولية بالقائمة الرسمية.",
      exPelPartner: "جامعة من اختيارك", exPelHint: "اختر جامعة معتمدة واحصل على موافقة مسبقة على مقرراتك.",
      exUS: "الولايات المتحدة", exCanada: "كندا", exJapan: "اليابان", exLocation: "{city}، {country}",
      exNeeded: "متبقٍّ", exPlanned: "مخطط في {t}", exHostCourse: "المقرر في الجامعة المضيفة", exSCH: "{n} ساعة معتمدة", exTotal: "{n} من أصل {max} ساعة معتمدة مختارة",
      exLimit: "يمكنك التخطيط لما يصل إلى {max} ساعة معتمدة في هذا التبادل.",
      exFull: "تجاوز الحد الأقصى للساعات", exNotApproved: "هذا المقرر غير معتمد لتبادلك في فصل {t}.",
      exNoCourses: "لا توجد مقررات تجريبية لتخصصك في هذه الجامعة.",
      exDrops: "ستعود هذه المقررات إلى الدليل إذا حفظت التغييرات: {codes}.",
      exMoveBody: "اختر ما تفعله بالمقررات الأخرى في فصل {t}. يمكنك تأجيلها مع خطتك للفصول الخريفية والربيعية التالية فصلاً واحداً، أو إعادتها إلى الدليل.",
      exSave: "احفظ التبادل", exSaved: "تم حفظ مقررات تبادلك لفصل {t}.",
      exKeepOnReset: "ستبقى مقررات التبادل المعتمدة في فصول التبادل.",
      kNote_ex: "تُحتسب مقرراتك المعتمدة ضمن الساعات المخطط لمعادلتها."
    }
  };
  Object.entries(strings).forEach(([lang, entries]) => Object.assign(window.GP_I18N[lang], entries));
})();
