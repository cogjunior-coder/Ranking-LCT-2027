/* Relatórios / planilhas exportáveis. Depende de LTC (logic.js). */
(function (root) {
'use strict';
const L = root.LTC || (typeof require === 'function' ? require('./logic.js') : null);
const { CFG, MONTHS } = L;
function stamp() { const d = new Date(); return L.pad(d.getDate()) + '/' + L.pad(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + L.pad(d.getHours()) + ':' + L.pad(d.getMinutes()); }
const info = (cls, period) => [CFG.club + (cls ? ' · Classe ' + cls : ' · Classes A e B') + ' · ' + period, 'Exportado em ' + stamp()];
const pname = (S, id) => { const p = L.playerById(S, id); return p ? p.display : ''; };
const side = (S, cls, m, which) => { const id = which === 'h' ? m.hId : m.aId, pos = which === 'h' ? m.hp : m.ap; return id ? pname(S, id) : L.posMap(S, cls) ? L.byeLabel(S, cls, pos) : 'Posição ' + L.pad(pos); };

function periodText(period, today) {
  if (!period || period.mode === 'season') return 'Acumulado até ' + MONTHS[L.refMonth(today || L.nowISO().slice(0, 10))].name + '/2027';
  return period.mode === 'month' ? 'Mês de ' + MONTHS[period.m].name + '/2027' : 'Acumulado até ' + MONTHS[period.m].name + '/2027';
}
const MEDAL = ['E9C64B', 'C9D1D6', 'D49A68'];
const RANK_NOTES = cls => ['Siglas: PTS pontos · J jogos · V vitórias · D derrotas · V 2x0 inclui W.O. · WO+/WO− vitórias/derrotas por W.O. · SG/SP/SS sets ganhos/perdidos/saldo · GG/GP/SGA games ganhos/perdidos/saldo · APROV. vitórias ÷ jogos.',
  'Critérios de desempate, nesta ordem: 1) pontos 2) vitórias 3) saldo de sets 4) saldo de games 5) confronto direto 6) sorteio.',
  cls === 'B' ? 'Classe B: os 4 primeiros (posição em verde) sobem para a Classe A ao final da temporada.' : 'Classe A: os 4 últimos (posição em vermelho) caem para a Classe B ao final da temporada.'];
function classification(S, cls, period, today) {
  const st = L.standings(S, cls, period), has = !!st.list.length;
  return { name: 'Classificação ' + cls, title: CFG.competition + ' — Classificação Classe ' + cls, info: [CFG.club + ' · Classe ' + cls + ' · ' + periodText(period, today), 'Exportado em ' + stamp()],
    columns: [{ h: 'POS', t: 'n', w: 8 }, { h: 'JOGADOR', w: 28 }, { h: 'PTS', t: 'n', w: 8 }, { h: 'J', t: 'n', w: 6 }, { h: 'V', t: 'n', w: 6 }, { h: 'D', t: 'n', w: 6 }, { h: 'V 2x0', t: 'n', w: 7 }, { h: 'V 2x1', t: 'n', w: 7 },
      { h: 'WO+', t: 'n', w: 6 }, { h: 'WO−', t: 'n', w: 6 }, { h: 'SG', t: 'n', w: 6 }, { h: 'SP', t: 'n', w: 6 }, { h: 'SS', t: 'n', w: 6 }, { h: 'GG', t: 'n', w: 6 }, { h: 'GP', t: 'n', w: 6 }, { h: 'SGA', t: 'n', w: 7 }, { h: 'APROV. %', t: 'f', w: 9 },
      { h: 'Critério de desempate', w: 20 }, { h: 'Situação', w: 24 }],
    rows: st.rows.map((r, i) => { const z = L.zoneOf(cls, i, st.rows.length, has), medal = has && r.j && r.pos <= 3 && !z ? MEDAL[r.pos - 1] : null;
      const sit = [z === 'up' ? 'Sobe para a Classe A' : z === 'down' ? 'Cai para a Classe B' : '', r.player && r.player.status === 'inativo' ? 'Inativo' : '', r.pending && r.j ? 'Empate pendente' : ''].filter(Boolean).join(' · ');
      return { v: [r.pos, r.name, r.pts, r.j, r.v, r.d, r.v20, r.v21, r.woW, r.woL, r.sg, r.sp, r.ss, r.gg, r.gp, r.sga, r.aprov, r.crit, sit], fill: i % 2 ? 'F7F9FC' : undefined, bar: z === 'up' ? '1E7A4F' : z === 'down' ? 'C0392B' : undefined,
        cells: { 0: { fill: z === 'up' ? '1E7A4F' : z === 'down' ? 'C0392B' : medal || undefined, color: z ? 'FFFFFF' : '1F2633', bold: 1, align: 'center' }, 1: { bold: 1, color: '23437E' }, 2: { bold: 1, fill: 'E6ECF7' },
          18: { color: z === 'up' ? '1E7A4F' : z === 'down' ? 'C0392B' : '596273', bold: z ? 1 : 0 } } }; }),
    notes: RANK_NOTES(cls) };
}
function results(S, cls, filter, period) {
  const ms = L.allMatches(S, cls).filter(m => m.result && (!filter || filter(m)));
  return { name: 'Resultados ' + cls, title: CFG.competition + ' — Resultados Classe ' + cls, info: info(cls, period || 'Temporada acumulada'),
    columns: [{ h: 'Nº do jogo', w: 11 }, { h: 'Mês de realização' }, { h: 'Data', t: 'd', w: 12 }, { h: 'Mês ref.' }, { h: 'Rodada', t: 'n' }, { h: 'Classe' }, { h: 'Mandante', w: 24 }, { h: 'Visitante', w: 24 },
      { h: '1º set' }, { h: '2º set' }, { h: 'Match tie-break' }, { h: 'Resultado' }, { h: 'Vencedor', w: 24 }, { h: 'Pts mandante', t: 'n' }, { h: 'Pts visitante', t: 'n' }, { h: 'W.O.' }, { h: 'Lançado em', t: 'd' }, { h: 'Observações', w: 30 }],
    rows: ms.map(m => { const r = m.result, ev = L.evaluate(r.type === 'wo' ? { type: 'wo', woWinner: r.woWinner } : { type: 'played', s1: r.s1, s2: r.s2, tb: r.tb }, S.settings);
      return [m.code, (MONTHS[L.playedMonthOf(r)] || {}).name || '', r.date || '', MONTHS[m.month].name, m.round, cls, side(S, cls, m, 'h'), side(S, cls, m, 'a'), r.s1[0] + 'x' + r.s1[1], r.s2[0] + 'x' + r.s2[1], r.tb ? r.tb[0] + 'x' + r.tb[1] : '',
        (ev.winner === 'H' ? ev.setsH + 'x' + ev.setsA : ev.setsA + 'x' + ev.setsH), pname(S, r.winnerId), ev.ptsH, ev.ptsA, r.type === 'wo' ? 'W.O.' : '', (r.createdAt || '').slice(0, 10), r.obs || '']; }),
    variant: r => (r[15] ? 'wo' : null) };
}
function ptsOf(S, m) { if (!m.result) return ['', '']; const r = m.result, ev = L.evaluate(r.type === 'wo' ? { type: 'wo', woWinner: r.woWinner } : { type: 'played', s1: r.s1, s2: r.s2, tb: r.tb }, S.settings); return [ev.ptsH, ev.ptsA]; }
function gameRows(S, cls, ms) {
  const rows = []; let last = -1; ms = ms.filter(m => !(m.vacant && !m.hId && !m.aId));
  ms.forEach(m => {
    if (m.month !== last) { last = m.month; const mo = MONTHS[m.month]; rows.push({ group: mo.name + '/2027 · rodadas ' + mo.rounds.map(x => L.pad(x)).join(', '), fill: L.monthTint(m.month, 0.3), bar: L.monthBar(m.month) }); }
    const wid = m.result && m.result.winnerId, st = id => (!wid || !id ? {} : id === wid ? { bold: 1, color: '1F2633' } : { color: '9AA3B2' });
    const vc = id => (!id && m.vacant ? { color: '9AA3B2' } : st(id));
    rows.push({ v: [m.code, side(S, cls, m, 'h'), side(S, cls, m, 'a')], fill: L.roundTint(m), bar: L.monthBar(m.month), cells: { 0: { bold: 1 }, 1: vc(m.hId), 2: vc(m.aId) } });
  });
  return rows;
}
const GAME_NOTES = ['Cada mês tem uma cor; dentro do mês, a rodada vai do tom mais claro (1ª) ao mais forte (3ª). Nas partidas realizadas, o vencedor aparece em negrito e o perdedor esmaecido.'];
function calendar(S, cls, list, period, today, title) {
  const ms = list || L.allMatches(S, cls);
  return { name: (title || 'Calendário') + ' ' + cls, title: CFG.competition, info: [(title || 'Calendário') + ' · Classe ' + cls + ' · ' + (period || 'Temporada completa'), CFG.club + ' · exportado em ' + stamp()],
    columns: [{ h: 'Nº do jogo', w: 13 }, { h: 'Mandante', w: 34 }, { h: 'Visitante', w: 34 }], rows: gameRows(S, cls, ms), autofilter: false, portrait: true, notes: GAME_NOTES };
}
function monthly(S, cls, today) {
  today = today || L.nowISO().slice(0, 10);
  const mc = L.monthlyControl(S, cls);
  return { name: 'Controle Mensal ' + cls, title: CFG.competition + ' — Controle mensal de partidas Classe ' + cls, info: info(cls, 'Temporada (concluídas ÷ jogos válidos por mês de referência)'),
    columns: [{ h: 'Posição', t: 'n' }, { h: 'Jogador', w: 26 }].concat(MONTHS.map(m => ({ h: m.short, w: 7 }))).concat([{ h: 'Concluídas', t: 'n' }, { h: 'Jogos válidos', t: 'n' }]),
    rows: mc.map(r => ({ v: [r.pos, r.name].concat(r.months.map((v, i) => (r.planned[i] ? v + '/' + r.planned[i] : '—'))).concat([r.total, r.plannedTotal]),
      cells: Object.fromEntries(r.months.map((v, i) => [i + 2, { align: 'center', fill: { cn: 'EDF0F4', c2: 'F6E58D', c3: '1E7A4F', cr: 'C0392B' }[L.monthCellClass(v, r.planned[i], MONTHS[i].start <= today)], color: ['c3', 'cr'].includes(L.monthCellClass(v, r.planned[i], MONTHS[i].start <= today)) ? 'FFFFFF' : '1F2633', bold: 1 }])) })),
    notes: ['Verde: completou os jogos do mês · Amarelo: realizou algum jogo, mas tem pendentes · Vermelho: não realizou nenhum jogo · Cinza: mês ainda não iniciado.', 'Concluídas ÷ jogos válidos do mês, incluindo W.O. Jogos contra Bye não contam; “—” indica mês só com Bye.'] };
}
function players(S, list) {
  const ps = list || S.players.slice().sort((a, b) => a.cls.localeCompare(b.cls) || String(a.insc).localeCompare(String(b.insc)));
  return { name: 'Inscritos', title: CFG.competition + ' — Relação de inscritos', info: info(null, 'Temporada 2027'),
    columns: [{ h: 'Nº inscrição' }, { h: 'Código', w: 20 }, { h: 'Nome completo', w: 32 }, { h: 'Nome no ranking', w: 22 }, { h: 'Classe' }, { h: 'Mês/ano inscrição' }, { h: 'Posição sorteada', t: 'n' }, { h: 'Status' }, { h: 'Telefone' }, { h: 'E-mail', w: 26 }, { h: 'Observações', w: 30 }],
    rows: ps.map(p => [p.insc, p.id, p.name, p.display, p.cls, L.fmtMonthYear(p.date), L.positionOf(S, p.cls, p.id), p.status === 'ativo' ? 'Ativo' : 'Inativo', p.phone, p.email, p.obs]) };
}
function draw(S, cls) {
  const d = L.currentDraw(S, cls), br = L.balanceReport(S.base);
  return { name: 'Sorteio ' + cls, title: CFG.competition + ' — Resultado do sorteio Classe ' + cls,
    info: info(cls, 'Temporada 2027').concat(d ? ['Sorteio ' + d.id + ' realizado em ' + L.fmtDate(d.ts.slice(0, 10)) + ' ' + d.ts.slice(11, 16) + ' UTC — ' + d.algorithm + ' / ' + d.randomness] : ['Sorteio ainda não realizado']),
    columns: [{ h: 'Posição', t: 'n' }, { h: 'Jogador', w: 28 }, { h: 'Nº inscrição' }, { h: 'Classe' }, { h: 'Jogos mandante', t: 'n' }, { h: 'Jogos visitante', t: 'n' }],
    rows: br.map(r => { const id = d ? d.map[r.pos - 1] : null, p = id ? L.playerById(S, id) : null; return [r.pos, p ? p.display : '', p ? p.insc : '', cls, r.h, r.a]; }) };
}
function balance(S, cls) {
  const br = L.balanceReport(S.base), d = L.currentDraw(S, cls);
  return { name: 'Equilíbrio de Mandos ' + cls, title: CFG.competition + ' — Equilíbrio de mandos Classe ' + cls, info: info(cls, 'Temporada 2027').concat(['M = mandante, V = visitante; sequência por rodada (H = mandante, A = visitante)']),
    columns: [{ h: 'Posição', t: 'n' }, { h: 'Jogador', w: 24 }, { h: 'Partidas', t: 'n' }, { h: 'Mandante', t: 'n' }, { h: 'Visitante', t: 'n' }, { h: 'Diferença', t: 'n' }]
      .concat(MONTHS.map(m => ({ h: m.short + ' M-V', w: 9 }))).concat([{ h: 'Maior seq. mandante', t: 'n' }, { h: 'Maior seq. visitante', t: 'n' }, { h: 'Sequência', w: 32 }, { h: 'Status', w: 24 }]),
    rows: br.map(r => [r.pos, d ? pname(S, d.map[r.pos - 1]) : '', r.total, r.h, r.a, r.diff].concat(r.monthly.map(m => m.h + '-' + m.a)).concat([r.maxH, r.maxA, r.seq, r.status])),
    variant: r => (r[r.length - 1] !== 'Aprovado' ? 'wo' : null) };
}
function playerCal(S, cls, pid, today) {
  const p = L.playerById(S, pid), ms = L.playerMatches(S, cls, pid);
  return { name: 'Calendário ' + (p ? p.display : ''), title: CFG.competition, info: ['Calendário individual · ' + (p ? p.name : '') + ' · Classe ' + cls, CFG.club + ' · exportado em ' + stamp()],
    columns: [{ h: 'Nº do jogo', w: 13 }, { h: 'Mandante', w: 34 }, { h: 'Visitante', w: 34 }], rows: gameRows(S, cls, ms), autofilter: false, portrait: true, notes: GAME_NOTES };
}
function dash(S, today) {
  const rows = [];
  [['Classe A', ['A']], ['Classe B', ['B']], ['Consolidado', ['A', 'B']]].forEach(([lab, cl]) => {
    const d = L.dashboard(S, cl, 'season', today);
    rows.push([lab, d.inscritos, d.vagas, d.prevSeason, d.realizadas, d.wo, d.concluidas, d.pendentes, d.atrasadas, Math.round(d.pctSeason * 10) / 10]);
  });
  return { name: 'Dashboard', title: CFG.competition + ' — Indicadores', info: info(null, 'Temporada acumulada'),
    columns: [{ h: 'Escopo' }, { h: 'Inscritos', t: 'n' }, { h: 'Vagas', t: 'n' }, { h: 'Previstas', t: 'n' }, { h: 'Realizadas em quadra', t: 'n' }, { h: 'W.O.', t: 'n' }, { h: 'Concluídas', t: 'n' }, { h: 'Pendentes', t: 'n' }, { h: 'Atrasadas', t: 'n' }, { h: '% conclusão', t: 'f' }],
    rows };
}
function rules(S) {
  const R = [['Formato', 'Round Robin simples, 28 jogadores por classe, 27 rodadas, 378 partidas por classe'], ['Temporada', '01/03/2027 a 30/11/2027 — 3 rodadas por mês'],
    ['Partidas', 'Melhor de 3 sets; 3º set em match tie-break até 10 (diferença mínima 2)'], ['Sets válidos', '6x0, 6x1, 6x2, 6x3, 6x4, 7x5, 7x6 (e invertidos)'],
    ['Vitória 2x0', '150 pontos vencedor / 0 perdedor'], ['Vitória 2x1', '100 pontos vencedor / 50 perdedor'], ['Vitória por W.O.', '150 pontos vencedor / -25 perdedor; placar 6x0 6x0'],
    ['Match tie-break no saldo de games', S.settings.mtbAsGame ? 'Conta como 1 game para o vencedor' : 'Desconsiderado'], ['Mês de realização', 'Inscrição por mês/ano. Ambos inscritos no mês da partida ou antes: a partida só pode ser realizada nesse mês. Se pelo menos um se inscreveu em mês posterior, o jogo atrasado pode ser realizado a partir do mês de inscrição do último inscrito, até novembro'],
    ['Desempate', '1) Pontos 2) Vitórias 3) Saldo de sets 4) Saldo de games 5) Confronto direto 6) Sorteio'], ['Limite mensal', 'Máximo 3 partidas concluídas por jogador por mês de referência']];
  return { name: 'Regras e Pontuação', title: CFG.competition + ' — Regras e pontuação', info: info(null, 'Temporada 2027'), columns: [{ h: 'Item', w: 34 }, { h: 'Regra', w: 90 }], rows: R };
}
function fullReport(S, today) {
  const p = { mode: 'season' };
  return [dash(S, today), classification(S, 'A', p, today), classification(S, 'B', p, today), results(S, 'A'), results(S, 'B'), calendar(S, 'A', null, null, today), calendar(S, 'B', null, null, today),
    monthly(S, 'A', today), monthly(S, 'B', today), players(S), draw(S, 'A'), draw(S, 'B'), balance(S, 'A'), balance(S, 'B'), rules(S)];
}
// ───────────────────────── PDF (mesma identidade visual do artefato) ─────────────────────────
const P = root.PDFW || (typeof require === 'function' ? require('./pdf.js') : null);
const INK = '#1F2633', MUT = '#596273', NAVY = '#1C3566', BLUE = '#2E549A', RED = '#CF2C29', OK = '#1E7A4F', BAD = '#C0392B', LINEC = '#DCE1EA', LINK = '#23437E';
const hx = c => '#' + c;
function pdfDoc(A) { return P.Doc({ w: 842, h: 595, measure: A && A.measure }); }
function pdfHeader(doc, A, title, sub, first) {
  const W = doc.W, bh = first ? 60 : 40;
  doc.rect(0, 0, W, bh, NAVY); doc.rect(0, bh, W / 3, 4, '#FFFFFF'); doc.rect(W / 3, bh, W / 3, 4, RED); doc.rect(2 * W / 3, bh, W / 3, 4, BLUE);
  let x = 28;
  const lg = A && A.logoJpeg ? doc.addImage('logo', A.logoJpeg) : null;
  if (lg) { const lh = first ? 50 : 30, lw = lh * lg.w / lg.h; doc.image(lg, 28, (bh - lh) / 2, lw, lh); x = 28 + lw + 12; }
  if (first) { doc.text(x, 24, CFG.club, { size: 9.5, color: '#C9D3E6' }); doc.text(x, 45, CFG.competition, { size: 21, bold: 1, color: '#FFFFFF' }); }
  else doc.text(x, 25, CFG.competition, { size: 12, bold: 1, color: '#FFFFFF' });
  doc.text(W - 28, first ? 28 : 18, title, { size: first ? 14 : 10, bold: 1, color: '#FFFFFF', align: 'right' });
  doc.text(W - 28, first ? 44 : 31, sub, { size: first ? 9.5 : 8, color: '#C9D3E6', align: 'right' });
  return bh + 4 + 16;
}
function pdfFooters(doc) {
  const n = doc.pageCount();
  for (let i = 0; i < n; i++) { doc.setPage(i); doc.line(28, doc.H - 26, doc.W - 28, doc.H - 26, LINEC, 0.6);
    doc.text(28, doc.H - 14, CFG.competition + ' · ' + CFG.club, { size: 7.5, color: MUT }); doc.text(doc.W - 28, doc.H - 14, 'Página ' + (i + 1) + ' de ' + n, { size: 7.5, color: MUT, align: 'right' }); }
}
function pill(doc, x, yMid, text, bg, fg, size = 6.8) { const w = doc.width(text, size, true) + 8; doc.rrect(x, yMid - 5.5, w, 11, 3, bg); doc.text(x + 4, yMid + 2.4, text, { size, bold: 1, color: fg }); return w; }
function avatarPDF(doc, A, S, id, cx, cy, r) {
  const ph = S.photos && S.photos[id], bytes = ph ? P.dataUrlBytes(ph) : null, img = bytes ? doc.addImage('ph_' + id, bytes) : null;
  if (img) { doc.image(img, cx - r, cy - r, 2 * r, 2 * r, { circle: true }); doc.circle(cx, cy, r, null, LINEC, 0.5); return; }
  const p = L.playerById(S, id), ini = String(p ? p.display : '?').split(/\s+/).filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase();
  doc.circle(cx, cy, r, '#E2ECF8', LINEC, 0.5); doc.text(cx, cy + r * 0.38, ini, { size: r * 0.85, bold: 1, color: LINK, align: 'center' });
}
function classificationPDF(S, cls, period, A) {
  const today = (A && A.today) || L.nowISO().slice(0, 10), st = L.standings(S, cls, period), has = !!st.list.length, doc = pdfDoc(A);
  const title = 'Classificação · Classe ' + cls, sub = periodText(period, today) + ' · gerado em ' + stamp();
  const small = ['J', 'V', 'D', 'V 2x0', 'V 2x1', 'WO+', 'WO−', 'SG', 'SP', 'SS', 'GG', 'GP', 'SGA'];
  const fixed = [['POS', 30, 'center'], ['JOGADOR', 176, 'left'], ['PTS', 42, 'right']], tail = [['APROV.', 40, 'right'], ['CRITÉRIO', 80, 'left']];
  const sw = (doc.W - 56 - fixed.concat(tail).reduce((s, c) => s + c[1], 0)) / small.length;
  const cols = fixed.concat(small.map(h => [h, sw, 'right'])).concat(tail); let x0 = 28; cols.forEach(c => { c.x = x0; x0 += c[1]; });
  const rh = 15.2, top = doc.H - 32;
  let y;
  const head = () => { doc.rect(28, y, doc.W - 56, 17, '#F2F5F9'); doc.rect(cols[2].x, y, cols[2][1], 17, '#DDE4F0');
    cols.forEach(c => doc.text(c[2] === 'right' ? c.x + c[1] - 4 : c[2] === 'center' ? c.x + c[1] / 2 : c.x + 4, y + 11.5, c[0], { size: 7, bold: 1, color: MUT, align: c[2] }));
    doc.line(28, y + 17, doc.W - 28, y + 17, '#C9D1DC', 0.8); y += 17; };
  doc.addPage(); y = pdfHeader(doc, A, title, sub, true); head();
  st.rows.forEach((r, i) => {
    if (y + rh > top) { doc.addPage(); y = pdfHeader(doc, A, title, sub, false); head(); }
    const z = L.zoneOf(cls, i, st.rows.length, has), mid = y + rh / 2;
    doc.rect(cols[2].x, y, cols[2][1], rh, '#EEF2F9');
    if (z) doc.rect(28, y, 3, rh, z === 'up' ? OK : BAD);
    const medal = has && r.j && r.pos <= 3 && !z ? hx(MEDAL[r.pos - 1]) : null;
    doc.circle(cols[0].x + cols[0][1] / 2 + 1, mid, 6.2, z === 'up' ? OK : z === 'down' ? BAD : medal || '#EDF0F4');
    doc.text(cols[0].x + cols[0][1] / 2 + 1, mid + 2.6, r.pos, { size: 7.5, bold: 1, color: z ? '#FFFFFF' : INK, align: 'center' });
    avatarPDF(doc, A, S, r.id, cols[1].x + 10, mid, 5.9);
    let nx = cols[1].x + 21; const tags = [];
    if (z === 'up') tags.push(['sobe', OK]); if (z === 'down') tags.push(['cai', BAD]); if (r.pending && r.j) tags.push(['empate', '#C25E16']); if (r.player && r.player.status === 'inativo') tags.push(['inativo', '#7D8794']);
    const tagW = tags.reduce((s, t) => s + doc.width(t[0], 6.8, true) + 11, 0);
    nx += doc.text(nx, mid + 3, r.name, { size: 8.6, bold: 1, color: LINK, maxW: cols[1][1] - 26 - tagW }) + 4;
    tags.forEach(t => { nx += pill(doc, nx, mid, t[0], t[1], '#FFFFFF') + 3; });
    const sg = v => (v > 0 ? '+' : '') + v;
    const vals = [r.pts, r.j, r.v, r.d, r.v20, r.v21, r.woW, r.woL, r.sg, r.sp, sg(r.ss), r.gg, r.gp, sg(r.sga), String(r.aprov.toFixed(1)).replace('.', ',') + '%'];
    vals.forEach((v, k) => { const c = cols[k + 2]; doc.text(c.x + c[1] - 4, mid + 3, v, { size: k === 0 ? 9.4 : 8.2, bold: k === 0, color: k === 0 && r.pts < 0 ? BAD : INK, align: 'right' }); });
    const cc = cols[cols.length - 1]; doc.text(cc.x + 4, mid + 2.8, r.pending ? (r.j ? 'Empate pendente' : 'Sem partidas') : r.crit, { size: 7.2, color: MUT, maxW: cc[1] - 6 });
    y += rh;
    const cut = (z === 'up' && i === L.ZONES.B.promote - 1) || (L.zoneOf(cls, i + 1, st.rows.length, has) === 'down' && !z);
    doc.line(28, y, doc.W - 28, y, cut ? (z === 'up' ? OK : BAD) : LINEC, cut ? 1.2 : 0.5, cut ? [3, 2] : null);
  });
  y += 12; RANK_NOTES(cls).forEach(l => { if (y > doc.H - 32) { doc.addPage(); y = pdfHeader(doc, A, title, sub, false); } doc.text(28, y, l, { size: 7.2, color: MUT, maxW: doc.W - 56 }); y += 10.5; });
  pdfFooters(doc);
  return doc.save({ title: CFG.competition + ' — ' + title, author: CFG.club });
}
function gamesPDF(S, cls, list, A, title, sub) {
  const today = (A && A.today) || L.nowISO().slice(0, 10), doc = pdfDoc(A), ms = (list || L.allMatches(S, cls)).filter(m => !(m.vacant && !m.hId && !m.aId)), sub2 = (sub || 'Temporada completa') + ' · gerado em ' + stamp();
  const cols = [['Nº DO JOGO', 64], ['RODADA', 46], ['MANDANTE', 196], ['VISITANTE', 196], ['RESULTADO', 0]]; let x0 = 28; cols.forEach(c => { c.x = x0; if (!c[1]) c[1] = doc.W - 28 - x0; x0 += c[1]; });
  const rh = 16, gh = 18, top = doc.H - 32; let y, last = -1;
  const head = () => { doc.rect(28, y, doc.W - 56, 17, '#F2F5F9'); cols.forEach(c => doc.text(c.x + 6, y + 11.5, c[0], { size: 7, bold: 1, color: MUT })); doc.line(28, y + 17, doc.W - 28, y + 17, '#C9D1DC', 0.8); y += 17; };
  doc.addPage(); y = pdfHeader(doc, A, title, sub2, true); head();
  const all = L.allMatches(S, cls);
  ms.forEach(m => {
    if (m.month !== last) {
      if (y + gh + rh > top) { doc.addPage(); y = pdfHeader(doc, A, title, sub2, false); head(); }
      last = m.month; const mo = MONTHS[m.month], dn = all.filter(x => x.month === m.month && x.result).length;
      doc.rect(28, y, doc.W - 56, gh, hx(L.monthTint(m.month, 0.3))); doc.rect(28, y, 4, gh, hx(L.monthBar(m.month)));
      doc.text(38, y + 12.4, mo.name + '/2027', { size: 9.6, bold: 1 }); doc.text(38 + doc.width(mo.name + '/2027', 9.6, true) + 8, y + 12.4, 'rodadas ' + mo.rounds.map(r => L.pad(r)).join(', ') + ' · jogos ' + L.pad(mo.first, 3) + '–' + L.pad(mo.last, 3), { size: 8, color: MUT });
      doc.text(doc.W - 34, y + 12.4, dn + '/42 concluídas', { size: 8, color: MUT, align: 'right' }); y += gh;
    }
    if (y + rh > top) { doc.addPage(); y = pdfHeader(doc, A, title, sub2, false); head(); }
    const mid = y + rh / 2, r = m.result, wid = r && r.winnerId;
    doc.rect(28, y, doc.W - 56, rh, hx(L.roundTint(m))); doc.rect(28, y, 3, rh, hx(L.monthBar(m.month)));
    doc.text(cols[0].x + 6, mid + 3, m.code, { size: 8.6, bold: 1 }); doc.text(cols[1].x + 6, mid + 3, 'R' + L.pad(m.round), { size: 8, bold: 1, color: MUT });
    [[m.hId, m.hp, cols[2]], [m.aId, m.ap, cols[3]]].forEach(([id, pos, c]) => { const nm = id ? (L.playerById(S, id) || {}).display || '' : m.vacant ? L.byeLabel(S, cls, pos) : 'Posição ' + L.pad(pos);
      doc.text(c.x + 6, mid + 3, nm, { size: 8.6, bold: id ? !!(wid && id === wid) || !wid : false, italic: !id, color: !id ? '#9AA3B2' : wid ? (id === wid ? INK : '#9AA3B2') : LINK, maxW: c[1] - 10 }); });
    let x = cols[4].x + 6;
    if (r) {
      const ev = L.evaluate(r.type === 'wo' ? { type: 'wo', woWinner: r.woWinner } : { type: 'played', s1: r.s1, s2: r.s2, tb: r.tb }, S.settings), wp = ev.winner === 'H' ? ev.ptsH : ev.ptsA;
      if (r.type === 'wo') x += pill(doc, x, mid, 'W.O.', '#FDEADB', '#C25E16') + 6; else x += doc.text(x, mid + 3, L.scoreText(r), { size: 8.6, bold: 1 }) + 8;
      x += doc.text(x, mid + 3, 'Vitória ', { size: 8.4, color: INK });
      x += doc.text(x, mid + 3, (L.playerById(S, wid) || {}).display || '', { size: 8.4, bold: 1 }) + 6;
      const t = wp + ' pts', tw = doc.width(t, 8, true) + 10; doc.rrect(x, mid - 5.6, tw, 11.2, 3, '#FFFFFF', BLUE, 0.9); doc.text(x + 5, mid + 2.8, t, { size: 8, bold: 1, color: BLUE }); x += tw + 6;
      const pm = L.playedMonthOf(r); if (pm >= 0 && pm !== m.month) pill(doc, x, mid, 'realizado em ' + MONTHS[pm].short, '#EDF0F4', MUT);
    } else if (m.vacant) { pill(doc, x, mid, 'Bye', '#EDF0F4', '#9AA3B2');
    } else {
      x += pill(doc, x, mid, 'Pendente', '#EDF0F4', '#7D8794') + 5; const w = L.playWindow(S, cls, m.n);
      if (w.late) pill(doc, x, mid, 'jogo atrasado · ' + (w.from > 8 ? 'sem mês' : 'a partir de ' + MONTHS[w.from].short), '#FDEADB', '#C25E16');
      else if (L.matchStatus(m, today) === 'atrasada') pill(doc, x, mid, 'mês encerrado', '#FBE4E1', BAD);
    }
    y += rh; doc.line(28, y, doc.W - 28, y, '#FFFFFF', 0.6);
  });
  if (!ms.length) doc.text(28, y + 16, 'Nenhuma partida para exportar.', { size: 9, color: MUT });
  y += 12; if (y < doc.H - 32) doc.text(28, y, GAME_NOTES[0], { size: 7.2, color: MUT, maxW: doc.W - 56 });
  pdfFooters(doc);
  return doc.save({ title: CFG.competition + ' — ' + title, author: CFG.club });
}

const API = { periodText, classificationPDF, gamesPDF, classification, results, calendar, monthly, players, draw, balance, playerCal, dash, rules, fullReport };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.REPORTS = API;
})(typeof window !== 'undefined' ? window : this);
