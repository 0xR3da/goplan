# Planner tests: flowchart view and planner upgrade

Last run on 27 November 2026 in Chromium (desktop 1440x1000 and iPhone 13), demo account, fresh demo data.
Result: 96 of 96 checks passed. Checks 1 to 9 of the flowchart brief are the first rows; the semester-off, intersession, past-semester, sidebar-only catalog and 3-per-row board checks are at the end.

| # | Check | Result | What the app showed |
|---|---|---|---|
| 1 | 1 all prereqs completed -> next semester Fall 2026/2027 | Pass | Add CSC 3323 Analysis of Algorithms to your next semester, Fall 2026/2027? |
| 2 | 2/4 prereq planned next semester -> semester after (Spring 2026/2027) with reason | Pass | Add CSC 3315 Languages and Compilers to Spring 2026/2027? / Suggested for Spring 2026/2027 because CSC 2306 must be completed first. |
| 3 | 3 pick Fall 2026/2027 -> inline error + Add disabled + earliest button | Pass | This course requires CSC 2306, which is planned for Fall 2026/2027. It can't be taken in Fall 2026/2027. The earliest available semester is Spring 2026/2027. Use earliest available semester |
| 4 | 3b blocked semester is shown greyed with a reason (not hidden) | Pass | Needs CSC 2306 first |
| 5 | 3c "Use earliest available semester" fixes it | Pass | Add CSC 3315 Languages and Compilers to Spring 2026/2027? |
| 6 | 5 OR prerequisite (CSC 3308 or CSC 3309) satisfied by either; old code CSC 4301 resolves to CSC 3309 | Pass | {"a":true,"b":true,"c":false,"cb":"any:CSC 3308/CSC 3309","d":true} |
| 7 | 6a Junior-classification course defaults past the semester where earned SCH < 60 | Pass | Add LIT 3370 Aesthetics to Fall 2027/2028? / Suggested for Fall 2027/2028 because you need Junior classification (60 earned SCH) first. / earned before Spring 26/27=57 |
| 8 | 6b picking Spring 2026/2027 is blocked (Junior classification) | Pass | This course requires Junior classification (60 earned SCH). By Spring 2026/2027 you will have 57 SCH. The earliest available semester is Fall 2027/2028. Use earliest available semester |
| 9 | 7a prereq not in plan -> "Add the prerequisite first" offered | Pass | CSC 2305 isn't in your plan yet.This course can't be scheduled until CSC 2305 is planned. |
| 10 | 7b chain shown for confirmation before anything is added | Pass | CSC 2305 Computer Organization and Architecture Fall 2027/2028CSC 3371 Computer Communications and Networks Spring 2027/2028 |
| 11 | 7c confirming adds the chain in the earliest valid semesters | Pass | {"f27":["CSC 3351","MGT 3301","CSC 2305"],"s28":["CSC 3371"]} |
| 12 | Undo restores the plan | Pass |  |
| 13 | Redo re-applies it | Pass |  |
| 14 | 8 semester over the credit limit shows the warning (soft, Add still enabled) | Pass | This brings Spring 2026/2027 to 19 SCH, over the 18 SCH limit for that term. The planner will flag it as a warning. |
| 15 | 9a add in flowchart -> appears in list view immediately; box shows Planned; toast with total + Undo | Pass | CSC 3323 added to Fall 2026/2027. Fall 2026/2027 now has 19 SCH.Undo / badge=Fall 26/27 |
| 16 | Catalog sidebar opens from the side button | Pass |  |
| 17 | Esc closes the catalog sidebar | Pass |  |
| 18 | 9b add in list view -> flowchart box shows it planned | Pass | CSC 3374 Advanced and Distributed Programming Paradigms. Planned (Fall 2028/2029) |
| 19 | Drag CSC 3315 onto Spring 2026/2027 runs the same checks (19 SCH -> pop-up with the limit warning) | Pass | {"s27":["PHY 1402","MTH 3301","CSC 3324","CSC 3326","EGR 2302"],"modal":true,"q":"Add CSC 3315 Languages and Compilers to Spring 2026/2027?"} |
| 20 | Drag onto a blocked semester opens the pop-up with the error, nothing added | Pass | This course requires CSC 2306, which is planned for Fall 2026/2027. It can't be |
| 21 | Specialization: clicking a box shows the 5 tracks; picking AI fills the boxes | Pass | Specialization Course 1CSC 3309 Introduction to Artificial Intelligence / Specialization Course 2CSC 3347 Machine Learning and Data Mining / SpecializationCourse 3 |
| 22 | Specialization Course 3 opens the elective picker (CSC 3310, 3311, 3348) | Pass | CSC 3310,CSC 3311,CSC 3348 |
| 23 | Hover highlights requires and unlocks | Pass | {"up":["mth1304","csc1401","csc2302"],"down":6} |
| 24 | Completed course opens a read-only panel | Pass |  |
| 25 | Planned course offers Move and Remove | Pass |  |
| 26 | Removing a course others depend on warns and lists them first | Pass | This would break courses that depend on it: CSC 3324 (Spring 2026/2027), CSC 3326 (Spring 2026/2027) |
| 27 | Keyboard: Enter opens the pop-up (focus inside a dialog), Esc closes and returns focus | Pass | dialog csc3323 |
| 28 | Reset to official sequence places courses by chart semester (Sem 4 = Spring 26/27, Sem 5 = Fall 27/28, Sem 6 = Spring 27/28) | Pass | {"s27":["MTH 3301","PHY 1402","EGR 2302","ACC 2301","HUM 2305"],"f27":["CSC 3315","CSC 3323","CSC 3324","CSC 2305","MGT 3301"],"s28":["CSC 3351","CSC 3326","CSC 3309"]} |
| 29 | List view still renders, with the shared rules (warning for CSC 3351 before CSC 2305) | Pass | Plan warningsFall 2026/2027 has 19 credits. The limit is 18 per term.Fall 2027/2028 has 6 credits, below your scholarship's 12-credit minimu |
| 30 | Feature flag off: no switch, list view as before | Pass |  |
| 31 | Semesters: 3 per row, scroll vertically | Pass | {"disp":"grid","cols":3,"oy":"auto","row1":true,"wrap":true,"scrolls":true} |
| 31b | Catalog opens only from the side tab | Pass | {"tabs":1,"toggles":0,"inline":false} |
| 32 | Intersession hidden until added; "+" shown after Fall (I27 stays because it has a course) | Pass |  |
| 33 | "+" asks first, then adds Intersession 2027/2028 | Pass | Add Intersession 2027/2028? |
| 34 | Past semesters list each term and its courses | Pass | Fall 2025/2026: 7, Spring 2025/2026: 6 |
| 35 | Semester off: asks, then moves that semester and the later ones one semester later | Pass | {"off":["S27"],"s27":[],"f27":["PHY 1402","MTH 3301","CSC 3324","CSC 3326","EGR 2302"],"s28":["CSC 3351","MGT 3301"],"grad":"Spring 2030"} / Take Spring 2026/2027 off?× You have 5 courses planned in Spring 2026/2 |
| 36 | The off semester shows as "Semester off" and accepts no drops | Pass |  |
| 37 | Flowchart respects it: Spring 2026/2027 is greyed "Semester off" in the pop-up and in the term strip | Pass | Spring 2026/20270 SCHSemester off |
| 38 | Undo brings back the plan from before the semester off | Pass |  |
| 39 | No script errors | Pass |  |

