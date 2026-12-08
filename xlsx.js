/* Gerador OOXML (Excel .xlsx) sem dependências: estilos livres, logo, filtros, painel congelado, grupos e cores por célula. */
(function (root) {
'use strict';
const enc = s => new TextEncoder().encode(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(b) { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function zip(files) {
  const d = new Date(), time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  const parts = [], central = []; let off = 0;
  files.forEach(f => {
    const name = enc(f.name), data = typeof f.data === 'string' ? enc(f.data) : f.data, crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(10, time, true); h.setUint16(12, date, true);
    h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true);
    parts.push(new Uint8Array(h.buffer), name, data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(12, time, true); c.setUint16(14, date, true);
    c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true); c.setUint32(42, off, true);
    central.push(new Uint8Array(c.buffer), name); off += 30 + name.length + data.length;
  });
  const cs = central.reduce((s, a) => s + a.length, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
  const all = parts.concat(central, [new Uint8Array(e.buffer)]); const out = new Uint8Array(all.reduce((s, a) => s + a.length, 0)); let p = 0; all.forEach(a => { out.set(a, p); p += a.length; });
  return out;
}
const colName = i => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
const serial = iso => (Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) - Date.UTC(1899, 11, 30)) / 86400000;

// ── registro de estilos ──
function Styles() {
  const fonts = [], fills = ['<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>'], borders = [], xfs = [];
  const fm = {}, flm = {}, bm = {}, xm = {};
  const font = f => { const k = JSON.stringify(f || {}); if (!(k in fm)) { fm[k] = fonts.length; f = f || {};
    fonts.push('<font>' + (f.b ? '<b/>' : '') + (f.i ? '<i/>' : '') + '<sz val="' + (f.sz || 10) + '"/><color rgb="FF' + (f.c || '1F2633') + '"/><name val="Calibri"/><family val="2"/></font>'); } return fm[k]; };
  const fill = c => { if (!c) return 0; if (!(c in flm)) { flm[c] = fills.length; fills.push('<fill><patternFill patternType="solid"><fgColor rgb="FF' + c + '"/><bgColor indexed="64"/></patternFill></fill>'); } return flm[c]; };
  const side = (t, s) => s ? '<' + t + ' style="' + s.s + '"><color rgb="FF' + s.c + '"/></' + t + '>' : '<' + t + '/>';
  const border = b => { b = b || {}; const k = JSON.stringify(b); if (!(k in bm)) { bm[k] = borders.length; borders.push('<border>' + side('left', b.l) + side('right', b.r) + side('top', b.t) + side('bottom', b.b) + '<diagonal/></border>'); } return bm[k]; };
  const xf = st => { st = st || {}; const k = JSON.stringify(st); if (!(k in xm)) { xm[k] = xfs.length; const a = st.align;
    xfs.push('<xf numFmtId="' + (st.nf || 0) + '" fontId="' + font(st.font) + '" fillId="' + fill(st.fill) + '" borderId="' + border(st.border) + '" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"' +
      (a ? ' applyAlignment="1"><alignment' + (a.h ? ' horizontal="' + a.h + '"' : '') + (a.v ? ' vertical="' + a.v + '"' : '') + (a.wrap ? ' wrapText="1"' : '') + (a.indent ? ' indent="' + a.indent + '"' : '') + '/></xf>' : '/>')); } return xm[k]; };
  xf({}); // estilo padrão no índice 0
  const xml = () => '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    '<numFmts count="3"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/><numFmt numFmtId="165" formatCode="0.0"/><numFmt numFmtId="166" formatCode="0;[Red]\\-0"/></numFmts>' +
    '<fonts count="' + fonts.length + '">' + fonts.join('') + '</fonts><fills count="' + fills.length + '">' + fills.join('') + '</fills><borders count="' + borders.length + '">' + borders.join('') + '</borders>' +
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="' + xfs.length + '">' + xfs.join('') + '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
  return { xf, xml };
}
const NF = { s: 0, n: 166, d: 164, f: 165 };
const LINE = { s: 'thin', c: 'DCE1EA' };
const VARFILL = { top: 'DCE6F5', wo: 'FFE0B2', up: 'DDF0E4', down: 'FBE0DD' };
function cell(ref, v, t, s) {
  if (v === null || v === undefined || v === '') return '<c r="' + ref + '" s="' + s + '"/>';
  if ((t === 'n' || t === 'f') && typeof v === 'number' && isFinite(v)) return '<c r="' + ref + '" s="' + s + '"><v>' + v + '</v></c>';
  if (t === 'd' && /^\d{4}-\d{2}-\d{2}$/.test(v)) return '<c r="' + ref + '" s="' + s + '"><v>' + serial(v) + '</v></c>';
  return '<c r="' + ref + '" s="' + s + '" t="inlineStr"><is><t xml:space="preserve">' + esc(v) + '</t></is></c>';
}
// sheet: {name, title, info:[], columns:[{h,t,w}], rows:[array | {v:[], fill, bold, color, bar, cells:{j:{fill,bold,color,align}}} | {group, fill, bar}], notes:[], autofilter, variant}
function sheetXml(sh, ST, logo) {
  const C = sh.columns, n = C.length, last = colName(n - 1), tc = logo ? 1 : 0, rows = [], merges = []; let r = 0;
  const push = (cells, ht) => { r++; rows.push('<row r="' + r + '"' + (ht ? ' ht="' + ht + '" customHeight="1"' : '') + '>' + cells(r) + '</row>'); return r; };
  const mergeRow = rr => { if (n - 1 > tc) merges.push(colName(tc) + rr + ':' + last + rr); };
  push(rr => cell(colName(tc) + rr, sh.title, 's', ST.xf({ font: { b: 1, sz: 16, c: '1C3566' }, align: { v: 'center' } })), 28); mergeRow(r);
  (sh.info || []).forEach(l => { push(rr => cell(colName(tc) + rr, l, 's', ST.xf({ font: { sz: 10, c: '596273' } })), 15); mergeRow(r); });
  while (logo && r < 4) push(() => '', 15);
  push(rr => C.map((c, j) => cell(colName(j) + rr, '', 's', ST.xf({ fill: j < n / 3 ? '1C3566' : j < 2 * n / 3 ? 'CF2C29' : '2E549A' }))).join(''), 5);
  push(() => '', 6);
  const hdr = ST.xf({ font: { b: 1, sz: 10, c: 'FFFFFF' }, fill: '1C3566', align: { v: 'center', wrap: 1 }, border: { l: { s: 'thin', c: '1C3566' }, r: { s: 'thin', c: '3B5486' }, b: { s: 'medium', c: '1C3566' } } });
  const hdrN = ST.xf({ font: { b: 1, sz: 10, c: 'FFFFFF' }, fill: '1C3566', align: { h: 'center', v: 'center', wrap: 1 }, border: { l: { s: 'thin', c: '1C3566' }, r: { s: 'thin', c: '3B5486' }, b: { s: 'medium', c: '1C3566' } } });
  const hRow = push(rr => C.map((c, j) => cell(colName(j) + rr, c.h, 's', c.t && c.t !== 's' ? hdrN : hdr)).join(''), 30);
  sh.rows.forEach((row, i) => {
    if (row && row.group !== undefined) {
      const st = ST.xf({ font: { b: 1, sz: 11, c: '1F2633' }, fill: row.fill, align: { v: 'center', indent: 1 }, border: { l: row.bar ? { s: 'thick', c: row.bar } : undefined, b: { s: 'thin', c: row.bar || 'D0D7DE' }, t: { s: 'thin', c: row.bar || 'D0D7DE' } } });
      push(rr => C.map((c, j) => cell(colName(j) + rr, j === 0 ? row.group : '', 's', st)).join(''), 20); merges.push('A' + r + ':' + last + r); return;
    }
    const o = Array.isArray(row) ? { v: row } : row, vf = sh.variant ? VARFILL[sh.variant(o.v, i)] : null;
    push(rr => C.map((c, j) => { const t = c.t || 's', x = (o.cells && o.cells[j]) || {};
      const st = { nf: NF[t], font: { b: x.bold || o.bold ? 1 : 0, c: x.color || o.color || '1F2633', sz: 10 }, fill: x.fill || o.fill || vf || undefined,
        align: { h: x.align || (t === 's' ? 'left' : t === 'd' ? 'center' : 'right'), v: 'center', indent: t === 's' && !x.align ? 1 : 0 }, border: { b: LINE, r: LINE, l: j === 0 && o.bar ? { s: 'thick', c: o.bar } : LINE } };
      return cell(colName(j) + rr, o.v[j], t, ST.xf(st)); }).join(''), o.ht || 18);
  });
  const lastRow = Math.max(hRow, r);
  (sh.notes || []).forEach((l, k) => { if (k === 0) push(() => '', 8); push(rr => cell('A' + rr, l, 's', ST.xf({ font: { i: 1, sz: 9, c: '596273' } })), 14); merges.push('A' + r + ':' + last + r); });
  const widths = C.map((c, j) => c.w || Math.min(44, Math.max(8, String(c.h).length + 3, ...sh.rows.slice(0, 400).filter(x => x && x.group === undefined).map(x => String((Array.isArray(x) ? x : x.v)[j] == null ? '' : (Array.isArray(x) ? x : x.v)[j]).length + 2))));
  if (logo) widths[0] = Math.max(widths[0], 8);
  const af = sh.autofilter !== false;
  return { xml: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
    '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="A1:' + last + r + '"/>' +
    '<sheetViews><sheetView workbookViewId="0" showGridLines="0"><pane ySplit="' + hRow + '" topLeftCell="A' + (hRow + 1) + '" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A' + (hRow + 1) + '" sqref="A' + (hRow + 1) + '"/></sheetView></sheetViews>' +
    '<sheetFormatPr defaultRowHeight="15"/><cols>' + widths.map((w, i) => '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>').join('') + '</cols>' +
    '<sheetData>' + rows.join('') + '</sheetData>' + (af ? '<autoFilter ref="A' + hRow + ':' + last + lastRow + '"/>' : '') +
    (merges.length ? '<mergeCells count="' + merges.length + '">' + merges.map(m => '<mergeCell ref="' + m + '"/>').join('') + '</mergeCells>' : '') +
    '<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="' + (sh.portrait ? 'portrait' : 'landscape') + '" fitToWidth="1" fitToHeight="0"/>' +
    (logo ? '<drawing r:id="rId1"/>' : '') + '</worksheet>',
    filter: af ? "'" + sh.name.replace(/'/g, "''") + "'!$A$" + hRow + ':$' + last + '$' + lastRow : null };
}
function drawingXml(lw, lh) {
  const cx = Math.round(lw * 9525), cy = Math.round(lh * 9525);
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
    '<xdr:oneCellAnchor><xdr:from><xdr:col>0</xdr:col><xdr:colOff>57150</xdr:colOff><xdr:row>0</xdr:row><xdr:rowOff>57150</xdr:rowOff></xdr:from><xdr:ext cx="' + cx + '" cy="' + cy + '"/>' +
    '<xdr:pic><xdr:nvPicPr><xdr:cNvPr id="2" name="Logotipo LTC" descr="Lindóia Tênis Clube"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr>' +
    '<xdr:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor></xdr:wsDr>';
}
function safeName(n, used) { let s = String(n).replace(/[\[\]:*?\/\\]/g, ' ').slice(0, 31).trim() || 'Planilha'; const b = s; let k = 2; while (used.has(s.toLowerCase())) s = b.slice(0, 28) + ' ' + k++; used.add(s.toLowerCase()); return s; }
// opts: {format:'xlsx'|'xlsm', title, logo: Uint8Array PNG}
function build(sheets, opts = {}) {
  const used = new Set(); sheets = sheets.map(s => Object.assign({}, s, { name: safeName(s.name, used) }));
  const ST = Styles(), logo = opts.logo && opts.logo.length > 8 ? opts.logo : null, x = sheets.map(s => sheetXml(s, ST, logo));
  const wbType = opts.format === 'xlsm' ? 'application/vnd.ms-excel.sheet.macroEnabled.main+xml' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml';
  const files = [], now = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  files.push({ name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' + (logo ? '<Default Extension="png" ContentType="image/png"/>' : '') +
    '<Override PartName="/xl/workbook.xml" ContentType="' + wbType + '"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
    sheets.map((s, i) => '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' + (logo ? '<Override PartName="/xl/drawings/drawing' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>' : '')).join('') +
    '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>' });
  files.push({ name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/></Relationships>' });
  files.push({ name: 'docProps/core.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>' + esc(opts.title || 'Ranking de Tênis LTC 2027') + '</dc:title><dc:creator>Ranking LTC 2027</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">' + now + '</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">' + now + '</dcterms:modified></cp:coreProperties>' });
  files.push({ name: 'docProps/app.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>Microsoft Excel</Application></Properties>' });
  files.push({ name: 'xl/workbook.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView activeTab="0"/></bookViews><sheets>' +
    sheets.map((s, i) => '<sheet name="' + esc(s.name) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>').join('') + '</sheets>' +
    (x.some(w => w.filter) ? '<definedNames>' + x.map((w, i) => w.filter ? '<definedName name="_xlnm._FilterDatabase" localSheetId="' + i + '" hidden="1">' + esc(w.filter) + '</definedName>' : '').join('') + '</definedNames>' : '') + '</workbook>' });
  files.push({ name: 'xl/_rels/workbook.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    sheets.map((s, i) => '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>').join('') +
    '<Relationship Id="rId' + (sheets.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' });
  x.forEach((w, i) => files.push({ name: 'xl/worksheets/sheet' + (i + 1) + '.xml', data: w.xml }));
  if (logo) {
    files.push({ name: 'xl/media/image1.png', data: logo });
    x.forEach((w, i) => {
      files.push({ name: 'xl/worksheets/_rels/sheet' + (i + 1) + '.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing' + (i + 1) + '.xml"/></Relationships>' });
      files.push({ name: 'xl/drawings/drawing' + (i + 1) + '.xml', data: drawingXml(opts.logoW || 46, opts.logoH || 52) });
      files.push({ name: 'xl/drawings/_rels/drawing' + (i + 1) + '.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image1.png"/></Relationships>' });
    });
  }
  files.push({ name: 'xl/styles.xml', data: ST.xml() });
  return zip(files);
}
function verify(bytes) {
  const e = [];
  if (!(bytes[0] === 0x50 && bytes[1] === 0x4B && bytes[2] === 3 && bytes[3] === 4)) e.push('Assinatura ZIP ausente.');
  const txt = new TextDecoder('latin1').decode(bytes);
  ['[Content_Types].xml', '_rels/.rels', 'xl/workbook.xml', 'xl/styles.xml', 'xl/worksheets/sheet1.xml'].forEach(n => { if (!txt.includes(n)) e.push('Parte ausente: ' + n); });
  if (!txt.includes('spreadsheetml.sheet.main+xml') && !txt.includes('macroEnabled.main+xml')) e.push('Tipo de conteúdo da pasta de trabalho ausente.');
  return { ok: e.length === 0, errors: e, format: txt.includes('macroEnabled.main+xml') ? 'xlsm' : 'xlsx' };
}
const API = { build, verify, crc32, colName, serial };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.XLSXW = API;
})(typeof window !== 'undefined' ? window : this);
