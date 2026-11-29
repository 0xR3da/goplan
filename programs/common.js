/* GoPlan: parts shared by every engineering major of the School of Science and Engineering.
   The General Education program (Area 4 on the charts), the semesters, the chart styles and the page-3 notes
   are printed the same way on the BSCSC, BSEMS, BSRESE and BSGE charts, so they are taken from the BSCSC
   files (data.js and programs/bscsc.js) instead of being copied four times. Loads after those two files. */
window.GP_COMMON = (function () {
  const CS = window.GP_DATA, P = window.GP_PROGRAMS.BSCSC;
  const copy = x => JSON.parse(JSON.stringify(x));
  // GenEd courses (and COM 2403, needed by COM 2327) with their prerequisites, exactly as on the CS chart
  const gened = () => CS.courses.filter(c => c.cat === "hum" || c.code === "COM 2403").map(c => ({ ...copy(c) }));
  // GenEd boxes, moved to where each chart prints them: pos = { boxId: { col, y, h, ... } }
  const genedBoxes = (pos = {}) => P.boxes.filter(b => b.style === "gened").map(b => ({ ...copy(b), ...(pos[b.id] || {}) }));
  const styles = extra => ({ ...copy(P.styles), ...extra });
  // Page-3 notes: everything up to (4) is the same on all four charts
  const notes = () => copy(P.notes.filter(n => !["****", "^"].includes(n.mark)));
  return {
    gened, genedBoxes, styles, notes,
    terms: () => copy(CS.terms),
    edgeLabels: () => copy(P.edgeLabels),
    extraLinks: () => copy(P.extraLinks),
    printedAs: () => copy(P.printedAs),
    semesters: () => copy(P.semesters),
    colX: P.colX.slice(), colW: P.colW,
    arrowKey: () => copy(P.arrowKey),
    summerNote: P.summerNote,
    away: () => copy(CS.away),
    // Placeholder entries for boxes the chart leaves open (free electives, thematic area courses)
    placeholder: (code, title, cat, cr = 3) => ({ code, title, cr, cat, placeholder: true })
  };
})();