Also checked: print/PDF puts the chart on one landscape page, then the specializations (page 2) and notes (page 3); the pop-up and the semester list go full-screen on a phone; EN/FR/AR switch without errors; with ?flowchart=0 the planner shows no view switch.

## Internship and exchange (added 2026-11-27)

| # | Check | Result | Detail |
|---|---|---|---|
| E1 | Fall/Spring terms offer "Internship or exchange" | Pass |  |
| E2 | First choice: Internship / Exchange | Pass | Internship,Exchange |
| E3 | Exchange shows the 3 AUI options with their pictures | Pass | Bilateral Exchange:true,ISEP Exchange:true,Planned Educational Leave:true |
| E4 | ISEP on Spring 2026/2027: plan moves one semester later | Pass | {"off":["S27"],"away":{"S27":"isep"},"s27":[],"f27":["PHY 1402","MTH 3301","CSC 3324","CSC 3326","EGR 2302"]} / You have 5 courses planned in Spring 2026/2027.  |
| E5 | Term card shows ISEP Exchange with its picture | Pass | {"cls":"term spring off away","pill":"ISEP Exchange","img":true} |
| E6 | "Back to a regular semester" clears it | Pass |  |
| E7 | Undo restores the exchange semester | Pass |  |
| E8 | Undo again restores the plan from before | Pass |  |
| E9 | Summer offers Internship only and marks it | Pass | Internship |
| E10 | Flowchart term strip shows "Internship" | Pass | Summer 2026/2027Internship |
| E11 | Saved after reload | Pass |  |
| E12 | No script errors | Pass |  |

## Warnings button, scholarship pop-up, university rates, Go Campus colours (added 2026-11-27)

The earlier check "List view still renders" now reads the warnings from the top-bar button.

