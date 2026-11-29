# GoPlan website mockup

Static front-end mockup (no build step). Open `index.html` in a browser.

**Live site:** https://goplan.pages.dev/

- `index.html`: page shell (sign-in screen, top bar, footer)
- `styles.css`: brand colours (from the slides), layout, accessibility modes
- `data.js`: sample degree data: courses, requirements, the student's history, starting plan, university demand numbers
- `i18n.js`: all interface text in English, Arabic (RTL) and French
- `config.js`: Microsoft sign-in settings (client ID, tenant, allowed email domain)
- `students.js`: the test student accounts (48 fictional students: email, name, major, minor, year) for sign-in by email
- `minors.js`: the minors (Business Administration, English, International Studies, Gender Studies, African Studies; sample course lists)
- `exchange.js`, `exchange.css`: exchange partners and their approved courses (sample data), with the text in EN/FR/AR
- `auth.js`: university Microsoft sign-in with MSAL.js (Entra ID)
- `app.js`: views (dashboard, planner, preferences, university view), rule checks, drag and drop

Pages: `#dashboard`, `#planner`, `#preferences`, `#university`. "Sign in with Microsoft" works once `config.js` has a client ID: see `SETUP-MICROSOFT-LOGIN.md`. Test accounts (university emails) always work.
The plan is saved in the browser (localStorage); "Reset demo data" in Preferences restores it.

## Flowchart view (BSCSC)
- `programs/bscsc.js`: the official BSCSC course-sequence chart (layout, box text, tracks, notes). Add a major by adding a file like it.
- `rules.js`: one rules engine for both views (AND / OR / Junior classification / free-text prerequisites, corequisites, aliases, "add prerequisite chain").
- `flowchart.js`, `flowchart.css`: the Flowchart view, pop-up, drag and drop, print. Arrows are generated from prerequisites in `data.js`.
- Switch it off in `config.js` (`GP_FEATURES.flowchart = false`) or limit it to some students (`flowchartUsers`). Test report: `FLOWCHART-TEST-REPORT.md`.

## Majors (CS, EMS, RESE, GE)
- The major comes with the account (a test student's major, or the one chosen in the demo wizard) and can be changed in Preferences. Since v18 a change of major moves the student's record to the new major (see "Switching major or minor" below).
- `majors.js`: the list of majors and which one is active. Loads after all the major files.
- `programs/common.js`: parts every SSE chart prints the same way (General Education, semesters, notes).
- `programs/bsems.js` (EMS, Catalog 2023-2025), `programs/bsrese.js` (RESE, Catalog 2023-2025), `programs/bsge.js` (GE, Catalog 2025-2027): each file holds that major's courses, credits, prerequisites (one per chart arrow), sample student and chart layout.
- To add a major: copy one of those files, change its content, add it to `majors.js` and to the `<script>` list in `index.html`.

## Word document export
- The planner has an **Export** button at the top right (list view and flowchart view, laptop and phone). Import was removed in v18.
- **Export** downloads `GoPlan-degree-plan-<major>-<date>.docx`: student, program (with the minor), totals, then one table per semester (Code | Course | SCH | Status: Completed, In progress, Planned). It opens in Word, LibreOffice and Google Docs. Written by `wordio.js` with no library.

## Intersessions
- Winter intersession (January) after each Fall, and Summer intersession (May) after each Spring. Each is added with its "+" button and holds 1 course (4 SCH at most).

## Demo accounts and profile (v16)
- The current semester is **Fall 2026/2027**. The semester list now starts at Fall 2023 so 3rd and 4th year students have a history.
- Opening the site shows the sign-in screen. Since v18 the main way in is a test student ID (see Version 18). **Create a custom test account** still opens the wizard, which asks, in 4 steps: name, major, academic year (1st to 4th), and whether to generate test data.
- A demo account is temporary and saved only on that device. It stays signed in until **Sign out** in the profile, which deletes it and its plans.
- Test data (`accounts.js`): past courses from the Fall the student started (year 2 = Fall 2025/2026) up to now, with this semester's courses in progress. The courses follow the major's chart and are checked with the same prerequisite rules as the planner.
  - Fall and Spring are full loads: the first semester has at least 10 SCH (13 to 17 in practice) and none goes above 18.
  - About half of the summers have 1 to 3 courses (9 SCH at most).
  - No intersessions and no semesters off.
  - The same account always gets the same courses. Changing major in Preferences generates the history for the new major.
- The profile button (the initial at the right of the top bar) shows the name, major, academic year, first semester, test data and creation date, with **Preferences** and **Sign out**. The Aa button and the Preferences tab were removed. Accessibility options are in Preferences.

## Editable past semesters and the semester cog (v17)
- Past semesters start where the student started (a 2nd year starts in Fall 2025/2026), even without test data. They appear in "Past semesters" as normal semester cards: add courses with "+ Add to" (grouped Completed in / In progress / Plan for) or by dragging, remove with ×. The section opens by itself when nothing has been entered yet.
- The current semester takes courses too (in progress). Undo covers these edits.
- In the list view, each semester has a cog at its top right. It holds the options that used to sit on the card: Take semester off, Internship or exchange, Back to classes, Add winter / summer intersession, Remove intersession.

## Version 18
### Sign in with a university email (test accounts)
- The sign-in screen asks for a **university email**, with no password. Typing just the part before @ works too (`o.benali` = `o.benali@aui.ma`). Examples sit under the field, and **See all test accounts** opens the list with a search (name, email or major).
- Students: the 48 fictional students in `students.js` (12 per major, 3 per academic year, 30 with a minor). Each one's past courses are generated from the email (the same email always gets the same history, checked with the planner's prerequisite rules); students with a minor outside CS also get minor courses. Every email keeps its own plan, major and minor on the device (`goplan-mockup-v2…@<email>`, `goplan-user-<email>`), and signing out keeps them.
- **Faculty and admin** (`config.js`, `GP_STAFF`): h.chakiri@aui.ma, r.akkaoui@aui.ma, n.sheikh@aui.ma, ah.mohammed@aui.ma (faculty) and admin@aui.ma (admin, same access). They open the **University view** (plus Preferences) and have no planner. Add or remove an email there to change who has access.
- **Students can't open the University view**: the link isn't shown, and going to `#university` returns to the dashboard with a short message.
- "Sign in with Microsoft" works the same way once configured: the faculty and admin emails get the University view, other accounts go through the student set-up. **Create a custom test account** (under it) opens the older 4-step demo wizard.
- The page checks access in the browser, and the server (`server.py`, or the function on Cloudflare) also refuses the University data to students (403).

