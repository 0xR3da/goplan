/* GoPlan: export the degree plan as a Word document (.docx). No libraries.
   Export writes a real .docx (a zip of WordprocessingML files): a header, then one heading and one table
   per semester (Code | Course | SCH | Status). It opens in Word, LibreOffice and Google Docs.
   (Word import was removed in v18: the planner only exports.) */
(function () {
  const G = () => window.GoPlan;
  const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";

  /* ---------- Zip (stored, no compression) ---------- */
  const CRC = (() => { const tb = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; tb[n] = c >>> 0; } return tb; })();
  const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zip(files) {
    const enc = new TextEncoder(), parts = [], central = []; let off = 0;
    const d = new Date(), time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    for (const [name, text] of files) {
      const nb = enc.encode(name), data = enc.encode(text), crc = crc32(data);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint16(10, time, true); h.setUint16(12, date, true); h.setUint32(14, crc, true);
      h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nb.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), nb, data);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
      c.setUint16(12, time, true); c.setUint16(14, date, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true);
      c.setUint16(28, nb.length, true); c.setUint32(42, off, true);
      central.push(new Uint8Array(c.buffer), nb);
      off += 30 + nb.length + data.length;
    }
    const csize = central.reduce((x, b) => x + b.length, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csize, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...central, new Uint8Array(e.buffer)], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
  }
  /* ---------- Export ---------- */
  const x = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const GREEN = "23853A";
  function exportDoc() {
    const g = G(), S = g.S, D = g.D, t = g.t, rtl = S.lang === "ar";
    const rpr = (o = {}) => `<w:rPr>${o.b ? "<w:b/>" : ""}${o.color ? `<w:color w:val="${o.color}"/>` : ""}${o.sz ? `<w:sz w:val="${o.sz}"/><w:szCs w:val="${o.sz}"/>` : ""}${rtl ? "<w:rtl/>" : ""}</w:rPr>`;
    const para = (text, o = {}) => `<w:p><w:pPr>${o.style ? `<w:pStyle w:val="${o.style}"/>` : ""}${rtl ? "<w:bidi/>" : ""}<w:spacing w:before="${o.before || 0}" w:after="${o.after == null ? 120 : o.after}"/>${o.keep ? "<w:keepNext/>" : ""}</w:pPr><w:r>${rpr(o)}<w:t xml:space="preserve">${x(text)}</w:t></w:r></w:p>`;
    const W0 = [1500, 5900, 900, 1600];
    const cell = (text, w, o = {}) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${o.fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${o.fill}"/>` : ""}</w:tcPr>${para(text, { ...o, after: 0 })}</w:tc>`;
    const row = (cells, o = {}) => `<w:tr>${o.head ? "<w:trPr><w:tblHeader/></w:trPr>" : ""}${cells.map((c, i) => cell(c, W0[i], o)).join("")}</w:tr>`;
    const table = rows => `<w:tbl><w:tblPr><w:tblW w:w="9900" w:type="dxa"/>${rtl ? "<w:bidiVisual/>" : ""}<w:tblBorders>${["top", "left", "bottom", "right", "insideH", "insideV"].map(s => `<w:${s} w:val="single" w:sz="4" w:space="0" w:color="BFCFC3"/>`).join("")}</w:tblBorders><w:tblCellMar><w:top w:w="40" w:type="dxa"/><w:left w:w="90" w:type="dxa"/><w:bottom w:w="40" w:type="dxa"/><w:right w:w="90" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${W0.map(w => `<w:gridCol w:w="${w}"/>`).join("")}</w:tblGrid>${rows.join("")}</w:tbl>`;
    const head = row([t("wd_code"), t("wd_course"), t("wd_sch"), t("wd_status")], { head: true, b: true, fill: "E6F2E8" });
    const crs = c => (g.byCode[c] || { cr: 0 }).cr;
    const body = [];
    const mj = g.MAJORS.find(m => m.id === g.MAJOR) || { id: g.MAJOR, degree: g.MAJOR }, major = g.degreeName ? g.degreeName(mj) : mj.degree;
    const name = g.firstName();
    body.push(para("GoPlan · " + t("wd_title"), { style: "Title", b: true, sz: 40, color: GREEN, after: 80 }));
    body.push(para(`${t("wd_student")}: ${name}`, { after: 40 }));
    const mn = (window.GP_MINORS || []).find(m => m.id === window.GP_MINOR);
    body.push(para(`${t("wd_program")}: ${major}${mn ? ` · ${t("pf_minor")}: ${mn.name[S.lang] || mn.name.en}` : ""}`, { after: 40 }));
    body.push(para(t("wd_date", { d: new Date().toLocaleDateString(t("locale"), { year: "numeric", month: "long", day: "numeric" }) }), { color: "5F6B63", after: 120 }));
    const doneCr = Object.keys(S.done).reduce((a, c) => a + crs(c), 0), nowCr = S.inprog.reduce((a, c) => a + crs(c), 0);
    const planCr = Object.entries(S.plan).filter(([id]) => g.termById[id] && g.isFuture(id)).reduce((a, [, cs]) => a + cs.reduce((b, c) => b + crs(c), 0), 0);
    const total = Object.values(D.requirements).reduce((a, b) => a + b, 0);
    body.push(para(t("wd_summary", { a: doneCr, b: nowCr, c: planCr, n: total }), { b: true, after: 120 }));
    body.push(para(t("wd_editNote"), { color: "5F6B63", sz: 18, after: 240 }));
    const section = (title, codes, status, note) => {
      const cr = codes.reduce((a, c) => a + crs(c), 0);
      body.push(para(title, { style: "Heading2", b: true, sz: 28, color: GREEN, before: 240, after: 80, keep: true }));
      if (note) body.push(para(note, { color: "8A5A00", after: 80, keep: true }));
      const rows = codes.map(c => row([c, (g.byCode[c] || { title: "" }).title, String(crs(c)), status]));
      if (!codes.length && !note) rows.push(row(["", t("wd_none"), "", ""]));
      if (rows.length) body.push(table([head, ...rows, ...(codes.length ? [row(["", t("wd_total"), String(cr), ""], { b: true })] : [])]));
    };
    const ids = g.D.terms.map(q => q.id);
    const CURID = ids[g.CUR];
    for (const id of ids.slice(0, g.CUR)) { const cs = Object.keys(S.done).filter(c => S.done[c] === id); if (cs.length) section(g.termName(id), cs, t("wd_done")); }
    const marked = Object.keys(S.done).filter(c => S.done[c] === "X" || !g.termById[S.done[c]] || g.termById[S.done[c]].i >= g.CUR);
    if (marked.length) section(t("markedDone"), marked, t("wd_done"));
    section(g.termName(CURID), S.inprog, t("wd_now"));
    const future = ids.filter(id => g.isFuture(id) && (g.BOARD.includes(id) && g.termVisible(id) || (S.plan[id] || []).length));
    for (const id of future) section(g.termName(id), S.plan[id] || [], t("wd_planned"), g.isOff(id) ? g.offLabel(id) : "");
    const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="${W}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>${body.join("")}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1000" w:bottom="1134" w:left="1000" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`;
    const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="${W}"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Arial" w:eastAsia="Calibri"/><w:sz w:val="21"/><w:szCs w:val="21"/><w:lang w:val="${S.lang === "fr" ? "fr-FR" : "en-US"}" w:bidi="ar-MA"/></w:rPr></w:rPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/></w:style>
<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:outlineLvl w:val="1"/></w:pPr></w:style></w:styles>`;
    const files = [
      ["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`],
      ["_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`],
      ["word/_rels/document.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
      ["word/document.xml", doc],
      ["word/styles.xml", styles],
      ["docProps/core.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${x("GoPlan " + t("wd_title") + " - " + major)}</dc:title><dc:creator>GoPlan</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${new Date().toISOString().replace(/\.\d+Z$/, "Z")}</dcterms:created></cp:coreProperties>`]
    ];
    const blob = zip(files);
    const short = (g.MAJORS.find(m => m.id === g.MAJOR) || { short: g.MAJOR }).short;
    const fname = `GoPlan-degree-plan-${short}-${new Date().toISOString().slice(0, 10)}.docx`;
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = fname;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    g.toast(t("wd_exported", { f: fname })); g.announce(t("wd_exported", { f: fname }));
    return { blob, fname };
  }

  /* ---------- Button ---------- */
  document.addEventListener("click", e => { if (e.target.closest("[data-word-export]")) exportDoc(); });
  window.GPWord = { exportDoc, zip };
})();