| # | Check | Result | Detail |
|---|---|---|---|
| G1 | "Mark your progress" is gone from the dashboard | Pass |  |
| G2 | Plan warnings is a button in the top bar, next to the languages | Pass | {"next":true,"txt":"Plan warnings2","inTop":true} |
| G3 | No warnings card on the dashboard | Pass |  |
| G4 | The button opens the warnings list | Pass | {"items":2,"focus":true} |
| G5 | Esc closes it and focus returns to the button | Pass |  |
| G6 | Study pace is gone from the planner and preferences | Pass |  |
| G7 | No warnings panel at the bottom of the planner | Pass |  |
| G8 | No pop-up on load for existing scholarship warnings | Pass |  |
| G9 | Making a semester go under the scholarship minimum shows a pop-up | Pass | Scholarship minimumFall 2026/2027 has 10 credits, below your scholarship's 12-credit minimum. / scholarship=12 |
| G10 | The scholarship warning is also in Plan warnings | Pass |  |
| G11 | Still visible at 1.5 s | Pass |  |
| G12 | Gone after 3 s | Pass |  |
| G13 | Not shown again for the same semester | Pass |  |
| G14 | Switching language does not re-trigger it | Pass |  |
| G15 | Students without a scholarship get no pop-up | Pass |  |
| G16 | University view shows semester-off, exchange and internship rates | Pass | Fall 2027/2028: Semester off 3.4%, Exchange 7.5%, Internship 1.7% // Spring 2027/2028: Semester off 2.8%, Exchange 10.3%, Internship 2.5% |
| G17 | Exchange is split into the 3 options with their pictures | Pass |  |
| G18 | Go Campus colours: green top bar | Pass | {"top":"rgb(35, 133, 58)","btn":"999px"} |
| G19 | Phone: warnings button fits, no sideways scroll | Pass |  |
| G20 | No script errors | Pass |  |

## Phone version (iPhone 13 size, added 2026-11-27)

| # | Check | Result | Detail |
|---|---|---|---|
| P1 | Sign-in page fits the phone | Pass |  |
| P2 | Bottom tab bar with 4 tabs and icons | Pass | {"fixed":"fixed","bottom":0,"tabs":4,"labels":["Dashboard","Planner","Preferences","University view"]} |
| P3 | Top bar is one compact row | Pass | height 56 |
| P4 | Tab dashboard opens and fits | Pass |  |
| P5 | Tab planner opens and fits | Pass |  |
| P6 | Tab preferences opens and fits | Pass |  |
| P7 | Tab university opens and fits | Pass |  |
| P8 | Planner shows 2 semesters per row | Pass | {"cols":2,"sameRow":true,"next":true} |
| P9 | Plan warnings opens on the phone | Pass |  |
| P10 | Course catalog opens full screen | Pass | {"open":true,"w":390,"x":0} |
| P11 | Adding a course from the catalog works | Pass | CSC 3308 |
| P12 | Removing a course works | Pass |  |
| P13 | Undo works | Pass |  |
| P14 | Past semesters open | Pass |  |
| P15 | Intersession "+" works | Pass |  |
| P16 | Semester off works | Pass |  |
| P17 | Exchange (Bilateral) works | Pass |  |
| P18 | Flowchart view opens and fits | Pass |  |
| P19 | Flowchart pop-up opens full screen on the phone | Pass | {"w":390,"h":"CSC 3323 Analysis of Algorithms"} |
| P20 | Adding from the flowchart works | Pass |  |
| P21 | Arabic (right to left) fits | Pass |  |
| P22 | French fits | Pass |  |
| P23 | Accessibility menu fits on screen | Pass |  |
| P24 | No script errors | Pass |  |

## Majors: CS, EMS, RESE, GE (all pass)
Run on laptop (1440x900) and phone (iPhone 13).
- First open asks for the major; all 4 can be picked; not asked again; changeable in Preferences.
- Each major shows its own dashboard categories, plan, catalog and official chart (47 boxes each, arrows generated from the chart's prerequisites, no empty arrows).
- EMS: Management Science core counted separately; ¤ equivalences (e.g. MGT 3301 = EGR 3391); EGR 4393 needs EGR 3391. Flowchart has no specialization button.
- RESE: the 3 Renewable Energy Elective boxes take courses from the chart's elective list; RES 3321 needs EGR 3302.
- GE (2025-2027): the 6 thematic areas work like specializations; Manufacturing and Logistics fills the 4 boxes with its required courses; Mechanical Engineering takes its 2 required courses, then electives; thematic courses count as "Engineering Thematic Area".
- A plan made in one major is kept after switching to another and back.
- CS regression: earlier suites rerun after the change: 108 of 108 pass.

## Tuition removed (all pass)
- Preferences no longer has the tuition setting, and the "extra semester costs about ..." lines are gone from the dashboard, planner and warnings (they used that setting). Checked on laptop and phone: 6 of 6.
- Full rerun: 136 of 136 pass.

## Major question on every visit (all pass)
- The site asks "What is your major?" each time it is opened (once per visit, not again on reload). Returning visitors see their last major highlighted; one tap continues.
- Script and style links carry a version (?v=13) so phones and laptops load the newest files instead of an old cached copy.
- Full rerun: 152 of 152 pass (laptop and phone).