### Minors
- Preferences has a **Minor** section. BSCSC includes a 15 SCH minor (Area 3 of its chart), so a CS student always has one (Business by default, as before). In EMS, RESE and GE a minor is optional and adds 15 SCH to the degree. Business isn't open to EMS students (their Management Science core already holds those courses).
- The minor names come from the AUI catalog; their course lists are **sample data** (Business keeps the courses GoPlan always used). `majors.js` puts the chosen minor's courses into the catalog as the "Minor" category.

### Switching major or minor keeps your record
- Choosing another major or minor in Preferences first shows **what counts**: the new program's categories filled by your completed and in-progress courses, the courses that only count as free electives, the extra credit that no longer counts, how many planned courses stay, the new degree total and the new projected graduation. Confirm to switch.
- Completed and in-progress courses always stay on your record. A course the new catalog doesn't list is kept as an "outside" course (it counts as a free elective). Planned courses the new program lists stay planned; the others go back to the catalog. The rules are sample rules: a real change goes through the Registrar.

### Exchange semesters show the approved courses
- After choosing Bilateral Exchange, ISEP or Planned Educational Leave for a semester, GoPlan shows the **approved courses**: pick the host university, then tick the courses to take abroad. Each row shows the AUI course, the host course and its status (Completed, In progress, Planned, Still needed); courses whose prerequisites won't be met by then are disabled with the reason. The semester's credit limit applies.
- The approved courses go into the exchange semester and count as planned transfer credit; the rules still check prerequisites there, and other courses stay blocked. **Approved courses** on the semester card changes the courses or the host. Partners are AUI exchange partners; the approved-course lists are **sample data**.

### Light and dark mode
- A sun/moon button in the top bar and on the sign-in screen switches between light and dark. Preferences > Appearance offers **Same as device**, **Light** or **Dark**. The choice is applied before the page is drawn, so it doesn't flash. The official flowchart stays white, like the printed chart.

### Smart planning (suggest.js, suggest.css)
- **Plan next semester** (planner header, both views): fills your next Fall or Spring that isn't off with courses you still need and can take then. Every course passes the same rules as the planner (prerequisites, corequisites, Junior standing, when it's offered, the 18 SCH limit), aiming at 15-17 SCH and at least your scholarship minimum. Required courses come first, then the ones that unlock the most later courses, then categories still short of credits (your minor included). An exchange semester only gets that university's approved courses.
- **Auto-plan to graduation**: the same, semester after semester. What you already planned stays where it is; semesters off are skipped.
- Both open a preview first: each course and why, the credits per semester, the projected graduation before and after, and what is still for you to decide (a specialization track, free electives). **Apply** can be undone.
- The catalog's **Suggested** list gives its reason ("Needed for your Business Administration minor", "Approved at Illinois Wesleyan University for Spring 2026/2027").

### A quieter look
- Cards are separated by a hairline border instead of a shadow, with one modest radius; buttons and segmented controls are rounded rectangles (pills stay for status labels); headings are bold rather than black; the projected-graduation card is a solid colour; the sign-in text says plainly what GoPlan does; the dashboard title is the student's name.

### Database (SQLite) and server
- **Run it**: `python server.py` (or `start-goplan.bat` on Windows), then open http://127.0.0.1:8420/. Python 3 only, no packages. The first start creates `data/goplan.db` from `data/schema.sql` + `data/seed.sql`; delete the .db file to start over.
- **In the database**: programs, credit requirements, courses (373), prerequisites as rows (275), aliases, semesters, minors and their courses, exchange partners and approved courses (116), students (400, 25 per major and year), staff (4 faculty + admin), each student's plan (JSON) plus the same plan as rows (`plan_courses`, `plan_terms`), and sign-in sessions. `data/schema.sql` documents every table.
- **Seed**: `node tools/export_seed.js` rebuilds `data/seed.sql` from the catalog files: the 48 listed test students plus 352 more, each with a history and a plan through Spring 2027/2028 checked with the planner's own rules, and 48 semesters off, internships or exchanges in Fall 2027 or Spring 2028.
- **API** (`server.py`): `GET /api/catalog.js` (catalogs, accounts and the signed-in student's plans, read by `db.js`), `POST /api/login` / `/api/logout` (an HttpOnly session cookie), `PUT /api/plan` (every change of a student's plan), `PUT /api/me` (major and minor), `POST /api/plan/reset` (back to the seeded record), `GET /api/university` (course demand and away rates counted with SQL; 403 for students).
- **On Cloudflare** (the live site): Cloudflare Pages serves the app, and the same API runs as a Pages Function (`functions/api/[[path]].js`) on a D1 database (Cloudflare's SQLite) loaded from the same schema and seed. [CLOUDFLARE.md](CLOUDFLARE.md) has the deploy, reset and free-plan details.
- **Without a server** (a static copy) the app still works from its built-in data files, with plans saved in the browser only; `api/catalog.js` is an empty placeholder there.
