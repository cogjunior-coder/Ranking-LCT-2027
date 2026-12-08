/* Gerador de PDF mínimo sem dependências: Helvetica (WinAnsi), retângulos, círculos, linhas, imagens JPEG com recorte circular. */
(function (root) {
'use strict';
const WIN = { 0x20AC: 0x80, 0x201A: 0x82, 0x192: 0x83, 0x201E: 0x84, 0x2026: 0x85, 0x2020: 0x86, 0x2021: 0x87, 0x2C6: 0x88, 0x2030: 0x89, 0x160: 0x8A, 0x2039: 0x8B, 0x152: 0x8C, 0x17D: 0x8E,
  0x2018: 0x91, 0x2019: 0x92, 0x201C: 0x93, 0x201D: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97, 0x2212: 0x2D, 0x25B2: 0x5E, 0x25BC: 0x76, 0x2DC: 0x98, 0x2122: 0x99, 0x161: 0x9A, 0x203A: 0x9B, 0x153: 0x9C, 0x17E: 0x9E, 0x178: 0x9F };
function pdfStr(str) {
  let o = '';
  for (const ch of String(str)) { let c = ch.codePointAt(0); if (WIN[c]) c = WIN[c]; else if (c > 255) c = 0x3F;
    if (c === 0x28 || c === 0x29 || c === 0x5C) o += '\\' + String.fromCharCode(c); else if (c < 32 || c > 126) o += '\\' + c.toString(8).padStart(3, '0'); else o += String.fromCharCode(c); }
  return o;
}
const f2 = n => (Math.round(n * 100) / 100).toString();
const rgb = hex => { hex = String(hex).replace('#', ''); return [0, 2, 4].map(i => f2(parseInt(hex.substr(i, 2), 16) / 255)).join(' '); };
function jpegInfo(b) {
  if (b[0] !== 0xFF || b[1] !== 0xD8) return null; let i = 2;
  while (i < b.length) { if (b[i] !== 0xFF) { i++; continue; } const m = b[i + 1], len = (b[i + 2] << 8) | b[i + 3];
    if ((m >= 0xC0 && m <= 0xC3) || (m >= 0xC5 && m <= 0xC7) || (m >= 0xC9 && m <= 0xCB) || (m >= 0xCD && m <= 0xCF)) return { h: (b[i + 5] << 8) | b[i + 6], w: (b[i + 7] << 8) | b[i + 8], comps: b[i + 9] };
    i += 2 + len; }
  return null;
}
// measure(str, size, bold) → largura em pt; padrão aproximado quando não houver canvas
const approx = (s, sz, b) => String(s).length * sz * (b ? 0.56 : 0.52);
function Doc({ w = 842, h = 595, measure = approx } = {}) {
  const pages = [], imgs = [], imgKey = {}; let cur = null;
  const op = s => cur.ops.push(s), Y = y => h - y;
  const api = {
    W: w, H: h,
    addPage() { cur = { ops: [] }; pages.push(cur); return pages.length; },
    pageCount: () => pages.length,
    setPage(i) { cur = pages[i]; },
    width: (s, size = 9, bold = false) => measure(String(s), size, bold),
    rect(x, y, ww, hh, fill, stroke, lw = 0.6) { op((fill ? rgb(fill) + ' rg ' : '') + (stroke ? rgb(stroke) + ' RG ' + f2(lw) + ' w ' : '') + f2(x) + ' ' + f2(Y(y + hh)) + ' ' + f2(ww) + ' ' + f2(hh) + ' re ' + (fill && stroke ? 'B' : fill ? 'f' : 'S')); },
    rrect(x, y, ww, hh, r, fill, stroke, lw = 0.8) {
      r = Math.min(r, ww / 2, hh / 2); const k = 0.5523 * r, x2 = x + ww, y2 = y + hh;
      const p = [f2(x + r), f2(Y(y)), 'm', f2(x2 - r), f2(Y(y)), 'l', f2(x2 - r + k), f2(Y(y)), f2(x2), f2(Y(y + r - k)), f2(x2), f2(Y(y + r)), 'c', f2(x2), f2(Y(y2 - r)), 'l',
        f2(x2), f2(Y(y2 - r + k)), f2(x2 - r + k), f2(Y(y2)), f2(x2 - r), f2(Y(y2)), 'c', f2(x + r), f2(Y(y2)), 'l', f2(x + r - k), f2(Y(y2)), f2(x), f2(Y(y2 - r + k)), f2(x), f2(Y(y2 - r)), 'c',
        f2(x), f2(Y(y + r)), 'l', f2(x), f2(Y(y + r - k)), f2(x + r - k), f2(Y(y)), f2(x + r), f2(Y(y)), 'c', 'h'].join(' ');
      op((fill ? rgb(fill) + ' rg ' : '') + (stroke ? rgb(stroke) + ' RG ' + f2(lw) + ' w ' : '') + p + ' ' + (fill && stroke ? 'B' : fill ? 'f' : 'S'));
    },
    circlePath(cx, cy, r) { const k = 0.5523 * r, X = f2, yy = Y(cy);
      return [X(cx + r), X(yy), 'm', X(cx + r), X(yy + k), X(cx + k), X(yy + r), X(cx), X(yy + r), 'c', X(cx - k), X(yy + r), X(cx - r), X(yy + k), X(cx - r), X(yy), 'c',
        X(cx - r), X(yy - k), X(cx - k), X(yy - r), X(cx), X(yy - r), 'c', X(cx + k), X(yy - r), X(cx + r), X(yy - k), X(cx + r), X(yy), 'c', 'h'].join(' '); },
    circle(cx, cy, r, fill, stroke, lw = 0.8) { op((fill ? rgb(fill) + ' rg ' : '') + (stroke ? rgb(stroke) + ' RG ' + f2(lw) + ' w ' : '') + api.circlePath(cx, cy, r) + ' ' + (fill && stroke ? 'B' : fill ? 'f' : 'S')); },
    line(x1, y1, x2, y2, color = '#DCE1EA', lw = 0.6, dash) { op('q ' + rgb(color) + ' RG ' + f2(lw) + ' w ' + (dash ? '[' + dash.join(' ') + '] 0 d ' : '') + f2(x1) + ' ' + f2(Y(y1)) + ' m ' + f2(x2) + ' ' + f2(Y(y2)) + ' l S Q'); },
    // y = linha de base do texto
    text(x, y, s, o = {}) {
      const size = o.size || 9, bold = !!o.bold; let str = String(s == null ? '' : s);
      if (o.maxW && api.width(str, size, bold) > o.maxW) { while (str.length > 1 && api.width(str + '…', size, bold) > o.maxW) str = str.slice(0, -1); str += '…'; }
      const tw = api.width(str, size, bold), xx = o.align === 'right' ? x - tw : o.align === 'center' ? x - tw / 2 : x;
      op('BT /' + (bold ? 'F2' : o.italic ? 'F3' : 'F1') + ' ' + f2(size) + ' Tf ' + rgb(o.color || '#1F2633') + ' rg ' + f2(xx) + ' ' + f2(Y(y)) + ' Td (' + pdfStr(str) + ') Tj ET');
      return tw;
    },
    addImage(key, bytes) {
      if (imgKey[key]) return imgKey[key]; const inf = jpegInfo(bytes); if (!inf) return null;
      const name = 'Im' + (imgs.length + 1); imgs.push({ name, bytes, w: inf.w, h: inf.h, cs: inf.comps === 1 ? 'DeviceGray' : inf.comps === 4 ? 'DeviceCMYK' : 'DeviceRGB' });
      imgKey[key] = { name, w: inf.w, h: inf.h }; return imgKey[key];
    },
    image(img, x, y, ww, hh, o = {}) { if (!img) return;
      op('q ' + (o.circle ? api.circlePath(x + ww / 2, y + hh / 2, Math.min(ww, hh) / 2) + ' W n ' : '') + f2(ww) + ' 0 0 ' + f2(hh) + ' ' + f2(x) + ' ' + f2(Y(y + hh)) + ' cm /' + img.name + ' Do Q'); },
    save(meta = {}) {
      const chunks = []; let len = 0; const offs = [];
      const put = c => { const b = typeof c === 'string' ? Uint8Array.from(c, ch => ch.charCodeAt(0) & 255) : c; chunks.push(b); len += b.length; };
      const obj = (n, body) => { offs[n] = len; put(n + ' 0 obj\n'); if (typeof body === 'string') put(body); else body(); put('\nendobj\n'); };
      put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
      const nImg = imgs.length, firstPage = 6 + nImg, kids = pages.map((p, i) => (firstPage + i * 2) + ' 0 R').join(' ');
      obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
      obj(2, '<< /Type /Pages /Kids [' + kids + '] /Count ' + pages.length + ' >>');
      obj(3, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
      obj(4, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
      obj(5, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>');
      imgs.forEach((im, i) => obj(6 + i, () => { put('<< /Type /XObject /Subtype /Image /Width ' + im.w + ' /Height ' + im.h + ' /ColorSpace /' + im.cs + ' /BitsPerComponent 8 /Filter /DCTDecode /Length ' + im.bytes.length + ' >>\nstream\n'); put(im.bytes); put('\nendstream'); }));
      const xo = imgs.length ? ' /XObject << ' + imgs.map((im, i) => '/' + im.name + ' ' + (6 + i) + ' 0 R').join(' ') + ' >>' : '';
      pages.forEach((p, i) => {
        const pn = firstPage + i * 2, cn = pn + 1, content = p.ops.join('\n');
        obj(pn, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + w + ' ' + h + '] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >>' + xo + ' >> /Contents ' + cn + ' 0 R >>');
        obj(cn, '<< /Length ' + content.length + ' >>\nstream\n' + content + '\nendstream');
      });
      const infoN = firstPage + pages.length * 2;
      obj(infoN, '<< /Title (' + pdfStr(meta.title || '') + ') /Author (' + pdfStr(meta.author || '') + ') /Producer (Ranking LTC 2027) >>');
      const xref = len, total = infoN + 1;
      put('xref\n0 ' + total + '\n0000000000 65535 f \n'); for (let n = 1; n < total; n++) put(String(offs[n]).padStart(10, '0') + ' 00000 n \n');
      put('trailer\n<< /Size ' + total + ' /Root 1 0 R /Info ' + infoN + ' 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
      const out = new Uint8Array(len); let o = 0; chunks.forEach(c => { out.set(c, o); o += c.length; }); return out;
    },
  };
  return api;
}
const b64 = s => { if (typeof atob === 'function') { const bin = atob(s); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; } return Uint8Array.from(Buffer.from(s, 'base64')); };
const dataUrlBytes = d => { const m = /^data:image\/jpeg;base64,(.+)$/.exec(d || ''); return m ? b64(m[1]) : null; };
const API = { Doc, pdfStr, jpegInfo, dataUrlBytes };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.PDFW = API;
})(typeof window !== 'undefined' ? window : this);
