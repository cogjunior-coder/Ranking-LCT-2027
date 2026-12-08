/* Testes automatizados (item 23). Executam sobre bases isoladas, nunca sobre a base oficial. */
(function (root) {
'use strict';
const L = root.LTC || require('./logic.js');
const X = root.XLSXW || require('./xlsx.js');
const R = root.REPORTS || require('./reports.js');
const PDF = root.PDFW || require('./pdf.js');
const { MONTHS } = L;
const END = '2027-12-15';
const NAMES = ['Ana', 'Bruno', 'Carla', 'Diego', 'Elisa', 'Fábio', 'Gabriela', 'Henrique', 'Isabela', 'João', 'Karina', 'Lucas', 'Marina', 'Nelson',
  'Olívia', 'Paulo', 'Quésia', 'Rafael', 'Sofia', 'Tiago', 'Úrsula', 'Vítor', 'Wanda', 'Xavier', 'Yara', 'Zeca', 'Alice', 'Bento'];
const SUR = ['Silva', 'Souza', 'Oliveira', 'Pereira', 'Costa', 'Rodrigues', 'Almeida', 'Nunes', 'Lima', 'Araújo', 'Barbosa', 'Ribeiro', 'Martins', 'Rocha'];
function fill(S, cls, n = 28) {
  for (let i = 0; i < n; i++) {
    const nm = NAMES[i] + ' ' + SUR[i % 14] + ' ' + (cls === 'A' ? 'Teste' : 'Prova') + ' ' + (i + 1);
    const r = L.addPlayer(S, { cls, insc: cls + '-' + L.pad(i + 1), name: nm, display: NAMES[i] + ' ' + SUR[i % 14].slice(0, 1) + '. ' + cls + (i + 1), date: '2027-02-01' });
    if (!r.ok) throw new Error(r.error);
  }
  return S;
}
function ready(classes = ['A']) {
  const S = L.newState();
  classes.forEach(c => { fill(S, c); L.closeRegistrations(S, c); const d = L.doDraw(S, c); if (!d.ok) throw new Error(d.error); const p = L.publish(S, c); if (!p.ok) throw new Error(p.error); });
  return S;
}
const dateIn = (m, d = 10) => MONTHS[m].key + '-' + L.pad(d);
const findGame = (S, cls, a, b) => L.allMatches(S, cls).find(m => (m.hId === a && m.aId === b) || (m.hId === b && m.aId === a));
// Lança resultado com vitória de `w` sobre o outro jogador da partida m
function win(S, cls, m, w, kind = '63', day = 10) {
  const H = m.hId === w;
  const sc = { '63': [[6, 3], [6, 3], null], '60': [[6, 0], [6, 0], null], '64': [[6, 4], [6, 4], null], '21': [[6, 4], [3, 6], [10, 8]] }[kind];
  const f = s => (H ? s : [s[1], s[0]]);
  const input = kind === 'wo' ? { type: 'wo', woWinner: H ? 'H' : 'A', date: dateIn(m.month, day) }
    : { type: 'played', s1: f(sc[0]), s2: f(sc[1]), tb: sc[2] ? f(sc[2]) : null, date: dateIn(m.month, day) };
  const r = L.saveResult(S, cls, m.n, input, END);
  if (!r.ok) throw new Error(m.code + ': ' + r.error);
  return r;
}
const ids = (S, cls) => L.posMap(S, cls).slice();
function randomFill(S, cls, rnd, frac = 0.7) {
  L.allMatches(S, cls).forEach(m => {
    if (rnd() > frac) return;
    const w = rnd() < 0.5 ? m.hId : m.aId, k = rnd();
    win(S, cls, m, w, k < 0.08 ? 'wo' : k < 0.35 ? '21' : k < 0.6 ? '64' : '63', 1 + Math.floor(rnd() * 27));
  });
}
const T = [];
const t = (id, group, name, fn) => T.push({ id, group, name, fn });
const eq = (a, b, msg) => { if (a !== b) throw new Error((msg || '') + ' esperado ' + JSON.stringify(b) + ', obtido ' + JSON.stringify(a)); };
const yes = (c, msg) => { if (!c) throw new Error(msg || 'condição falsa'); };

// 23.1 Inscrições
t(1, 'Inscrições', 'Cadastro de 28 jogadores em uma classe', () => { const S = fill(L.newState(), 'A'); eq(L.classPlayers(S, 'A').length, 28); });
t(2, 'Inscrições', 'Bloqueio do 29º jogador', () => { const S = fill(L.newState(), 'A'); const r = L.addPlayer(S, { cls: 'A', insc: 'A-99', name: 'Extra Jogador', display: 'Extra' }); yes(!r.ok && /Limite/.test(r.error), r.error); });
t(3, 'Inscrições', 'Bloqueio de inscrições duplicadas', () => { const S = fill(L.newState(), 'A', 3); const p = S.players[0];
  const r1 = L.addPlayer(S, { cls: 'A', insc: 'A-50', name: p.name.toUpperCase(), display: 'Outro' }); const r2 = L.addPlayer(S, { cls: 'A', insc: p.insc, name: 'Nome Diferente', display: 'Dif' });
  yes(!r1.ok && !r2.ok, 'duplicidade aceita'); });
t(4, 'Inscrições', 'Bloqueio de inscrição simultânea nas duas classes', () => { const S = fill(L.newState(), 'A', 2); const r = L.addPlayer(S, { cls: 'B', insc: 'B-01', name: S.players[0].name, display: 'X' }); yes(!r.ok && /duas classes/.test(r.error), r.error); });
t(5, 'Inscrições', 'Sorteio a qualquer momento: a partir do 1º inscrito, com inscrições abertas e Byes em ordem', () => { const S0 = L.newState(); yes(!L.canDraw(S0, 'A').ok, 'sorteio sem inscritos');
  const S = fill(L.newState(), 'A', 1); yes(L.canDraw(S, 'A').ok, L.canDraw(S, 'A').reasons.join(' ')); const d = L.doDraw(S, 'A'); yes(d.ok, d.error); eq(L.vacantPositions(S, 'A').length, 27);
  eq(L.vacantPositions(S, 'A').map(p => L.byeNumber(S, 'A', p)).join(), Array.from({ length: 27 }, (_, i) => i + 1).join());
  const S2 = fill(L.newState(), 'A', 15); const d2 = L.doDraw(S2, 'A'); yes(d2.ok, d2.error); eq(L.vacantPositions(S2, 'A').length, 13); yes(L.validateDraw(S2, 'A').ok);
  const r = L.addPlayer(S2, { cls: 'A', insc: 'A-50', name: 'Depois do Sorteio', display: 'Depois', date: '2027-02' }); yes(r.ok && r.position, r.error); eq(L.vacantPositions(S2, 'A').length, 12); });
t(6, 'Inscrições', 'Preservação do histórico após inativação', () => { const S = ready(); const m = L.match(S, 'A', 1); win(S, 'A', m, m.hId);
  const r = L.setPlayerStatus(S, m.aId, 'inativo', 'Desistência'); yes(r.ok, r.error); yes(!!S.results.A[1], 'resultado removido'); eq(L.playerMatches(S, 'A', m.aId).length, 27);
  yes(L.standings(S, 'A', { mode: 'season' }).rows.some(x => x.id === m.aId), 'jogador sumiu da classificação'); yes(!L.deletePlayer(S, m.aId).ok, 'exclusão permitida'); });
// 23.2 Calendário
const V = () => L.validateBase(L.newState().base);
const vt = (id, name, key) => t(id, 'Calendário', name, () => { const v = V(); const x = v.tests.find(q => q.id === key); yes(x && x.ok, x && x.detail); });
vt(7, 'Exatamente 28 posições', 'pos'); vt(8, 'Exatamente 27 rodadas', 'rounds'); vt(9, 'Exatamente 14 partidas por rodada', 'perRound'); vt(10, 'Exatamente 378 partidas por classe', 'total');
vt(11, 'Exatamente 42 partidas por mês', 'perMonth'); vt(12, 'Exatamente 27 partidas por jogador', 'perPlayer'); vt(13, 'Três partidas por jogador por mês', 'perPlayerMonth');
vt(14, 'Uma partida por jogador por rodada', 'perPlayerRound'); vt(15, 'Ausência de confrontos duplicados', 'dup'); vt(16, 'Ausência de confronto contra si mesmo', 'self');
t(17, 'Calendário', 'Numeração única e sequencial 001 a 378 por classe', () => { const S = ready(); const c = L.allMatches(S, 'A').map(m => m.code); eq(new Set(c).size, 378); eq(c[0], 'A-001'); eq(c[41], 'A-042'); eq(c[42], 'A-043'); eq(c[377], 'A-378'); });
t(18, 'Calendário', 'Preservação da numeração após alterações de agendamento', () => { const S = ready(); const before = JSON.stringify(S.base.games); const m0 = L.match(S, 'A', 50);
  yes(L.scheduleMatch(S, 'A', 50, { date: '2027-04-12', time: '09:00', court: '1' }, '2027-04-01').ok); yes(L.scheduleMatch(S, 'A', 50, { date: '2027-04-20', time: '10:00' }, '2027-04-01').ok);
  const m1 = L.match(S, 'A', 50); eq(m1.code, m0.code); eq(m1.hId, m0.hId); eq(m1.round, m0.round); eq(JSON.stringify(S.base.games), before); });
// 23.3 Mandos
vt(19, 'Exatamente 14 posições com 14 mandos e 13 visitas', 'h14'); vt(20, 'Exatamente 14 posições com 13 mandos e 14 visitas', 'h13');
vt(21, 'Diferença máxima de um jogo entre mandos e visitas', 'diff1'); vt(22, 'Total de 378 mandos e 378 visitas por classe', 'totHA');
t(23, 'Mandos', 'Verificação do equilíbrio mensal', () => { const br = L.balanceReport(L.newState().base); yes(br.every(r => r.monthly.every(m => m.h + m.a === 3 && m.h >= 1 && m.a >= 1)), 'mês desequilibrado'); });
t(24, 'Mandos', 'Identificação de meses com três mandos ou três visitas', () => { const b = L.clone(L.newState().base); // força exceção e verifica a detecção
  const g = b.games.find(x => x[0] === 2 && (x[1] === 1 || x[2] === 1)); if (g[1] === 1) [g[1], g[2]] = [g[2], g[1]]; const g2 = b.games.find(x => x[0] === 1 && (x[1] === 1 || x[2] === 1)); if (g2[1] === 1) [g2[1], g2[2]] = [g2[2], g2[1]];
  const g3 = b.games.find(x => x[0] === 3 && (x[1] === 1 || x[2] === 1)); if (g3[1] === 1) [g3[1], g3[2]] = [g3[2], g3[1]];
  const r = L.balanceReport(b).find(x => x.pos === 1); yes(r.monthExc.includes('Mar'), 'exceção não detectada'); eq(V().exceptions, 0, 'base oficial'); });
t(25, 'Mandos', 'Verificação das maiores sequências consecutivas', () => { const br = L.balanceReport(L.newState().base); yes(br.every(r => r.maxH <= 2 && r.maxA <= 2), 'sequência > 2'); });
// 23.4 Sorteio
t(26, 'Sorteio', 'Todos os 28 jogadores vinculados a posições distintas', () => { const S = ready(); const m = ids(S, 'A'); eq(m.length, 28); eq(new Set(m).size, 28); yes(m.every(id => L.playerById(S, id).cls === 'A')); });
t(27, 'Sorteio', 'Ausência de posições duplicadas', () => { const S = ready(); const pos = L.classPlayers(S, 'A').map(p => L.positionOf(S, 'A', p.id)); eq(new Set(pos).size, 28); yes(pos.every(p => p >= 1 && p <= 28)); });
t(28, 'Sorteio', 'Ausência de jogadores duplicados', () => { const S = ready(); eq(new Set(ids(S, 'A')).size, 28); yes(L.validateDraw(S, 'A').ok); });
t(29, 'Sorteio', 'Preservação do calendário-base após o sorteio', () => { const S = L.newState(); const b = JSON.stringify(S.base.games); fill(S, 'A'); L.closeRegistrations(S, 'A'); L.doDraw(S, 'A'); eq(JSON.stringify(S.base.games), b); });
t(30, 'Sorteio', 'Preservação dos mandos após o sorteio', () => { const S = ready(); L.allMatches(S, 'A').forEach(m => { const g = S.base.games[m.n - 1]; eq(L.positionOf(S, 'A', m.hId), g[1]); eq(L.positionOf(S, 'A', m.aId), g[2]); }); });
t(31, 'Sorteio', 'Preservação do sorteio após atualização da interface', () => { const S = ready(); const S2 = L.fromDocs(JSON.parse(JSON.stringify(L.toDocs(S)))); eq(JSON.stringify(L.posMap(S2, 'A')), JSON.stringify(L.posMap(S, 'A'))); });
t(32, 'Sorteio', 'Bloqueio de novo sorteio após o primeiro resultado', () => { const S = ready(); const m = L.match(S, 'A', 1); win(S, 'A', m, m.hId);
  yes(!L.canDraw(S, 'A').ok); yes(!L.cancelPublication(S, 'A', 'teste').ok, 'cancelamento permitido'); yes(!L.doDraw(S, 'A').ok); });
// 23.5 Pontuação e placares
const ev = i => L.evaluate(i, { mtbAsGame: true });
t(33, 'Pontuação', 'Vitória 6x3 6x4: 150 x 0', () => { const e = ev({ type: 'played', s1: [6, 3], s2: [6, 4] }); yes(e.ok); eq(e.ptsH, 150); eq(e.ptsA, 0); eq(e.setsH, 2); eq(e.gamesH, 12); eq(e.gamesA, 7); });
t(34, 'Pontuação', 'Vitória 6x4 3x6 10x8: 100 x 50 (games 10x10)', () => { const e = ev({ type: 'played', s1: [6, 4], s2: [3, 6], tb: [10, 8] }); yes(e.ok); eq(e.ptsH, 100); eq(e.ptsA, 50); eq(e.gamesH, 10); eq(e.gamesA, 10); eq(e.setsH, 2); eq(e.setsA, 1); });
t(35, 'Pontuação', 'Vitória por W.O.: 150 x -25', () => { const e = ev({ type: 'wo', woWinner: 'H' }); eq(e.ptsH, 150); eq(e.ptsA, -25); eq(e.gamesH, 12); eq(e.setsA, 0); });
t(36, 'Pontuação', 'W.O. com vencedor visitante: inversão correta', () => { const e = ev({ type: 'wo', woWinner: 'A' }); eq(JSON.stringify(e.s1), '[0,6]'); eq(JSON.stringify(e.s2), '[0,6]'); eq(e.ptsA, 150); eq(e.ptsH, -25); eq(e.gamesA, 12); });
t(37, 'Placares', 'Match tie-break 12x10 válido', () => yes(L.validMTB(12, 10)));
t(38, 'Placares', 'Match tie-break 10x9 inválido', () => yes(!L.validMTB(10, 9)));
t(39, 'Placares', 'Match tie-break 11x8 inválido', () => yes(!L.validMTB(11, 8) && !L.validMTB(12, 9) && !L.validMTB(9, 7) && L.validMTB(10, 0) && L.validMTB(10, 8) && L.validMTB(13, 11)));
t(40, 'Placares', 'Set 7x6 válido', () => yes(L.validSet(7, 6) && L.validSet(6, 7) && L.validSet(7, 5) && L.validSet(0, 6)));
t(41, 'Placares', 'Set 6x5 inválido', () => yes(!L.validSet(6, 5) && !L.validSet(5, 6)));
t(42, 'Placares', 'Set 7x4 inválido', () => yes(!L.validSet(7, 4) && !L.validSet(8, 6) && !L.validSet(6, 6)));
t(43, 'Placares', 'Bloqueio de match tie-break após 2x0', () => yes(!ev({ type: 'played', s1: [6, 3], s2: [6, 4], tb: [10, 5] }).ok));
t(44, 'Placares', 'Obrigatoriedade do match tie-break após 1x1', () => yes(!ev({ type: 'played', s1: [6, 3], s2: [4, 6] }).ok));
t(45, 'Pontuação', 'Pontuação acumulada negativa permitida', () => { const S = ready(); const p = ids(S, 'A')[0]; L.allMatches(S, 'A').filter(m => (m.hId === p || m.aId === p) && m.month === 0).slice(0, 2).forEach(m => win(S, 'A', m, m.hId === p ? m.aId : m.hId, 'wo'));
  eq(L.computeStats(S, 'A', { mode: 'season' }).stats[p].pts, -50); });
// 23.6 Resultados
t(46, 'Resultados', 'Bloqueio de resultado sem partida vinculada', () => { const S = ready(); yes(!L.saveResult(S, 'A', 0, { type: 'wo', woWinner: 'H', date: '2027-03-10' }, END).ok); yes(!L.saveResult(S, 'A', 379, { type: 'wo', woWinner: 'H', date: '2027-03-10' }, END).ok); });
t(47, 'Resultados', 'Bloqueio de resultado duplicado', () => { const S = ready(); const m = L.match(S, 'A', 3); win(S, 'A', m, m.hId); const r = L.saveResult(S, 'A', 3, { type: 'wo', woWinner: 'A', date: '2027-03-11' }, END); yes(!r.ok, 'edição sem motivo aceita');
  const v = L.validateResult(S, 'A', 3, { type: 'wo', woWinner: 'A', date: '2027-03-11' }, END); yes(!v.ok && v.errors.some(e => /duplicado/.test(e))); });
t(48, 'Resultados', 'Bloqueio da quarta partida no mesmo mês', () => { const S = ready(); const p = ids(S, 'A')[0];
  const ms = L.playerMatches(S, 'A', p); ms.filter(m => m.month === 0).forEach((m, i) => win(S, 'A', m, p, '63', 5 + i));
  eq(L.playerCounts(S, 'A', p).byRef[0], 3); const apr = ms.find(m => m.month === 1);
  const r = L.saveResult(S, 'A', apr.n, { type: 'played', s1: [6, 1], s2: [6, 1], month: 0 }, END); yes(!r.ok && /deve ser realizada em Abril/.test(r.error), r.error); });
t(49, 'Resultados', 'Bloqueio de resultados fora da temporada', () => { const S = ready(); yes(!L.saveResult(S, 'A', 1, { type: 'wo', woWinner: 'H', month: 9 }, END).ok); yes(!L.saveResult(S, 'A', 1, { type: 'wo', woWinner: 'H', date: '2027-02-27' }, END).ok); yes(!L.saveResult(S, 'A', 378, { type: 'wo', woWinner: 'H', date: '2027-12-02' }, END).ok); });
t(50, 'Resultados', 'Bloqueio de resultados com data efetiva futura', () => { const S = ready(); const r = L.saveResult(S, 'A', 1, { type: 'played', s1: [6, 1], s2: [6, 1], date: '2027-03-20' }, '2027-03-15'); yes(!r.ok && /futura/.test(r.error), r.error); });
t(51, 'Resultados', 'Edição de resultado com recálculo integral', () => { const S = ready(); const m = L.match(S, 'A', 5); win(S, 'A', m, m.hId);
  eq(L.computeStats(S, 'A', { mode: 'season' }).stats[m.hId].pts, 150);
  const r = L.saveResult(S, 'A', 5, { type: 'played', s1: [6, 4], s2: [3, 6], tb: [8, 10], date: '2027-03-12' }, END, 'Súmula corrigida'); yes(r.ok, r.error);
  const st = L.computeStats(S, 'A', { mode: 'season' }).stats; eq(st[m.hId].pts, 50); eq(st[m.aId].pts, 100); eq(st[m.aId].v, 1); eq(st[m.hId].v, 0); });
t(52, 'Resultados', 'Exclusão de resultado com recálculo integral', () => { const S = ready(); const m = L.match(S, 'A', 6); win(S, 'A', m, m.aId); yes(L.deleteResult(S, 'A', 6, 'Lançamento indevido').ok);
  const st = L.computeStats(S, 'A', { mode: 'season' }).stats; eq(st[m.aId].pts, 0); eq(st[m.aId].j, 0); eq(L.monthlyControl(S, 'A').find(r => r.id === m.aId).total, 0); });
t(53, 'Resultados', 'Retorno da partida ao status apropriado após exclusão', () => { const S = ready(); yes(L.scheduleMatch(S, 'A', 7, { date: '2027-03-08', time: '08:00' }, '2027-03-01').ok);
  const m = L.match(S, 'A', 7); win(S, 'A', m, m.hId, '63', 8); yes(L.deleteResult(S, 'A', 7, 'teste').ok); const m2 = L.match(S, 'A', 7);
  eq(L.matchStatus(m2, '2027-03-20'), 'agendada'); eq(L.matchStatus(m2, '2027-04-02'), 'atrasada'); eq(m2.code, 'A-007'); eq(m2.hId, m.hId); });
t(54, 'Resultados', 'Atualização simultânea do Dashboard, calendário e classificação', () => { const S = ready(); const d0 = L.dashboard(S, ['A'], 'season', END); const m = L.match(S, 'A', 9); win(S, 'A', m, m.hId);
  const d1 = L.dashboard(S, ['A'], 'season', END); eq(d1.concluidas, d0.concluidas + 1); eq(L.matchStatus(L.match(S, 'A', 9), END), 'realizada');
  eq(L.standings(S, 'A', { mode: 'season' }).rows[0].id, m.hId); eq(L.monthlyControl(S, 'A').find(r => r.id === m.hId).months[0], 1); });
// 23.7 Classificação
function trio() { const S = ready(); const p = ids(S, 'A'); return { S, p }; }
t(55, 'Classificação', 'Ordenação por pontos', () => { const { S, p } = trio(); win(S, 'A', findGame(S, 'A', p[0], p[1]), p[0]); win(S, 'A', findGame(S, 'A', p[2], p[3]), p[2], '21');
  const r = L.standings(S, 'A', { mode: 'season' }).rows; eq(r[0].id, p[0]); eq(r[1].id, p[2]); eq(r[2].id, p[3]); eq(r[0].crit, 'Pontos'); });
t(56, 'Classificação', 'Desempate por número de vitórias', () => { const { S, p } = trio();
  win(S, 'A', findGame(S, 'A', p[0], p[5]), p[0], '21'); win(S, 'A', findGame(S, 'A', p[0], p[6]), p[0], '21'); win(S, 'A', findGame(S, 'A', p[0], p[7]), p[7], '21');
  win(S, 'A', findGame(S, 'A', p[1], p[8]), p[1], '63'); win(S, 'A', findGame(S, 'A', p[1], p[9]), p[9], '21'); win(S, 'A', findGame(S, 'A', p[1], p[10]), p[10], '21');
  const r = L.standings(S, 'A', { mode: 'season' }).rows, a = r.findIndex(x => x.id === p[0]), b = r.findIndex(x => x.id === p[1]);
  eq(r[a].pts, r[b].pts); yes(a < b, 'ordem'); eq(r[b].crit === 'Vitórias' || r[a + 1].crit === 'Vitórias', true); });
t(57, 'Classificação', 'Desempate por saldo de sets', () => { const { S, p } = trio(); win(S, 'A', findGame(S, 'A', p[0], p[5]), p[0], '63');
  win(S, 'A', findGame(S, 'A', p[1], p[6]), p[1], '21'); win(S, 'A', findGame(S, 'A', p[1], p[7]), p[7], '21');
  const r = L.standings(S, 'A', { mode: 'season' }).rows, a = r.findIndex(x => x.id === p[0]), b = r.findIndex(x => x.id === p[1]); eq(r[a].pts, r[b].pts); eq(r[a].v, r[b].v); eq(a + 1, b); eq(r[b].crit, 'Saldo de sets'); });
t(58, 'Classificação', 'Desempate por saldo de games', () => { const { S, p } = trio(); win(S, 'A', findGame(S, 'A', p[0], p[5]), p[0], '60'); win(S, 'A', findGame(S, 'A', p[1], p[6]), p[1], '64');
  const r = L.standings(S, 'A', { mode: 'season' }).rows; eq(r[0].id, p[0]); eq(r[1].id, p[1]); eq(r[1].crit, 'Saldo de games'); });
t(59, 'Classificação', 'Confronto direto entre dois jogadores', () => { const { S, p } = trio(); win(S, 'A', findGame(S, 'A', p[0], p[1]), p[1]); win(S, 'A', findGame(S, 'A', p[0], p[5]), p[0]); win(S, 'A', findGame(S, 'A', p[1], p[6]), p[6]);
  const r = L.standings(S, 'A', { mode: 'season' }).rows, a = r.findIndex(x => x.id === p[0]), b = r.findIndex(x => x.id === p[1]); eq(r[a].pts, r[b].pts); eq(r[a].sga, r[b].sga); eq(b + 1, a); eq(r[a].crit, 'Confronto direto'); });
t(60, 'Classificação', 'Confronto direto entre múltiplos jogadores', () => { const { S, p } = trio(); const [x, y, z] = p;
  win(S, 'A', findGame(S, 'A', x, y), x); win(S, 'A', findGame(S, 'A', x, z), x); win(S, 'A', findGame(S, 'A', y, z), y);
  win(S, 'A', findGame(S, 'A', y, p[3]), y); win(S, 'A', findGame(S, 'A', z, p[4]), z); win(S, 'A', findGame(S, 'A', z, p[5]), z);
  win(S, 'A', findGame(S, 'A', x, p[6]), p[6]); win(S, 'A', findGame(S, 'A', x, p[7]), p[7]); win(S, 'A', findGame(S, 'A', y, p[8]), p[8]);
  const r = L.standings(S, 'A', { mode: 'season' }).rows.slice(0, 3); eq(r.map(q => q.id).join(), [x, y, z].join()); yes(r.every(q => q.pts === 300 && q.v === 2 && q.ss === 0 && q.sga === 0), 'empate artificial falhou');
  eq(r[1].crit, 'Confronto direto'); eq(r[2].crit, 'Confronto direto'); });
function circular() { const { S, p } = trio(); const [a, b, c] = p; win(S, 'A', findGame(S, 'A', a, b), a); win(S, 'A', findGame(S, 'A', b, c), b); win(S, 'A', findGame(S, 'A', c, a), c); return { S, p, g: [a, b, c] }; }
t(61, 'Classificação', 'Tratamento de confronto direto circular', () => { const { S, g } = circular(); const st = L.standings(S, 'A', { mode: 'season' });
  const tri = st.rows.filter(r => g.includes(r.id)); yes(tri.every(r => r.pending && r.pos === 1), 'circular não ficou pendente'); yes(st.pending.some(q => q.ids.length === 3)); });
t(62, 'Classificação', 'Sorteio de desempate', () => { const { S, g } = circular(); const r = L.tieBreakDraw(S, 'A', { mode: 'season' }, g); yes(r.ok, r.error);
  const rows = L.standings(S, 'A', { mode: 'season' }).rows.slice(0, 3); eq(rows.map(q => q.pos).join(), '1,2,3'); yes(rows.every(q => q.how === 'Sorteio')); eq(rows.map(q => q.id).join(), r.draw.order.join()); });
t(63, 'Classificação', 'Preservação do resultado do sorteio', () => { const { S, g } = circular(); const r = L.tieBreakDraw(S, 'A', { mode: 'season' }, g); const S2 = L.fromDocs(JSON.parse(JSON.stringify(L.toDocs(S))));
  for (let i = 0; i < 3; i++) eq(L.standings(S2, 'A', { mode: 'season' }).rows.slice(0, 3).map(q => q.id).join(), r.draw.order.join()); });
t(64, 'Classificação', 'Reavaliação do empate após alteração de resultados', () => { const { S, g, p } = circular(); L.tieBreakDraw(S, 'A', { mode: 'season' }, g);
  win(S, 'A', findGame(S, 'A', g[0], p[9]), g[0]); L.refreshTieDraws(S); eq(S.tieDraws[0].status, 'invalidado');
  L.deleteResult(S, 'A', findGame(S, 'A', g[0], p[9]).n, 'teste'); const st = L.standings(S, 'A', { mode: 'season' }); yes(st.rows.filter(r => g.includes(r.id)).every(r => r.pending), 'sorteio invalidado reaplicado'); });
t(65, 'Classificação', 'Classificação mensal', () => { const { S, p } = trio(); const ms = L.playerMatches(S, 'A', p[0]); win(S, 'A', ms.find(m => m.month === 0), p[0]); win(S, 'A', ms.find(m => m.month === 1), p[0]);
  eq(L.standings(S, 'A', { mode: 'month', m: 1 }).stats[p[0]].pts, 150); eq(L.standings(S, 'A', { mode: 'month', m: 2 }).stats[p[0]].j, 0); });
t(66, 'Classificação', 'Classificação acumulada até determinado mês', () => { const { S, p } = trio(); const ms = L.playerMatches(S, 'A', p[0]); [0, 1, 3].forEach(mi => win(S, 'A', ms.find(m => m.month === mi), p[0]));
  eq(L.standings(S, 'A', { mode: 'upto', m: 2 }).stats[p[0]].pts, 300); eq(L.standings(S, 'A', { mode: 'upto', m: 3 }).stats[p[0]].pts, 450); eq(L.standings(S, 'A', { mode: 'season' }).stats[p[0]].j, 3); });
// 23.8 Consistência global
let G = null; function big() { if (G) return G; const S = ready(['A', 'B']); const rnd = L.mulberry32(7); randomFill(S, 'A', rnd, 0.8); randomFill(S, 'B', rnd, 0.5); G = S; return S; }
const sum = (S, cls, k) => Object.values(L.computeStats(S, cls, { mode: 'season' }).stats).reduce((s, x) => s + x[k], 0);
const both = f => ['A', 'B'].forEach(c => f(big(), c));
t(67, 'Consistência', 'Soma das vitórias = soma das derrotas', () => both((S, c) => eq(sum(S, c, 'v'), sum(S, c, 'd'), c)));
t(68, 'Consistência', 'Soma dos sets ganhos = soma dos sets perdidos', () => both((S, c) => eq(sum(S, c, 'sg'), sum(S, c, 'sp'), c)));
t(69, 'Consistência', 'Soma dos games ganhos = soma dos games perdidos', () => both((S, c) => eq(sum(S, c, 'gg'), sum(S, c, 'gp'), c)));
t(70, 'Consistência', 'Soma dos saldos de sets = 0', () => both((S, c) => eq(sum(S, c, 'ss'), 0, c)));
t(71, 'Consistência', 'Soma dos saldos de games = 0', () => both((S, c) => eq(sum(S, c, 'sga'), 0, c)));
t(72, 'Consistência', 'Jogos disputados = 2 × partidas concluídas', () => both((S, c) => eq(sum(S, c, 'j'), 2 * Object.keys(S.results[c]).length, c)));
const kinds = (S, c) => { const r = Object.values(S.results[c]); return { wo: r.filter(x => x.type === 'wo').length, pl: r.filter(x => x.type === 'played').length }; };
t(73, 'Consistência', 'Cada partida em quadra distribui exatamente 150 pontos', () => both((S, c) => Object.values(S.results[c]).filter(r => r.type === 'played').forEach(r => { const e = L.evaluate(r, S.settings); eq(e.ptsH + e.ptsA, 150); })));
t(74, 'Consistência', 'Cada W.O. distribui saldo líquido de 125 pontos', () => both((S, c) => Object.values(S.results[c]).filter(r => r.type === 'wo').forEach(r => { const e = L.evaluate(r, S.settings); eq(e.ptsH + e.ptsA, 125); })));
t(75, 'Consistência', 'Pontuação total = 150 × em quadra + 125 × W.O.', () => both((S, c) => { const k = kinds(S, c); eq(sum(S, c, 'pts'), 150 * k.pl + 125 * k.wo, c); }));
t(76, 'Consistência', 'Consistência entre calendário, resultados, classificação e controle mensal', () => both((S, c) => {
  const done = L.allMatches(S, c).filter(m => ['realizada', 'wo'].includes(L.matchStatus(m, END))).length; eq(done, Object.keys(S.results[c]).length);
  eq(L.monthlyControl(S, c).reduce((s, r) => s + r.total, 0), 2 * done); eq(L.dashboard(S, [c], 'season', END).concluidas, done);
  const mc = L.monthlyControl(S, c); yes(mc.every(r => r.months.every(v => v <= 3) && r.total <= 27));
  const st = L.computeStats(S, c, { mode: 'season' }).stats; mc.forEach(r => eq(st[r.id].j, r.total)); }));
// 23.9 Exportação e armazenamento
const xv = (sheets, fmt) => { const b = X.build(Array.isArray(sheets) ? sheets : [sheets], { format: fmt }); const v = X.verify(b); yes(v.ok, v.errors.join(' ')); return b; };
t(77, 'Exportação', 'Exportação da classificação', () => xv(R.classification(big(), 'A', { mode: 'season' })));
t(78, 'Exportação', 'Exportação dos resultados', () => xv(R.results(big(), 'B')));
t(79, 'Exportação', 'Exportação do calendário', () => xv(R.calendar(big(), 'A', null, null, END)));
t(80, 'Exportação', 'Exportação do sorteio', () => xv(R.draw(big(), 'A')));
t(81, 'Exportação', 'Exportação do relatório completo (15 abas)', () => { const sh = R.fullReport(big(), END); eq(sh.length, 15); xv(sh); });
t(82, 'Exportação', 'Validação do formato real dos arquivos Excel', () => { const b = xv(R.rules(big())); eq(X.verify(b).format, 'xlsx'); eq(X.verify(X.build([R.rules(big())], { format: 'xlsm' })).format, 'xlsm');
  eq(X.crc32(new TextEncoder().encode('123456789')).toString(16), 'cbf43926'); });
t(83, 'Backup', 'Exportação de backup', () => { const b = L.exportBackup(big()); eq(b.format, L.CFG.backupFormat); yes(JSON.stringify(b).length > 1000); });
t(84, 'Backup', 'Restauração de backup', () => { const b = JSON.parse(JSON.stringify(L.exportBackup(big()))); const r = L.restoreBackup(b); yes(r.ok, r.error);
  eq(JSON.stringify(r.state.results), JSON.stringify(big().results)); eq(r.state.players.length, 56); });
t(85, 'Backup', 'Bloqueio de backup inválido', () => { const b = JSON.parse(JSON.stringify(L.exportBackup(big()))); b.data.base.games[0][2] = b.data.base.games[0][1]; yes(!L.validateBackup(b).ok);
  const c = JSON.parse(JSON.stringify(L.exportBackup(big()))); c.data.results.A['1'].s1 = [6, 5]; yes(!L.validateBackup(c).ok); yes(!L.validateBackup({ foo: 1 }).ok); yes(!L.validateBackup(null).ok); });
t(86, 'Backup', 'Preservação dos dados entre sessões (documentos persistidos)', () => { const S = big(); const S2 = L.fromDocs(JSON.parse(JSON.stringify(L.toDocs(S))));
  ['results', 'sched', 'draws', 'classes', 'settings', 'base'].forEach(k => eq(JSON.stringify(S2[k]), JSON.stringify(S[k]), k)); eq(S2.audit.length, S.audit.length);
  eq(JSON.stringify(S2.players), JSON.stringify(S.players.map(L.scrub)), 'players (sem dados pessoais)'); });
t(87, 'Backup', 'Preservação do calendário e do sorteio após restauração', () => { const r = L.restoreBackup(JSON.parse(JSON.stringify(L.exportBackup(big())))).state;
  eq(JSON.stringify(r.base.games), JSON.stringify(big().base.games)); eq(JSON.stringify(L.posMap(r, 'A')), JSON.stringify(L.posMap(big(), 'A'))); eq(L.classStatus(r, 'A'), 'andamento'); });
// Regra do mês de realização (inscrições tardias)
function lateReady(date) { const S = ready(); const p = ids(S, 'A')[0]; L.playerById(S, p).date = date; return { S, p }; }
const opp = (S, m, p) => (m.hId === p ? m.aId : m.hId);
t(88, 'Mês de realização', 'Inscrito em maio realiza jogos atrasados de março e abril a partir de maio', () => { const { S, p } = lateReady('2027-05');
  const ms = L.playerMatches(S, 'A', p), mar = ms.find(m => m.month === 0), apr = ms.find(m => m.month === 1);
  const w = L.playWindow(S, 'A', mar.n); yes(w.late && w.from === 2 && w.to === 8, JSON.stringify(w));
  yes(L.saveResult(S, 'A', mar.n, { type: 'played', s1: [6, 2], s2: [6, 2], month: 2, date: '2027-05-20' }, END).ok, 'março em maio');
  const r = L.saveResult(S, 'A', apr.n, { type: 'played', s1: [6, 2], s2: [6, 2], month: 8 }, END); yes(r.ok, r.error); eq(S.results.A[apr.n].month, 8); });
t(89, 'Mês de realização', 'Jogo atrasado não pode ser realizado antes do mês de inscrição', () => { const { S, p } = lateReady('2027-05');
  const ms = L.playerMatches(S, 'A', p); const mar = ms.find(m => m.month === 0), may = ms.find(m => m.month === 2);
  yes(!L.saveResult(S, 'A', mar.n, { type: 'wo', woWinner: 'H', month: 1 }, END).ok, 'março em abril aceito'); yes(!L.saveResult(S, 'A', may.n, { type: 'wo', woWinner: 'H', month: 1 }, END).ok, 'maio em abril aceito');
  yes(L.saveResult(S, 'A', may.n, { type: 'wo', woWinner: 'H', month: 2 }, END).ok, 'maio em maio'); });
t(90, 'Mês de realização', 'Ambos inscritos antes do mês: partida só no próprio mês', () => { const S = ready(); const m = L.match(S, 'A', 1);
  yes(!L.playWindow(S, 'A', 1).late); yes(!L.saveResult(S, 'A', 1, { type: 'wo', woWinner: 'H', month: 1 }, END).ok); yes(L.saveResult(S, 'A', 1, { type: 'wo', woWinner: 'H', month: 0 }, END).ok); });
t(91, 'Mês de realização', 'Inscrição por mês/ano: jogos do próprio mês são regulares; anteriores, atrasados', () => {
  const S = L.newState(); const r = L.addPlayer(S, { cls: 'A', insc: 'A-01', name: 'Teste Mes Ano', display: 'Teste', date: '2027-04' }); yes(r.ok, r.error); eq(r.player.date, '2027-04-01'); eq(L.fmtMonthYear(r.player.date), 'abr/2027');
  yes(!L.addPlayer(S, { cls: 'A', insc: 'A-02', name: 'Teste Invalido', display: 'Inv', date: '2027-13' }).ok, 'mês 13 aceito');
  const { S: S2, p } = lateReady('2027-04'); const ms = L.playerMatches(S2, 'A', p), mar = ms.find(m => m.month === 0), apr = ms.find(m => m.month === 1);
  const w1 = L.playWindow(S2, 'A', mar.n), w2 = L.playWindow(S2, 'A', apr.n); yes(w1.late && w1.from === 1, 'março deveria ser atrasado a partir de abril'); yes(!w2.late, 'abril deveria ser regular');
  yes(!L.saveResult(S2, 'A', apr.n, { type: 'wo', woWinner: 'H', month: 2 }, END).ok, 'abril em maio aceito'); });
t(92, 'Mês de realização', 'Mês de realização obrigatório, válido e não futuro', () => { const S = ready();
  yes(!L.saveResult(S, 'A', 1, { type: 'wo', woWinner: 'H' }, END).ok); yes(!L.saveResult(S, 'A', 1, { type: 'wo', woWinner: 'H', month: 0 }, '2027-02-20').ok);
  yes(!L.saveResult(S, 'A', 1, { type: 'wo', woWinner: 'H', month: 0, date: '2027-04-02' }, END).ok, 'data fora do mês aceita'); });
t(93, 'Mês de realização', 'Jogos atrasados não consomem o limite de 3 partidas regulares do mês', () => { const { S, p } = lateReady('2027-05'); const ms = L.playerMatches(S, 'A', p);
  ms.filter(m => m.month === 2).forEach(m => yes(L.saveResult(S, 'A', m.n, { type: 'played', s1: [6, 3], s2: [6, 3], month: 2 }, END).ok));
  ms.filter(m => m.month < 2).forEach(m => { const r = L.saveResult(S, 'A', m.n, { type: 'played', s1: [6, 3], s2: [6, 3], month: 2 }, END); yes(r.ok, r.error); });
  eq(L.playerCounts(S, 'A', p).total, 9); const b = JSON.parse(JSON.stringify(L.exportBackup(S))); yes(L.validateBackup(b).ok, L.validateBackup(b).errors.join(' ')); });

t(94, 'Inscrições', 'Foto do jogador: gravação, persistência, validação e remoção', () => { const S = fill(L.newState(), 'A', 2); const id = S.players[0].id, img = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ==';
  yes(L.setPhoto(S, id, img).ok); yes(!L.setPhoto(S, id, 'javascript:alert(1)').ok, 'url maliciosa aceita'); yes(!L.setPhoto(S, id, 'data:image/svg+xml;base64,PHN2Zz4=').ok, 'svg aceito');
  const S2 = L.fromDocs(JSON.parse(JSON.stringify(L.toDocs(S)))); eq(S2.photos[id], img);
  const b = JSON.parse(JSON.stringify(L.exportBackup(S))); yes(L.validateBackup(b).ok); b.data.photos.X = img; yes(!L.validateBackup(b).ok, 'foto órfã aceita');
  L.deletePlayer(S, id); yes(!S.photos[id], 'foto não removida'); yes(!('photo_' + id in L.toDocs(S))); });
t(95, 'Classificação', 'Zonas: 4 primeiros da B e 4 últimos da A em destaque', () => { const z = (c, n) => Array.from({ length: n }, (_, i) => L.zoneOf(c, i, n, true));
  eq(z('B', 28).filter(x => x === 'up').length, 4); eq(z('B', 28).slice(0, 5).join(), 'up,up,up,up,'); eq(z('A', 28).filter(x => x === 'down').length, 4); eq(z('A', 28).slice(24).join(), 'down,down,down,down');
  eq(L.zoneOf('A', 27, 28, false), null); });

const pdfOk = b => { const s = new TextDecoder('latin1').decode(b); yes(s.startsWith('%PDF-1.4'), 'cabeçalho PDF'); yes(s.trimEnd().endsWith('%%EOF'), 'fim PDF'); const x = +/startxref\n(\d+)/.exec(s)[1]; yes(s.slice(x, x + 4) === 'xref', 'tabela xref'); return s; };
t(96, 'Exportação', 'PDF da classificação (classes A e B, com fotos)', () => { const S = big(); const id = L.posMap(S, 'A')[0];
  S.photos = { [id]: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==' };
  const s = pdfOk(R.classificationPDF(S, 'A', { mode: 'season' }, { today: END })); yes(/\/Subtype \/Image/.test(s), 'foto não embutida'); pdfOk(R.classificationPDF(S, 'B', { mode: 'month', m: 2 }, { today: END })); S.photos = {}; });
t(97, 'Exportação', 'PDF dos jogos (calendário com cores dos meses e várias páginas)', () => { const s = pdfOk(R.gamesPDF(big(), 'A', null, { today: END }, 'Calendário · Classe A', 'Temporada completa'));
  yes(+/\/Count (\d+)/.exec(s)[1] >= 10, 'paginação'); yes(PDF.pdfStr('Março (ç)').includes('\\347'), 'acentuação WinAnsi'); });

t(98, 'Classe incompleta', 'Inscrito após a publicação ocupa posição vaga e herda jogos atrasados', () => { const S = fill(L.newState(), 'A', 14); L.closeRegistrations(S, 'A'); L.doDraw(S, 'A'); L.publish(S, 'A');
  const vac = L.allMatches(S, 'A').filter(m => m.vacant); yes(vac.length > 0 && vac.every(m => L.matchStatus(m, END) === 'vaga')); yes(!L.saveResult(S, 'A', vac[0].n, { type: 'wo', woWinner: 'H', month: vac[0].month }, END).ok, 'resultado contra vaga aceito');
  const r = L.addPlayer(S, { cls: 'A', insc: 'A-99', name: 'Novo Inscrito Maio', display: 'Novo M.', date: '2027-05' }); yes(r.ok, r.error); yes(r.position >= 1);
  eq(L.vacantPositions(S, 'A').length, 13); const ms = L.playerMatches(S, 'A', r.player.id); eq(ms.length, 27);
  const mar = ms.find(m => m.month === 0 && !m.vacant); yes(L.playWindow(S, 'A', mar.n).late, 'jogo de março deveria ser atrasado'); eq(L.matchStatus(mar, '2027-03-10'), 'pendente');
  yes(L.eligibleIn(S, 'A', mar, 2) && !L.eligibleIn(S, 'A', mar, 1), 'elegibilidade');
  const b = JSON.parse(JSON.stringify(L.exportBackup(S))); yes(L.validateBackup(b).ok, L.validateBackup(b).errors.join(' ')); });
t(99, 'Classe incompleta', 'Painel: só partidas elegíveis (mês atual ou atrasadas liberadas), sem posições vagas', () => { const S = fill(L.newState(), 'B', 20); L.closeRegistrations(S, 'B'); L.doDraw(S, 'B'); L.publish(S, 'B');
  const el = L.allMatches(S, 'B').filter(m => L.eligibleIn(S, 'B', m, 4)); yes(el.length > 0 && el.every(m => m.month === 4 && !m.vacant), 'elegíveis incorretas');
  yes(!L.allMatches(S, 'B').some(m => m.month === 3 && L.eligibleIn(S, 'B', m, 4)), 'jogo regular de abril elegível em maio'); });

t(100, 'Classe incompleta', 'Byes numerados de 1 a 8 com 20 inscritos, estáveis e fora da classificação', () => { const S = fill(L.newState(), 'B', 20); L.closeRegistrations(S, 'B'); L.doDraw(S, 'B'); L.publish(S, 'B');
  const v = L.vacantPositions(S, 'B'); eq(v.length, 8); eq(v.map(p => L.byeNumber(S, 'B', p)).join(), '1,2,3,4,5,6,7,8');
  const p = L.allPlayers ? null : L.posMap(S, 'B').find(Boolean); L.playerMatches(S, 'B', p).forEach(() => {}); for (let mi = 0; mi < 9; mi++) eq(L.playerMatches(S, 'B', p).filter(m => m.month === mi).length, 3);
  const r = L.addPlayer(S, { cls: 'B', insc: 'B-99', name: 'Tardio Bye Teste', display: 'Tardio', date: '2027-06' }); yes(r.ok, r.error);
  const v2 = L.vacantPositions(S, 'B'); eq(v2.length, 7); eq(v2.map(x => L.byeNumber(S, 'B', x)).join(), v.filter(x => x !== r.position).map(x => L.byeNumber(S, 'B', x)).join(), 'numeração mudou');
  eq(L.standings(S, 'B', { mode: 'season' }).rows.length, 21); yes(R.calendar(S, 'B').rows.some(x => x.v && /^Bye \d$/.test(x.v[1] + '') || x.v && /^Bye \d$/.test(x.v[2] + '')), 'Bye no Excel'); });

t(101, 'Classe incompleta', 'Controle mensal desconta jogos contra Bye (2 jogos + 1 Bye concluídos = 2/2)', () => { const S = fill(L.newState(), 'B', 20); L.closeRegistrations(S, 'B'); L.doDraw(S, 'B'); L.publish(S, 'B');
  let pid = null, mi = -1; L.posMap(S, 'B').filter(Boolean).some(id => { const pl = L.plannedByMonth(S, 'B', id); const k = pl.indexOf(2); if (k >= 0) { pid = id; mi = k; return true; } return false; });
  yes(pid, 'nenhum jogador com 2 jogos e 1 Bye'); L.playerMatches(S, 'B', pid).filter(m => m.month === mi && !m.vacant).forEach(m => win(S, 'B', m, pid));
  const r = L.monthlyControl(S, 'B').find(x => x.id === pid); eq(r.months[mi] + '/' + r.planned[mi], '2/2'); eq(L.monthCellClass(2, 2), 'c3'); eq(L.monthCellClass(2, 3), 'c2'); eq(L.monthCellClass(1, 3), 'c2'); eq(L.monthCellClass(0, 3, true), 'cr'); eq(L.monthCellClass(0, 3, false), 'cn'); eq(L.monthCellClass(0, 0), 'cn');
  eq(L.computeStats(S, 'B', { mode: 'season' }).stats[pid].pts, 300); yes(r.plannedTotal < 27); });

t(102, 'Acesso dos jogadores', 'CPF: validação dos dígitos e formatação', () => {
  yes(L.validCPF('529.982.247-25') && L.validCPF('52998224725'), 'CPF válido recusado'); yes(!L.validCPF('529.982.247-24') && !L.validCPF('111.111.111-11') && !L.validCPF('123'), 'CPF inválido aceito');
  eq(L.fmtCPF('52998224725'), '529.982.247-25'); eq(L.cpfDigits(' 529.982.247-25 '), '52998224725'); });
t(103, 'Acesso dos jogadores', 'Cadastro guarda CPF só com dígitos e bloqueia CPF inválido ou repetido', () => { const S = L.newState();
  const a = L.addPlayer(S, { cls: 'A', insc: 'A-01', name: 'Primeiro Jogador', display: 'Primeiro', email: 'Um@Clube.com', cpf: '529.982.247-25' }); yes(a.ok, a.error); eq(a.player.cpf, '52998224725'); eq(a.player.email, 'um@clube.com');
  const b = L.addPlayer(S, { cls: 'B', insc: 'B-01', name: 'Segundo Jogador', display: 'Segundo', email: 'dois@clube.com', cpf: '52998224725' }); yes(!b.ok && /CPF já cadastrado/.test(b.error), b.error);
  const c = L.addPlayer(S, { cls: 'B', insc: 'B-01', name: 'Segundo Jogador', display: 'Segundo', email: 'dois@clube.com', cpf: '123.456.789-00' }); yes(!c.ok && /CPF inválido/.test(c.error), c.error);
  const e = L.updatePlayer(S, a.player.id, { cpf: '111.444.777-35' }); yes(e.ok, e.error); eq(a.player.cpf, '11144477735'); });
t(104, 'Acesso dos jogadores', 'Documentos públicos não levam CPF, e-mail nem telefone (nem no histórico)', () => { const S = L.newState();
  const a = L.addPlayer(S, { cls: 'A', insc: 'A-01', name: 'Privado da Silva', display: 'Privado', email: 'p@x.com', cpf: '52998224725', phone: '51999990000' }); yes(a.ok, a.error);
  L.updatePlayer(S, a.player.id, { phone: '51988887777' }, 'troca');
  const json = JSON.stringify(L.toDocs(S)); yes(!/52998224725|p@x\.com|5199999|5198888/.test(json), 'dado sensível no documento público');
  eq(S.players[0].cpf, '52998224725', 'dado em memória do administrador foi apagado'); });
t(105, 'Acesso dos jogadores', 'Histórico carrega todos os blocos gravados, mesmo além do contador do núcleo', () => { const S = fill(L.newState(), 'A', 3);
  const d = JSON.parse(JSON.stringify(L.toDocs(S))); const n = d.core.auditChunks; d['audit_' + L.pad(n + 1, 4)] = { items: [{ id: 'Lx', ts: '2027-03-05T10:00:00Z', op: 'Inclusão de resultado (lançado pelo mandante)', entity: 'A-001', before: null, after: null, reason: '' }] };
  const S2 = L.fromDocs(d); eq(S2.audit.length, S.audit.length + 1); eq(S2.audit[S2.audit.length - 1].id, 'Lx'); });
t(106, 'Acesso dos jogadores', 'Correção do administrador mantém o registro de quem lançou', () => { const S = fill(L.newState(), 'A'); L.closeRegistrations(S, 'A'); L.doDraw(S, 'A'); L.publish(S, 'A');
  const m = L.match(S, 'A', 1); const r = L.saveResult(S, 'A', 1, { type: 'played', month: 0, s1: [6, 3], s2: [6, 4] }, END); yes(r.ok, r.error);
  S.results.A[1].by = { role: 'mandante', playerId: m.hId, name: 'X' };
  const e = L.saveResult(S, 'A', 1, { type: 'played', month: 0, s1: [6, 3], s2: [6, 2] }, END, 'placar digitado errado'); yes(e.ok, e.error); eq(S.results.A[1].by.playerId, m.hId); eq(S.results.A[1].s2.join('x'), '6x2'); });

function run() {
  G = null; const out = [];
  T.forEach(x => { const t0 = Date.now(); try { x.fn(); out.push({ id: x.id, group: x.group, name: x.name, ok: true, ms: Date.now() - t0 }); }
    catch (e) { out.push({ id: x.id, group: x.group, name: x.name, ok: false, detail: e.message, ms: Date.now() - t0 }); } });
  return { total: out.length, passed: out.filter(r => r.ok).length, failed: out.filter(r => !r.ok).length, results: out, ranAt: new Date().toISOString() };
}
const API = { run, ready, fill, randomFill, win, END };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.LTCTESTS = API;
})(typeof window !== 'undefined' ? window : this);
