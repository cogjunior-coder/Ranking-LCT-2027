/* Ranking de Tênis LTC 2027 — lógica de negócio (sem interface).
   Executa no navegador (window.LTC) e no Node (module.exports) para testes. */
(function (root) {
'use strict';

// ───────────────────────── Configuração central ─────────────────────────
function lastDay(ym) { const [y, m] = ym.split('-').map(Number); return new Date(Date.UTC(y, m, 0)).getUTCDate(); }
const MONTH_DEF = [['2027-03','Março','Mar','Marco'],['2027-04','Abril','Abr','Abril'],['2027-05','Maio','Mai','Maio'],
  ['2027-06','Junho','Jun','Junho'],['2027-07','Julho','Jul','Julho'],['2027-08','Agosto','Ago','Agosto'],
  ['2027-09','Setembro','Set','Setembro'],['2027-10','Outubro','Out','Outubro'],['2027-11','Novembro','Nov','Novembro']];
const MONTHS = MONTH_DEF.map((m, i) => ({ i, key: m[0], name: m[1], short: m[2], file: m[3],
  rounds: [i * 3 + 1, i * 3 + 2, i * 3 + 3], first: i * 42 + 1, last: i * 42 + 42,
  start: m[0] + '-01', end: m[0] + '-' + String(lastDay(m[0])).padStart(2, '0') }));

const CFG = Object.freeze({
  competition: 'Ranking de Tênis LTC 2027', club: 'Lindóia Tênis Clube', short: 'LTC',
  seasonStart: '2027-03-01', seasonEnd: '2027-11-30',
  classes: ['A', 'B'], maxPerClass: 28, positions: 28, rounds: 27, perRound: 14,
  minToDraw: 1, roundsPerMonth: 3, perMonthPlayer: 3, perPlayer: 27, gamesPerClass: 378, gamesPerMonth: 42,
  points: { w20: [150, 0], w21: [100, 50], wo: [150, -25] },
  baseSeed: 2027, schema: 1, backupFormat: 'LTC-RANKING-2027-BACKUP', backupVersion: 1,
  auditChunk: 150,
});

const STATUS_LABEL = {
  abertas: 'Inscrições abertas', encerradas: 'Inscrições encerradas', aguardando: 'Aguardando sorteio',
  sorteio: 'Sorteio realizado', publicado: 'Calendário publicado', andamento: 'Competição em andamento',
  encerrada: 'Competição encerrada' };

// ───────────────────────── Utilidades ─────────────────────────
const pad = (n, l = 2) => String(n).padStart(l, '0');
const gameCode = (cls, n) => cls + '-' + pad(n, 3);
const roundOf = n => Math.ceil(n / CFG.perRound);
const monthOfRound = r => Math.floor((r - 1) / CFG.roundsPerMonth);
const monthOfGame = n => monthOfRound(roundOf(n));
const monthOfDate = d => MONTHS.findIndex(m => d >= m.start && d <= m.end);
const isISODate = d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(Date.parse(d + 'T00:00:00Z')) &&
  new Date(d + 'T00:00:00Z').toISOString().slice(0, 10) === d;
const isTime = t => typeof t === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
// CPF: guardado só com dígitos; validado pelos dígitos verificadores
const cpfDigits = s => String(s || '').replace(/\D/g, '');
function validCPF(s) {
  const d = cpfDigits(s); if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  for (const k of [9, 10]) { let sum = 0; for (let i = 0; i < k; i++) sum += +d[i] * (k + 1 - i); const dv = (sum * 10) % 11 % 10; if (dv !== +d[k]) return false; }
  return true;
}
const fmtCPF = s => { const d = cpfDigits(s); return d.length === 11 ? d.slice(0, 3) + '.' + d.slice(3, 6) + '.' + d.slice(6, 9) + '-' + d.slice(9) : d; };
// Dados pessoais que nunca vão para os documentos públicos (ficam na tabela privada do administrador)
const SENSITIVE = ['email', 'phone', 'cpf', 'access'];
function scrub(o) { if (!o || typeof o !== 'object' || Array.isArray(o)) return o; const c = Object.assign({}, o); SENSITIVE.forEach(k => { delete c[k]; }); return c; }
const clone = o => (o === undefined ? undefined : JSON.parse(JSON.stringify(o)));
const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
// inscrição registrada por mês/ano: 'AAAA-MM' (ou data completa) → 'AAAA-MM-01'
const monthStartOf = d => { const m = /^(\d{4})-(\d{2})(-\d{2})?$/.exec(String(d || '').trim()); return m && +m[2] >= 1 && +m[2] <= 12 ? m[1] + '-' + m[2] + '-01' : null; };
const fmtMonthYear = d => { const m = monthStartOf(d); return m ? MES[+m.slice(5, 7) - 1] + '/' + m.slice(0, 4) : ''; };
const fmtDate = d => (d && isISODate(d) ? d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4) : '');
function uid(prefix) {
  const b = new Uint8Array(8); randomBytes(b);
  return prefix + Array.from(b, x => x.toString(16).padStart(2, '0')).join('').toUpperCase();
}
function randomBytes(arr) {
  const c = (typeof crypto !== 'undefined' && crypto.getRandomValues) ? crypto
    : (typeof require === 'function' ? require('crypto').webcrypto : null);
  if (c && c.getRandomValues) { c.getRandomValues(arr); return 'webcrypto'; }
  for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
  return 'math.random';
}
// Inteiro uniforme em [0, n) sem viés (amostragem por rejeição) usando Web Crypto
function cryptoInt(n) {
  const lim = Math.floor(0x100000000 / n) * n; const b = new Uint32Array(1);
  do { randomBytes(b); } while (b[0] >= lim);
  return b[0] % n;
}
function fisherYates(list, randInt = cryptoInt) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = randInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function nowISO() { return new Date().toISOString(); }

// ───────────────────────── Calendário-base (Circle Method) ─────────────────────────
// Posições 1..28. A posição 28 fica fixa; as demais giram. Orientação inicial por paridade
// (construção de quebras mínimas), seguida de busca local com inversão de mandos que só
// aceita melhorias e preserva as condições obrigatórias.
function circlePairs() {
  const F = 27, rounds = [];
  for (let r = 0; r < 27; r++) {
    const pairs = [[r, F]];
    for (let k = 1; k < 14; k++) pairs.push([(r + k) % 27, (r - k + 27) % 27]);
    rounds.push(pairs);
  }
  return rounds;
}
function initialOrientation(rounds) {
  const games = [];
  rounds.forEach((pairs, r) => pairs.forEach(([x, y], k) => {
    let h, a;
    if (k === 0) { if (r % 2 === 0) { h = x; a = y; } else { h = y; a = x; } }
    else if (k % 2 === 1) { h = y; a = x; } else { h = x; a = y; }
    games.push({ round: r + 1, h, a });
  }));
  return games;
}
function seqs(games) { // sequência H/A de cada posição (índice 0..27) por rodada
  const s = Array.from({ length: 28 }, () => Array(27).fill(null));
  games.forEach(g => { s[g.h][g.round - 1] = 'H'; s[g.a][g.round - 1] = 'A'; });
  return s;
}
function orientationCost(games) {
  const s = seqs(games); let c = 0;
  for (const q of s) {
    const H = q.filter(x => x === 'H').length, A = 27 - H;
    if (Math.abs(H - A) > 1) c += 100000 * (Math.abs(H - A) - 1);
    for (let m = 0; m < 9; m++) { const t = q.slice(m * 3, m * 3 + 3).join(''); if (t === 'HHH' || t === 'AAA') c += 1000; }
    let run = 1;
    for (let i = 1; i < 27; i++) { if (q[i] === q[i - 1]) { run++; c += 1; if (run > 2) c += 50; } else run = 1; }
  }
  return c;
}
function optimizeOrientation(games, seed = CFG.baseSeed, iters = 6000) {
  const rnd = mulberry32(seed); let cost = orientationCost(games), flips = 0;
  for (let it = 0; it < iters && cost > 26; it++) {
    const g = games[Math.floor(rnd() * games.length)];
    [g.h, g.a] = [g.a, g.h];
    const nc = orientationCost(games);
    if (nc < cost) { cost = nc; flips++; } else { [g.h, g.a] = [g.a, g.h]; }
  }
  return { cost, flips };
}
function generateBase() {
  const games = initialOrientation(circlePairs());
  const opt = optimizeOrientation(games);
  return {
    games: games.map((g, i) => [g.round, g.h + 1, g.a + 1]), // [rodada, posição mandante, posição visitante]
    method: 'Circle Method (posição 28 fixa) + orientação por paridade + busca local por inversão de mandos',
    seed: CFG.baseSeed, optimizerCost: opt.cost, optimizerFlips: opt.flips, generatedAt: nowISO(),
  };
}
const baseGame = (base, n) => { const g = base.games[n - 1]; return { n, round: g[0], month: monthOfRound(g[0]), hp: g[1], ap: g[2] }; };

// Relatório de equilíbrio por posição
function balanceReport(base) {
  const rows = [];
  for (let p = 1; p <= 28; p++) {
    const seq = [];
    base.games.forEach(g => { if (g[1] === p) seq[g[0] - 1] = 'H'; else if (g[2] === p) seq[g[0] - 1] = 'A'; });
    const H = seq.filter(x => x === 'H').length, A = seq.filter(x => x === 'A').length;
    const monthly = MONTHS.map(m => { const t = seq.slice(m.i * 3, m.i * 3 + 3); return { h: t.filter(x => x === 'H').length, a: t.filter(x => x === 'A').length }; });
    let mH = 0, mA = 0, run = 0, last = null;
    seq.forEach(x => { run = x === last ? run + 1 : 1; last = x; if (x === 'H') mH = Math.max(mH, run); else mA = Math.max(mA, run); });
    const monthExc = monthly.map((m, i) => (m.h === 3 || m.a === 3 ? MONTHS[i].short : null)).filter(Boolean);
    const okAnnual = Math.abs(H - A) <= 1 && H + A === 27;
    rows.push({ pos: p, total: H + A, h: H, a: A, diff: H - A, monthly, maxH: mH, maxA: mA, seq: seq.join(''),
      monthExc, ok: okAnnual, status: !okAnnual ? 'Reprovado' : monthExc.length ? 'Aprovado c/ exceção mensal' : 'Aprovado' });
  }
  return rows;
}

// Validação completa do calendário-base. mandatory=true bloqueia a publicação.
function validateBase(base) {
  const T = [], add = (id, name, ok, detail, mandatory = true) => T.push({ id, name, ok: !!ok, detail, mandatory });
  const G = base && Array.isArray(base.games) ? base.games : [];
  const pos = new Set(); G.forEach(g => { pos.add(g[1]); pos.add(g[2]); });
  add('pos', 'Exatamente 28 posições', pos.size === 28 && [...pos].every(p => p >= 1 && p <= 28), pos.size + ' posições');
  const rounds = new Set(G.map(g => g[0]));
  add('rounds', 'Exatamente 27 rodadas', rounds.size === 27 && [...rounds].every(r => r >= 1 && r <= 27), rounds.size + ' rodadas');
  const perRound = {}; G.forEach(g => { perRound[g[0]] = (perRound[g[0]] || 0) + 1; });
  add('perRound', '14 partidas por rodada', Object.keys(perRound).length === 27 && Object.values(perRound).every(v => v === 14), 'rodadas fora do padrão: ' + Object.entries(perRound).filter(([, v]) => v !== 14).length);
  add('total', '378 partidas por classe', G.length === 378, G.length + ' partidas');
  const perMonth = Array(9).fill(0); G.forEach((g, i) => { const m = monthOfRound(g[0]); if (m >= 0 && m < 9) perMonth[m]++; });
  const numOk = G.every((g, i) => monthOfGame(i + 1) === monthOfRound(g[0]) && roundOf(i + 1) === g[0]);
  add('perMonth', '42 partidas por mês', perMonth.every(v => v === 42), perMonth.join('/'));
  const cnt = Array(29).fill(0), pm = Array.from({ length: 29 }, () => Array(9).fill(0)), pr = Array.from({ length: 29 }, () => Array(28).fill(0));
  G.forEach(g => { [g[1], g[2]].forEach(p => { if (p >= 1 && p <= 28) { cnt[p]++; pm[p][monthOfRound(g[0])]++; pr[p][g[0]]++; } }); });
  add('perPlayer', '27 partidas por posição', cnt.slice(1).every(v => v === 27), 'mín ' + Math.min(...cnt.slice(1)) + ' / máx ' + Math.max(...cnt.slice(1)));
  add('perPlayerMonth', '3 partidas por posição por mês', pm.slice(1).every(r => r.every(v => v === 3)), '');
  add('perPlayerRound', '1 partida por posição por rodada', pr.slice(1).every(r => r.slice(1).every(v => v === 1)), '');
  const pairs = new Set(); let dup = 0, self = 0;
  G.forEach(g => { if (g[1] === g[2]) self++; const k = Math.min(g[1], g[2]) + '-' + Math.max(g[1], g[2]); if (pairs.has(k)) dup++; pairs.add(k); });
  add('dup', 'Ausência de confrontos duplicados', dup === 0 && pairs.size === 378, dup + ' duplicados; ' + pairs.size + ' pares distintos');
  add('self', 'Ausência de confronto contra si mesmo', self === 0, self + ' ocorrências');
  add('numbering', 'Numeração única e sequencial 001–378 (rodada e mês coerentes)', G.length === 378 && numOk, numOk ? 'OK' : 'incoerente');
  const br = balanceReport({ games: G });
  const h14 = br.filter(r => r.h === 14 && r.a === 13).length, h13 = br.filter(r => r.h === 13 && r.a === 14).length;
  add('h14', '14 posições com 14 mandos e 13 visitas', h14 === 14, h14 + ' posições');
  add('h13', '14 posições com 13 mandos e 14 visitas', h13 === 14, h13 + ' posições');
  add('diff1', 'Diferença máxima de 1 entre mandos e visitas', br.every(r => Math.abs(r.diff) <= 1), 'maior diferença ' + Math.max(...br.map(r => Math.abs(r.diff))));
  const tH = br.reduce((s, r) => s + r.h, 0), tA = br.reduce((s, r) => s + r.a, 0);
  add('totHA', '378 mandos e 378 visitas', tH === 378 && tA === 378, tH + ' / ' + tA);
  const exc = br.reduce((s, r) => s + r.monthExc.length, 0);
  add('monthBal', 'Equilíbrio mensal (2–1 ou 1–2 em todos os meses)', exc === 0, exc + ' exceções', false);
  const maxRun = Math.max(...br.map(r => Math.max(r.maxH, r.maxA)));
  add('streak', 'Sequências consecutivas minimizadas (máx. 2)', maxRun <= 2, 'maior sequência ' + maxRun, false);
  return { tests: T, ok: T.filter(t => t.mandatory).every(t => t.ok), exceptions: exc, maxRun, report: br };
}

// ───────────────────────── Estado ─────────────────────────
function newState() {
  const base = generateBase();
  const v = validateBase(base);
  base.validatedAt = nowISO(); base.valid = v.ok;
  return {
    schema: CFG.schema,
    settings: { mtbAsGame: true, allowCrossMonth: false },
    base,
    classes: { A: { status: 'abertas' }, B: { status: 'abertas' } },
    players: [], photos: {}, draws: [], tieDraws: [],
    sched: { A: {}, B: {} }, results: { A: {}, B: {} },
    audit: [], meta: { createdAt: nowISO(), lastBackup: null },
  };
}
function audit(S, op, entity, before, after, reason) {
  S.audit.push({ id: uid('L'), ts: nowISO(), op, entity, before: before === undefined ? null : clone(before),
    after: after === undefined ? null : clone(after), reason: reason || '' });
}
const fail = e => ({ ok: false, error: e });
const OK = (extra) => Object.assign({ ok: true }, extra || {});

// Status derivado da classe
function classStatus(S, cls) {
  const st = S.classes[cls].status;
  if (st === 'encerradas') return activeCount(S, cls) === CFG.maxPerClass && S.base.valid ? 'aguardando' : 'encerradas';
  if (st === 'publicado') return Object.keys(S.results[cls]).length ? 'andamento' : 'publicado';
  return st;
}
const isPublished = (S, cls) => ['publicado', 'encerrada'].includes(S.classes[cls].status);
const classPlayers = (S, cls) => S.players.filter(p => p.cls === cls);
const activeCount = (S, cls) => classPlayers(S, cls).filter(p => p.status === 'ativo').length;
const playerById = (S, id) => S.players.find(p => p.id === id);
function currentDraw(S, cls) { return S.draws.find(d => d.cls === cls && d.status === 'vigente') || null; }
function posMap(S, cls) { const d = currentDraw(S, cls); return d ? d.map : null; } // array [pos-1] => playerId
function positionOf(S, cls, pid) { const m = posMap(S, cls); if (!m) return null; const i = m.indexOf(pid); return i < 0 ? null : i + 1; }

// ───────────────────────── Inscrições ─────────────────────────
function nextInscription(S, cls) {
  const nums = classPlayers(S, cls).map(p => parseInt(String(p.insc).replace(/\D/g, ''), 10)).filter(n => !isNaN(n));
  return cls + '-' + pad((nums.length ? Math.max(...nums) : 0) + 1);
}
function checkPlayerData(S, d, selfId) {
  const name = String(d.name || '').trim(), display = String(d.display || '').trim();
  if (name.length < 3) return 'Informe o nome completo (mínimo 3 caracteres).';
  if (!display) return 'Informe o nome de exibição no ranking.';
  if (!CFG.classes.includes(d.cls)) return 'Classe inválida.';
  if (!String(d.insc || '').trim()) return 'Informe o número de inscrição.';
  if (d.date && !monthStartOf(d.date)) return 'Mês/ano de inscrição inválido.';
  if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(d.email).trim())) return 'E-mail inválido.';
  if (d.cpf && !validCPF(d.cpf)) return 'CPF inválido (confira os dígitos).';
  const others = S.players.filter(p => p.id !== selfId);
  const same = others.find(p => norm(p.name) === norm(name));
  if (same) return same.cls === d.cls ? 'Inscrição duplicada: já existe jogador com este nome na Classe ' + same.cls + '.'
    : 'Este jogador já está inscrito na Classe ' + same.cls + '. Não é permitido participar das duas classes.';
  if (others.some(p => norm(p.insc) === norm(d.insc))) return 'Número de inscrição já utilizado.';
  if (others.some(p => p.cls === d.cls && norm(p.display) === norm(display))) return 'Nome de exibição já utilizado nesta classe.';
  if (d.email && others.some(p => p.email && norm(p.email) === norm(d.email))) return 'E-mail já cadastrado para outro jogador.';
  if (d.cpf && others.some(p => p.cpf && cpfDigits(p.cpf) === cpfDigits(d.cpf))) return 'CPF já cadastrado para outro jogador.';
  return null;
}
function addPlayer(S, d) {
  if (!CFG.classes.includes(d.cls)) return fail('Classe inválida.');
  const cst = S.classes[d.cls].status, late = ['sorteio', 'publicado'].includes(cst);
  if (cst !== 'abertas' && !late) return fail(cst === 'encerrada' ? 'A temporada da Classe ' + d.cls + ' está encerrada.' : 'As inscrições da Classe ' + d.cls + ' estão encerradas aguardando o sorteio. Reabra as inscrições ou realize o sorteio.');
  if (late && !vacantPositions(S, d.cls).length) return fail('Não há posições vagas na Classe ' + d.cls + '.');
  if (classPlayers(S, d.cls).length >= CFG.maxPerClass) return fail('Limite de 28 jogadores na Classe ' + d.cls + ' atingido.');
  const e = checkPlayerData(S, d); if (e) return fail(e);
  const p = { id: uid('J'), insc: String(d.insc).trim(), name: String(d.name).trim(), display: String(d.display).trim(),
    cls: d.cls, phone: String(d.phone || '').trim(), email: String(d.email || '').trim().toLowerCase(), cpf: cpfDigits(d.cpf),
    date: monthStartOf(d.date) || monthStartOf(nowISO().slice(0, 7)), status: 'ativo', obs: String(d.obs || '').trim(), createdAt: nowISO() };
  S.players.push(p); audit(S, 'Cadastro de jogador', 'Jogador ' + p.insc, null, p);
  if (late) { const a = assignVacancy(S, d.cls, p.id, d.randInt); return OK({ player: p, position: a.position }); }
  return OK({ player: p });
}
function updatePlayer(S, id, d, reason) {
  const p = playerById(S, id); if (!p) return fail('Jogador não encontrado.');
  const merged = Object.assign({}, p, d, { id: p.id, status: p.status });
  if (merged.cls !== p.cls) {
    if (S.classes[p.cls].status !== 'abertas' && S.classes[p.cls].status !== 'encerradas')
      return fail('Não é permitido alterar a classe após o sorteio/publicação do calendário.');
    if (S.classes[merged.cls].status !== 'abertas') return fail('As inscrições da Classe ' + merged.cls + ' não estão abertas.');
    if (classPlayers(S, merged.cls).length >= CFG.maxPerClass) return fail('Classe ' + merged.cls + ' sem vagas.');
  }
  const e = checkPlayerData(S, merged, id); if (e) return fail(e);
  const before = clone(p);
  ['insc', 'name', 'display', 'cls', 'phone', 'email', 'cpf', 'date', 'obs'].forEach(k => { p[k] = typeof merged[k] === 'string' ? merged[k].trim() : merged[k]; });
  p.date = monthStartOf(p.date) || p.date; p.email = String(p.email || '').toLowerCase(); p.cpf = cpfDigits(p.cpf);
  audit(S, 'Alteração cadastral', 'Jogador ' + p.insc, before, p, reason);
  return OK({ player: p });
}
function deletePlayer(S, id, reason) {
  const p = playerById(S, id); if (!p) return fail('Jogador não encontrado.');
  const st = S.classes[p.cls].status;
  if (!['abertas', 'encerradas'].includes(st)) return fail('Após o sorteio, jogadores vinculados ao calendário não podem ser excluídos. Utilize a inativação administrativa.');
  S.players = S.players.filter(x => x.id !== id); if (S.photos) delete S.photos[id];
  audit(S, 'Exclusão de jogador', 'Jogador ' + p.insc, p, null, reason);
  return OK();
}
function setPlayerStatus(S, id, status, reason) {
  const p = playerById(S, id); if (!p) return fail('Jogador não encontrado.');
  if (!['ativo', 'inativo'].includes(status)) return fail('Status inválido.');
  if (p.status === status) return OK();
  const st = S.classes[p.cls].status;
  if (status === 'inativo' && ['sorteio', 'publicado', 'encerrada'].includes(st) && !String(reason || '').trim())
    return fail('Informe o motivo da inativação administrativa.');
  if (status === 'ativo' && currentDraw(S, p.cls) && !positionOf(S, p.cls, p.id) && !vacantPositions(S, p.cls).length) return fail('Não há posição vaga para reativar este jogador.');
  const before = p.status; p.status = status;
  audit(S, status === 'inativo' ? 'Inativação de jogador' : 'Reativação de jogador', 'Jogador ' + p.insc, { status: before }, { status }, reason);
  // jogador ativado após o sorteio sem posição: sorteio entre as vagas
  if (status === 'ativo' && currentDraw(S, p.cls) && !positionOf(S, p.cls, p.id)) { const a = assignVacancy(S, p.cls, p.id); return OK({ position: a.position }); }
  return OK();
}
function closeRegistrations(S, cls) {
  if (S.classes[cls].status !== 'abertas') return fail('As inscrições não estão abertas.');
  S.classes[cls].status = 'encerradas'; S.classes[cls].closedAt = nowISO();
  audit(S, 'Encerramento das inscrições', 'Classe ' + cls, { status: 'abertas' }, { status: 'encerradas', ativos: activeCount(S, cls) });
  return OK({ warning: activeCount(S, cls) !== 28 ? 'A classe possui ' + activeCount(S, cls) + ' jogadores ativos. O sorteio exige exatamente 28.' : null });
}
function reopenRegistrations(S, cls, reason) {
  if (S.classes[cls].status !== 'encerradas') return fail('Só é possível reabrir antes do sorteio.');
  S.classes[cls].status = 'abertas';
  audit(S, 'Reabertura das inscrições', 'Classe ' + cls, { status: 'encerradas' }, { status: 'abertas' }, reason);
  return OK();
}

// Foto do jogador: miniatura JPEG/PNG/WebP em data URL (até ~60 KB), um documento por jogador
const PHOTO_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/;
const validPhoto = d => typeof d === 'string' && d.length <= 80000 && PHOTO_RE.test(d);
function setPhoto(S, id, data) {
  const p = playerById(S, id); if (!p) return fail('Jogador não encontrado.');
  S.photos = S.photos || {};
  if (data === null) { if (!S.photos[id]) return OK(); delete S.photos[id]; audit(S, 'Remoção de foto', 'Jogador ' + p.insc, { foto: true }, { foto: false }); return OK(); }
  if (!validPhoto(data)) return fail('Imagem inválida ou grande demais.');
  const had = !!S.photos[id]; S.photos[id] = data;
  audit(S, had ? 'Troca de foto' : 'Inclusão de foto', 'Jogador ' + p.insc, { foto: had }, { foto: true });
  return OK();
}

// ───────────────────────── Sorteio das posições ─────────────────────────
function canDraw(S, cls) {
  const r = [], st = S.classes[cls].status;
  if (['publicado', 'encerrada'].includes(st)) r.push('O calendário já foi publicado. Cancele a publicação (somente antes do primeiro resultado) para refazer o sorteio.');
  const n = activeCount(S, cls); if (n < CFG.minToDraw) r.push('A classe possui ' + n + ' jogador(es) ativo(s); são necessários pelo menos ' + CFG.minToDraw + ' para o sorteio.'); if (n > 28) r.push('A classe possui mais de 28 jogadores ativos.');
  if (!S.base.valid || !validateBase(S.base).ok) r.push('O calendário-base não está validado.');
  return { ok: r.length === 0, reasons: r };
}
function doDraw(S, cls, opts = {}) {
  const c = canDraw(S, cls); if (!c.ok) return fail(c.reasons.join(' '));
  const ids = classPlayers(S, cls).filter(p => p.status === 'ativo').map(p => p.id).sort();
  const src = randomBytes(new Uint8Array(1));
  // posições embaralhadas: os jogadores ocupam as primeiras; as demais ficam vagas
  const rnd = opts.randInt || cryptoInt, slots = fisherYates(Array.from({ length: 28 }, (_, i) => i), rnd), players = fisherYates(ids, rnd), map = Array(28).fill(null);
  players.forEach((id, k) => { map[slots[k]] = id; });
  const prev = currentDraw(S, cls);
  if (prev) { prev.status = 'substituído'; prev.replacedAt = nowISO(); prev.replaceReason = opts.reason || ''; }
  const d = { id: uid('S' + cls), cls, ts: nowISO(), map, status: 'vigente', algorithm: 'Fisher-Yates', randomness: src === 'webcrypto' ? 'Web Crypto API (crypto.getRandomValues)' : 'Math.random (Web Crypto indisponível)',
    seq: S.draws.filter(x => x.cls === cls).length + 1 };
  d.vacant = map.filter(x => !x).length; d.additions = [];
  d.byes = {}; let bk = 0; map.forEach((id, i) => { if (!id) d.byes[i + 1] = ++bk; }); // Bye 1..N pela ordem das posições vagas
  S.draws.push(d); S.classes[cls].status = 'sorteio';
  audit(S, prev ? 'Novo sorteio (refeito)' : 'Sorteio das posições', 'Classe ' + cls, prev ? { sorteio: prev.id } : null, { sorteio: d.id, mapa: map, vagas: d.vacant }, opts.reason);
  return OK({ draw: d });
}
function byeNumber(S, cls, pos) { const d = currentDraw(S, cls); if (!d || d.map[pos - 1]) return null;
  if (d.byes && d.byes[pos]) return d.byes[pos]; let k = 0; for (let i = 0; i < pos; i++) if (!d.map[i]) k++; return k; }
const byeLabel = (S, cls, pos) => 'Bye ' + byeNumber(S, cls, pos);
function vacantPositions(S, cls) { const m = posMap(S, cls); return m ? m.map((id, i) => (id ? null : i + 1)).filter(Boolean) : []; }
// novo inscrito após o sorteio: sorteio entre as posições vagas
function assignVacancy(S, cls, pid, randInt) {
  const d = currentDraw(S, cls), v = vacantPositions(S, cls); if (!d || !v.length) return fail('Não há posições vagas.');
  const pos = v[(randInt || cryptoInt)(v.length)]; d.map[pos - 1] = pid; d.additions = d.additions || [];
  d.additions.push({ pos, playerId: pid, ts: nowISO(), among: v.length });
  const p = playerById(S, pid);
  audit(S, 'Ocupação de posição vaga', 'Classe ' + cls + ' · posição ' + pad(pos), { vagas: v }, { posicao: pos, jogador: p ? p.insc : pid }, 'Sorteio entre ' + v.length + ' posições vagas');
  return OK({ position: pos });
}
function validateDraw(S, cls) {
  const d = currentDraw(S, cls); if (!d) return { ok: false, errors: ['Sem sorteio vigente.'] };
  const e = [];
  if (d.map.length !== 28) e.push('O sorteio não possui 28 posições.');
  const occ = d.map.filter(Boolean); if (new Set(occ).size !== occ.length) e.push('Jogador duplicado no sorteio.');
  if (occ.length < CFG.minToDraw) e.push('Jogadores insuficientes no sorteio.');
  occ.forEach(id => { const p = playerById(S, id); if (!p || p.cls !== cls) e.push('Jogador inválido vinculado: ' + id); });
  return { ok: e.length === 0, errors: e };
}
function canPublish(S, cls) {
  const r = [];
  if (S.classes[cls].status !== 'sorteio') r.push('É necessário realizar o sorteio antes da publicação.');
  const v = validateBase(S.base); if (!v.ok) r.push('Condições obrigatórias do calendário-base não atendidas.');
  const dv = validateDraw(S, cls); if (S.classes[cls].status === 'sorteio' && !dv.ok) r.push(...dv.errors);
  return { ok: r.length === 0, reasons: r };
}
function publish(S, cls) {
  const c = canPublish(S, cls); if (!c.ok) return fail(c.reasons.join(' '));
  S.classes[cls].status = 'publicado'; S.classes[cls].publishedAt = nowISO();
  audit(S, 'Publicação do calendário', 'Classe ' + cls, { status: 'sorteio' }, { status: 'publicado', sorteio: currentDraw(S, cls).id });
  return OK();
}
function cancelPublication(S, cls, reason) {
  if (S.classes[cls].status !== 'publicado') return fail('O calendário não está publicado.');
  if (Object.keys(S.results[cls]).length) return fail('Já existem resultados registrados. As posições sorteadas estão bloqueadas definitivamente.');
  if (!String(reason || '').trim()) return fail('Informe o motivo do cancelamento da publicação.');
  const sch = S.sched[cls]; S.sched[cls] = {};
  S.classes[cls].status = 'sorteio';
  audit(S, 'Cancelamento da publicação', 'Classe ' + cls, { status: 'publicado', agendamentos: Object.keys(sch).length }, { status: 'sorteio' }, reason);
  return OK({ clearedSchedules: Object.keys(sch).length });
}

// ───────────────────────── Partidas oficiais ─────────────────────────
function match(S, cls, n) {
  const b = baseGame(S.base, n), m = posMap(S, cls);
  const hId = m ? m[b.hp - 1] || null : null, aId = m ? m[b.ap - 1] || null : null;
  return Object.assign(b, { cls, code: gameCode(cls, n), hId, aId, vacant: !!m && (!hId || !aId),
    sched: S.sched[cls][n] || null, result: S.results[cls][n] || null });
}
function allMatches(S, cls) { const out = []; for (let n = 1; n <= 378; n++) out.push(match(S, cls, n)); return out; }
function monthEnded(mi, today) { return today > MONTHS[mi].end; }
function matchStatus(m, today) {
  if (m.vacant && !m.result) return 'vaga';
  if (m.result) return m.result.type === 'wo' ? 'wo' : 'realizada';
  if (monthEnded(m.month, today)) return 'atrasada';
  return m.sched && m.sched.date ? 'agendada' : 'pendente';
}
const MATCH_STATUS_LABEL = { vaga: 'Bye', pendente: 'Pendente', agendada: 'Agendada', realizada: 'Realizada', wo: 'W.O.', atrasada: 'Pendente (mês encerrado)' };

// ───────────────────────── Regra do mês de realização ─────────────────────────
// Inscrição por mês/ano. Ambos inscritos no mês de referência ou antes → partida regular, realizada somente
// naquele mês. Pelo menos um inscrito em mês posterior → jogo atrasado: pode ser realizado a partir do mês
// de inscrição do último inscrito, até novembro.
const playedMonthOf = r => (r && Number.isInteger(r.month) ? r.month : r && isISODate(r.date) ? monthOfDate(r.date) : -1);
function playWindow(S, cls, n) {
  const m = match(S, cls, n), ref = m.month, start = MONTHS[ref].start;
  const late = [m.hId, m.aId].map(id => playerById(S, id)).filter(p => p && p.date && (monthStartOf(p.date) || p.date) > start);
  if (!late.length) return { late: false, from: ref, to: ref, ref, players: [] };
  const latest = late.map(p => monthStartOf(p.date) || p.date).sort().pop();
  const rm = latest > CFG.seasonEnd ? 9 : Math.max(ref, monthOfDate(latest));
  return { late: true, from: rm, to: 8, ref, players: late.map(p => p.id), latestDate: latest };
}
function eligibleIn(S, cls, m, mi) { if (m.result || m.vacant || !m.hId) return false; const w = playWindow(S, cls, m.n); return w.from <= mi && mi <= w.to; }
function windowText(w) {
  if (!w.late) return 'Partida regular: deve ser realizada em ' + MONTHS[w.ref].name + '.';
  if (w.from > 8) return 'Jogo atrasado sem mês disponível na temporada.';
  return 'Jogo atrasado (inscrição em ' + fmtMonthYear(w.latestDate) + '): pode ser realizado de ' + MONTHS[w.from].name + ' a ' + MONTHS[w.to].name + '.';
}

// ───────────────────────── Agendamento ─────────────────────────
function scheduleMatch(S, cls, n, d, today) {
  if (!isPublished(S, cls)) return fail('O agendamento só é permitido após a publicação do calendário oficial.');
  if (S.classes[cls].status === 'encerrada') return fail('A competição está encerrada.');
  if (!(n >= 1 && n <= 378)) return fail('Partida inexistente.');
  const m = match(S, cls, n);
  if (m.result) return fail('A partida já possui resultado registrado.');
  const date = d.date || '', time = d.time || '', end = d.end || '';
  if (!isISODate(date)) return fail('Informe uma data válida.');
  if (time && !isTime(time)) return fail('Horário inválido (HH:MM).');
  if (end && !time) return fail('Informe o horário de início para usar o horário de término.');
  if (end && (!isTime(end) || toMin(end) <= toMin(time))) return fail('O horário de término deve ser posterior ao início.');
  if (S.settings.allowCrossMonth) { if (date < CFG.seasonStart || date > CFG.seasonEnd) return fail('A data deve estar dentro da temporada (01/03/2027 a 30/11/2027).'); }
  else if (date < MONTHS[m.month].start || date > MONTHS[m.month].end) return fail('A data deve estar dentro do mês de referência da partida (' + MONTHS[m.month].name + '/2027).');
  const court = String(d.court || '').trim();
  const conflicts = [];
  const iv = (t, e) => t ? [toMin(t), e ? toMin(e) : toMin(t)] : null;
  const me = iv(time, end);
  const overlap = (x, y) => { if (!x || !y) return false; if (x[0] === x[1] && y[0] === y[1]) return x[0] === y[0];
    if (x[0] === x[1]) return x[0] >= y[0] && x[0] < y[1]; if (y[0] === y[1]) return y[0] >= x[0] && y[0] < x[1]; return x[0] < y[1] && y[0] < x[1]; };
  CFG.classes.forEach(c2 => Object.entries(S.sched[c2]).forEach(([k, s]) => {
    const nn = +k; if (c2 === cls && nn === n) return; if (s.date !== date) return;
    if (S.results[c2][nn]) return;
    const o = match(S, c2, nn); if (!overlap(me, iv(s.time, s.end))) return;
    if (c2 === cls && [o.hId, o.aId].some(x => x && (x === m.hId || x === m.aId))) conflicts.push('Jogador com partida simultânea: ' + o.code + ' às ' + s.time + '.');
    if (court && s.court && norm(s.court) === norm(court)) conflicts.push('Quadra "' + court + '" ocupada por ' + o.code + ' às ' + s.time + '.');
  }));
  if (conflicts.length) return fail('Conflito de agendamento. ' + conflicts.join(' '));
  const before = S.sched[cls][n] || null;
  const s = { date, time, end, court, obs: String(d.obs || '').trim(), updatedAt: nowISO() };
  S.sched[cls][n] = s;
  audit(S, before ? 'Alteração de agendamento' : 'Agendamento de partida', gameCode(cls, n), before, s, d.reason);
  return OK();
}
function unscheduleMatch(S, cls, n, reason) {
  const before = S.sched[cls][n]; if (!before) return fail('Partida sem agendamento.');
  delete S.sched[cls][n]; audit(S, 'Remoção de agendamento', gameCode(cls, n), before, null, reason); return OK();
}

// ───────────────────────── Placares e pontuação ─────────────────────────
const isInt = v => Number.isInteger(v) && v >= 0;
function validSet(a, b) { if (!isInt(a) || !isInt(b)) return false; const w = Math.max(a, b), l = Math.min(a, b);
  if (w === 6) return l <= 4; if (w === 7) return l === 5 || l === 6; return false; }
function validMTB(a, b) { if (!isInt(a) || !isInt(b)) return false; const w = Math.max(a, b), l = Math.min(a, b);
  if (w < 10 || w - l < 2) return false; if (w > 10 && w - l !== 2) return false; return true; }
// Avalia um lançamento (do ponto de vista mandante/visitante). Não depende do estado.
function evaluate(input, settings) {
  const errors = [];
  if (input.type === 'wo') {
    if (input.woWinner !== 'H' && input.woWinner !== 'A') errors.push('Identifique o vencedor do W.O.');
    if (errors.length) return { ok: false, errors };
    const H = input.woWinner === 'H', P = CFG.points.wo;
    return { ok: true, errors, type: 'wo', winner: input.woWinner, s1: H ? [6, 0] : [0, 6], s2: H ? [6, 0] : [0, 6], tb: null,
      setsH: H ? 2 : 0, setsA: H ? 0 : 2, gamesH: H ? 12 : 0, gamesA: H ? 0 : 12, ptsH: H ? P[0] : P[1], ptsA: H ? P[1] : P[0], kind: '20' };
  }
  if (input.type !== 'played') return { ok: false, errors: ['Tipo de resultado inválido.'] };
  const s1 = input.s1 || [], s2 = input.s2 || [], tb = input.tb;
  if (!validSet(s1[0], s1[1])) errors.push('Placar do 1º set inválido (válidos: 6x0–6x4, 7x5, 7x6).');
  if (!validSet(s2[0], s2[1])) errors.push('Placar do 2º set inválido (válidos: 6x0–6x4, 7x5, 7x6).');
  if (errors.length) return { ok: false, errors };
  const w1 = s1[0] > s1[1] ? 'H' : 'A', w2 = s2[0] > s2[1] ? 'H' : 'A';
  const hasTb = tb && (tb[0] !== null && tb[0] !== undefined && tb[0] !== '' || tb[1] !== null && tb[1] !== undefined && tb[1] !== '');
  let winner, tbv = null;
  if (w1 === w2) {
    if (hasTb) return { ok: false, errors: ['Partida encerrada por 2x0: não preencha o match tie-break.'] };
    winner = w1;
  } else {
    if (!hasTb) return { ok: false, errors: ['Sets empatados em 1x1: o match tie-break é obrigatório.'] };
    if (!validMTB(tb[0], tb[1])) return { ok: false, errors: ['Match tie-break inválido (mín. 10 pontos, diferença de 2; acima de 10 a diferença deve ser exatamente 2).'] };
    tbv = [tb[0], tb[1]]; winner = tb[0] > tb[1] ? 'H' : 'A';
  }
  const two = w1 === w2, P = two ? CFG.points.w20 : CFG.points.w21, H = winner === 'H';
  let gH = s1[0] + s2[0], gA = s1[1] + s2[1];
  if (!two && settings && settings.mtbAsGame !== false) { if (H) gH++; else gA++; }
  return { ok: true, errors, type: 'played', winner, s1: [s1[0], s1[1]], s2: [s2[0], s2[1]], tb: tbv,
    setsH: two ? (H ? 2 : 0) : (H ? 2 : 1), setsA: two ? (H ? 0 : 2) : (H ? 1 : 2), gamesH: gH, gamesA: gA,
    ptsH: H ? P[0] : P[1], ptsA: H ? P[1] : P[0], kind: two ? '20' : '21' };
}
function scoreText(r) {
  if (!r) return '';
  if (r.type === 'wo') return 'W.O.';
  return r.s1[0] + '/' + r.s1[1] + ' ' + r.s2[0] + '/' + r.s2[1] + (r.tb ? ' [' + r.tb[0] + '/' + r.tb[1] + ']' : '');
}

// Contagens de partidas concluídas por jogador
function playerCounts(S, cls, pid, excludeN) {
  const byRef = Array(9).fill(0), byCivil = {}; let total = 0;
  Object.entries(S.results[cls]).forEach(([k, r]) => {
    const n = +k; if (n === excludeN) return; const m = match(S, cls, n);
    if (m.hId !== pid && m.aId !== pid) return;
    total++; byRef[m.month]++;
    const pm = playedMonthOf(r); if (r.type === 'played' && pm === m.month) byCivil[pm] = (byCivil[pm] || 0) + 1;
  });
  return { byRef, byCivil, total };
}
function validateResult(S, cls, n, input, today) {
  const errors = [];
  if (!CFG.classes.includes(cls)) return { ok: false, errors: ['Classe inválida.'] };
  if (!(Number.isInteger(n) && n >= 1 && n <= 378)) return { ok: false, errors: ['Resultado sem partida vinculada ao calendário oficial.'] };
  if (!isPublished(S, cls)) return { ok: false, errors: ['Lançamento bloqueado: o calendário oficial ainda não foi publicado.'] };
  if (S.classes[cls].status === 'encerrada') return { ok: false, errors: ['A temporada está encerrada. Novos lançamentos estão bloqueados.'] };
  const m = match(S, cls, n);
  if (!m.hId || !m.aId) return { ok: false, errors: ['Partida sem jogadores vinculados.'] };
  const ph = playerById(S, m.hId), pa = playerById(S, m.aId);
  if (!ph || !pa || ph.cls !== cls || pa.cls !== cls) errors.push('Partida entre classes diferentes ou com jogador inválido.');
  if (input.hId && input.hId !== m.hId || input.aId && input.aId !== m.aId) errors.push('Não é permitido alterar os jogadores vinculados ao confronto.');
  if (m.result && !input.editing) errors.push('Resultado duplicado: esta partida já possui resultado. Utilize a edição.');
  const w = playWindow(S, cls, n), date = input.date || '';
  let pm = input.month; if (pm === undefined || pm === null || pm === '') pm = isISODate(date) ? monthOfDate(date) : null;
  pm = pm === null ? null : Number(pm);
  if (!Number.isInteger(pm) || pm < 0 || pm > 8) errors.push('Informe o mês de realização da partida (março a novembro de 2027).');
  else {
    if (today && MONTHS[pm].start > today) errors.push('Mês de realização futuro: não é possível registrar partida ainda não realizada.');
    if (pm < w.from || pm > w.to) errors.push(w.late ? 'Mês de realização não permitido. ' + windowText(w) + (pm < w.from ? ' O jogo não pode ser realizado antes do mês de inscrição.' : '')
      : 'Ambos os jogadores estavam inscritos no início de ' + MONTHS[w.ref].name + ': a partida deve ser realizada em ' + MONTHS[w.ref].name + '.');
    if (date) {
      if (!isISODate(date)) errors.push('Data inválida.');
      else { if (date < MONTHS[pm].start || date > MONTHS[pm].end) errors.push('A data deve estar dentro do mês de realização (' + MONTHS[pm].name + ').');
        if (today && date > today) errors.push('Data futura: não é possível registrar partida ainda não realizada.'); }
    }
  }
  const ev = evaluate(input, S.settings);
  if (!ev.ok) errors.push(...ev.errors);
  let after = null;
  if (!errors.length) {
    after = {};
    for (const [side, pid] of [['H', m.hId], ['A', m.aId]]) {
      const c = playerCounts(S, cls, pid, n), nm = playerById(S, pid).display;
      if (c.byRef[m.month] + 1 > CFG.perMonthPlayer) errors.push(nm + ' ultrapassaria o limite de 3 partidas concluídas em ' + MONTHS[m.month].name + '.');
      if (c.total + 1 > CFG.perPlayer) errors.push(nm + ' ultrapassaria o limite de 27 partidas na temporada.');
      if (ev.type === 'played' && pm === m.month && (c.byCivil[pm] || 0) + 1 > CFG.perMonthPlayer) errors.push(nm + ' ultrapassaria 3 partidas regulares realizadas em ' + MONTHS[pm].name + '.');
      after[side] = c.byRef[m.month] + 1; after[side + 'P'] = plannedByMonth(S, cls, pid)[m.month];
    }
  }
  return { ok: errors.length === 0, errors, ev, match: m, monthAfter: after, window: w, playedMonth: pm };
}
function saveResult(S, cls, n, input, today, reason) {
  const editing = !!S.results[cls][n];
  if (editing && !String(reason || '').trim()) return fail('Informe o motivo da correção do resultado.');
  const v = validateResult(S, cls, n, Object.assign({}, input, { editing }), today);
  if (!v.ok) return fail(v.errors.join(' '));
  const before = S.results[cls][n] || null, ev = v.ev, m = v.match;
  const r = { id: before ? before.id : uid('R'), n, month: v.playedMonth, date: input.date || '', type: ev.type, s1: ev.s1, s2: ev.s2, tb: ev.tb,
    winnerId: ev.winner === 'H' ? m.hId : m.aId, wo: ev.type === 'wo', woWinner: ev.type === 'wo' ? ev.winner : null,
    obs: String(input.obs || '').trim(), createdAt: before ? before.createdAt : nowISO(), updatedAt: nowISO() };
  if (before && before.by) r.by = before.by;
  S.results[cls][n] = r;
  audit(S, editing ? 'Edição de resultado' : 'Inclusão de resultado', gameCode(cls, n), before, r, reason);
  return OK({ result: r, ev });
}
function deleteResult(S, cls, n, reason) {
  const before = S.results[cls][n]; if (!before) return fail('A partida não possui resultado.');
  if (S.classes[cls].status === 'encerrada') return fail('A temporada está encerrada.');
  if (!String(reason || '').trim()) return fail('Informe o motivo da exclusão.');
  delete S.results[cls][n];
  audit(S, 'Exclusão de resultado', gameCode(cls, n), before, null, reason);
  return OK();
}

// ───────────────────────── Estatísticas e classificação ─────────────────────────
// period: {mode:'season'} | {mode:'month', m} | {mode:'upto', m}
function inPeriod(month, period) {
  if (!period || period.mode === 'season') return true;
  if (period.mode === 'month') return month === period.m;
  return month <= period.m;
}
const periodKey = p => (!p || p.mode === 'season') ? 'season' : p.mode + ':' + p.m;
function periodLabel(p) {
  if (!p || p.mode === 'season') return 'Temporada acumulada';
  if (p.mode === 'month') return 'Mês de ' + MONTHS[p.m].name;
  return 'Acumulado até ' + MONTHS[p.m].name;
}
function emptyStats(p) { return { id: p.id, pts: 0, j: 0, v: 0, d: 0, v20: 0, v21: 0, woW: 0, woL: 0, sg: 0, sp: 0, gg: 0, gp: 0,
  hDone: 0, aDone: 0, hWin: 0, aWin: 0 }; }
function periodResults(S, cls, period) {
  const out = [];
  Object.entries(S.results[cls]).forEach(([k, r]) => { const m = match(S, cls, +k); if (inPeriod(m.month, period)) out.push({ m, r }); });
  return out;
}
function computeStats(S, cls, period) {
  const st = {}; classPlayers(S, cls).forEach(p => { st[p.id] = emptyStats(p); });
  const list = periodResults(S, cls, period);
  list.forEach(({ m, r }) => {
    const ev = evaluate(r.type === 'wo' ? { type: 'wo', woWinner: r.woWinner } : { type: 'played', s1: r.s1, s2: r.s2, tb: r.tb }, S.settings);
    if (!ev.ok) return;
    const H = st[m.hId], A = st[m.aId]; if (!H || !A) return;
    H.pts += ev.ptsH; A.pts += ev.ptsA; H.j++; A.j++;
    H.sg += ev.setsH; H.sp += ev.setsA; A.sg += ev.setsA; A.sp += ev.setsH;
    H.gg += ev.gamesH; H.gp += ev.gamesA; A.gg += ev.gamesA; A.gp += ev.gamesH;
    H.hDone++; A.aDone++;
    const W = ev.winner === 'H' ? H : A, L = ev.winner === 'H' ? A : H;
    W.v++; L.d++; if (ev.kind === '20') W.v20++; else W.v21++;
    if (ev.type === 'wo') { W.woW++; L.woL++; }
    if (ev.winner === 'H') H.hWin++; else A.aWin++;
  });
  Object.values(st).forEach(s => { s.ss = s.sg - s.sp; s.sga = s.gg - s.gp; s.aprov = s.j ? Math.round(s.v / s.j * 1000) / 10 : 0; });
  return { stats: st, list };
}
const CRIT = ['Pontos', 'Vitórias', 'Saldo de sets', 'Saldo de games'];
const keyOf = s => [s.pts, s.v, s.ss, s.sga];
function cmpKey(a, b) { for (let i = 0; i < 4; i++) if (a[i] !== b[i]) return b[i] - a[i]; return 0; }
function firstDiff(a, b) { for (let i = 0; i < 4; i++) if (a[i] !== b[i]) return CRIT[i]; return null; }
function tieSignature(group, stats, list) {
  const ids = group.slice().sort(), set = new Set(ids);
  const h2h = list.filter(({ m }) => set.has(m.hId) && set.has(m.aId)).map(({ m, r }) => m.n + ':' + r.winnerId).sort();
  return JSON.stringify({ ids, k: ids.map(id => keyOf(stats[id])), h2h });
}
// Resolve um grupo empatado pelos 4 primeiros critérios através do confronto direto.
// Retorna lista de subgrupos ordenados; subgrupos com >1 jogador permanecem empatados.
function resolveH2H(group, list) {
  const set = new Set(group);
  const games = list.filter(({ m }) => set.has(m.hId) && set.has(m.aId));
  if (group.length === 2) {
    const g = games[0]; if (!g) return [group];
    const w = g.r.winnerId; return [[w], [group.find(x => x !== w)]];
  }
  const need = group.length * (group.length - 1) / 2;
  if (games.length < need) return [group]; // nem todos se enfrentaram
  const wins = {}; group.forEach(id => { wins[id] = 0; }); games.forEach(({ r }) => { wins[r.winnerId]++; });
  const lv = [...new Set(Object.values(wins))].sort((a, b) => b - a);
  if (lv.length === 1) return [group]; // circular / sem separação
  const out = [];
  lv.forEach(v => { const sub = group.filter(id => wins[id] === v); if (sub.length === 1) out.push(sub); else out.push(...resolveH2H(sub, list)); });
  return out;
}
function findTieDraw(S, cls, period, sig) {
  return S.tieDraws.find(t => t.cls === cls && t.periodKey === periodKey(period) && t.sig === sig && t.status !== 'invalidado') || null;
}
function standings(S, cls, period) {
  const { stats, list } = computeStats(S, cls, period);
  const ids = Object.keys(stats);
  ids.sort((a, b) => cmpKey(keyOf(stats[a]), keyOf(stats[b])));
  const groups = []; ids.forEach(id => { const g = groups[groups.length - 1]; if (g && cmpKey(keyOf(stats[g[0]]), keyOf(stats[id])) === 0) g.push(id); else groups.push([id]); });
  const tiers = []; const pending = [];
  groups.forEach(g => {
    if (g.length === 1) { tiers.push({ ids: g, how: null }); return; }
    const subs = resolveH2H(g, list);
    subs.forEach(sub => {
      if (sub.length === 1) { tiers.push({ ids: sub, how: subs.length > 1 ? 'Confronto direto' : null }); return; }
      const sig = tieSignature(sub, stats, list);
      const td = findTieDraw(S, cls, period, sig);
      if (td) td.order.filter(id => sub.includes(id)).forEach(id => tiers.push({ ids: [id], how: 'Sorteio', drawId: td.id }));
      else {
        const anyGame = sub.some(id => stats[id].j > 0);
        pending.push({ ids: sub.slice(), sig, anyGame, h2hPartial: subs.length > 1 });
        tiers.push({ ids: sub.slice().sort((a, b) => norm((playerById(S, a) || {}).display).localeCompare(norm((playerById(S, b) || {}).display))), how: 'Empate pendente', pending: true, sig, anyGame });
      }
    });
  });
  const rows = []; let pos = 1;
  tiers.forEach((t, ti) => {
    t.ids.forEach(id => {
      const p = playerById(S, id);
      rows.push(Object.assign({}, stats[id], { pos, player: p, name: p ? p.display : id, pending: !!t.pending, how: t.how, drawPos: positionOf(S, cls, id), tier: ti }));
    });
    pos += t.ids.length;
  });
  // critério que separa cada jogador do anterior (o 1º colocado: do 2º)
  const sep = (a, b) => firstDiff(keyOf(a), keyOf(b)) || b.how || a.how || '—';
  rows.forEach((r, i) => {
    if (r.pending) r.crit = r.j ? 'Empate pendente' : 'Sem partidas';
    else if (i === 0) r.crit = rows[1] ? sep(r, rows[1]) : '—';
    else r.crit = sep(rows[i - 1], r);
  });
  return { rows, pending, list, stats, periodKey: periodKey(period) };
}
function tieBreakDraw(S, cls, period, ids, opts = {}) {
  if (!isPublished(S, cls)) return fail('Sorteio de desempate disponível somente após a publicação do calendário.');
  const st = standings(S, cls, period);
  const pend = st.pending.find(p => p.ids.length === ids.length && p.ids.every(id => ids.includes(id)));
  if (!pend) return fail('O grupo informado não corresponde a um empate pendente no período.');
  if (!st.list.length) return fail('Não há resultados no período: sorteio desnecessário antes do início da competição.');
  const order = fisherYates(pend.ids.slice().sort(), opts.randInt || cryptoInt);
  const td = { id: uid('D'), cls, periodKey: periodKey(period), period: periodLabel(period), ids: pend.ids.slice(), sig: pend.sig,
    conditions: pend.ids.map(id => ({ id, k: keyOf(st.stats[id]) })), order, ts: nowISO(), status: 'vigente' };
  S.tieDraws.push(td);
  audit(S, 'Sorteio de desempate', 'Classe ' + cls + ' — ' + td.period, null, { jogadores: ids, ordem: order }, opts.reason);
  return OK({ draw: td });
}
// Marca sorteios de desempate cujas condições deixaram de existir (preserva histórico)
function refreshTieDraws(S) {
  let changed = false;
  S.tieDraws.forEach(td => {
    if (td.status === 'invalidado') return;
    const p = td.periodKey === 'season' ? { mode: 'season' } : { mode: td.periodKey.split(':')[0], m: +td.periodKey.split(':')[1] };
    const { stats, list } = computeStats(S, td.cls, p);
    if (!td.ids.every(id => stats[id]) || tieSignature(td.ids, stats, list) !== td.sig) {
      td.status = 'invalidado'; td.invalidatedAt = nowISO(); changed = true;
      audit(S, 'Invalidação de sorteio de desempate', 'Classe ' + td.cls + ' — ' + td.period, { status: 'vigente' }, { status: 'invalidado' }, 'Condições do empate alteradas por mudança nos resultados');
    }
  });
  return changed;
}

// Zonas de acesso/rebaixamento: na Classe B os 4 primeiros sobem; na Classe A os 4 últimos caem
const ZONES = { B: { up: 4, promote: 4 }, A: { down: 4 } };
function zoneOf(cls, i, n, hasResults) { if (!hasResults) return null; const z = ZONES[cls] || {}; if (z.up && i < z.up) return 'up'; if (z.down && i >= n - z.down) return 'down'; return null; }

// Controle mensal
// jogos válidos (sem Bye) de cada mês para um jogador
function plannedByMonth(S, cls, pid) { const o = Array(9).fill(0); allMatches(S, cls).forEach(m => { if ((m.hId === pid || m.aId === pid) && !m.vacant) o[m.month]++; }); return o; }
// cor da célula do controle mensal: c3 verde (completou), c2 amarelo (fez algum, há pendentes), cr vermelho (nenhum jogo),
// cn neutro (mês ainda não iniciado ou mês só com Bye)
const monthCellClass = (done, planned, started = true) => (!planned ? 'cn' : done >= planned ? 'c3' : done > 0 ? 'c2' : started ? 'cr' : 'cn');
function monthlyControl(S, cls) {
  return classPlayers(S, cls).map(p => {
    const c = playerCounts(S, cls, p.id), pl = plannedByMonth(S, cls, p.id);
    return { id: p.id, name: p.display, pos: positionOf(S, cls, p.id), months: c.byRef, total: c.total, planned: pl, plannedTotal: pl.reduce((a, b) => a + b, 0) };
  }).sort((a, b) => (a.pos || 99) - (b.pos || 99) || a.name.localeCompare(b.name));
}
function playerMatches(S, cls, pid) { return allMatches(S, cls).filter(m => m.hId === pid || m.aId === pid); }
function positionPlan(base, pos) { return base.games.map((g, i) => ({ n: i + 1, round: g[0], month: monthOfRound(g[0]), home: g[1] === pos, opp: g[1] === pos ? g[2] : g[1] })).filter((g, i) => base.games[i][1] === pos || base.games[i][2] === pos); }

// ───────────────────────── Configurações e encerramento ─────────────────────────
function started(S) { return CFG.classes.some(c => Object.keys(S.results[c]).length > 0); }
function updateSettings(S, patch, reason) {
  const before = clone(S.settings), keys = Object.keys(patch).filter(k => k in S.settings && S.settings[k] !== patch[k]);
  if (!keys.length) return OK();
  if (started(S) && !String(reason || '').trim()) return fail('Após o início da competição, informe o motivo da alteração (haverá recálculo integral).');
  keys.forEach(k => { S.settings[k] = !!patch[k]; });
  audit(S, 'Alteração de configuração', 'Configurações', before, S.settings, reason);
  refreshTieDraws(S);
  return OK();
}
function seasonPendencies(S, cls, today) {
  const pendingMatches = allMatches(S, cls).filter(m => !m.result && !m.vacant);
  const ties = isPublished(S, cls) ? standings(S, cls, { mode: 'season' }).pending.filter(p => p.anyGame) : [];
  return { pendingMatches, ties };
}
function closeSeason(S, cls, reason, force) {
  if (S.classes[cls].status !== 'publicado') return fail('Só é possível encerrar uma classe com calendário publicado.');
  const p = seasonPendencies(S, cls);
  if ((p.pendingMatches.length || p.ties.length) && !force) return fail('Existem pendências: ' + p.pendingMatches.length + ' partidas sem resultado e ' + p.ties.length + ' empates não resolvidos. Confirme explicitamente para encerrar.');
  S.classes[cls].status = 'encerrada'; S.classes[cls].endedAt = nowISO();
  audit(S, 'Encerramento da temporada', 'Classe ' + cls, { status: 'publicado' }, { status: 'encerrada', pendentes: p.pendingMatches.length, empates: p.ties.length }, reason);
  return OK();
}
function reopenSeason(S, cls, reason) {
  if (S.classes[cls].status !== 'encerrada') return fail('A classe não está encerrada.');
  if (!String(reason || '').trim()) return fail('Informe o motivo da reabertura.');
  S.classes[cls].status = 'publicado';
  audit(S, 'Reabertura da temporada', 'Classe ' + cls, { status: 'encerrada' }, { status: 'publicado' }, reason);
  return OK();
}

// ───────────────────────── Backup ─────────────────────────
function exportBackup(S) {
  return { format: CFG.backupFormat, version: CFG.backupVersion, schema: CFG.schema, exportedAt: nowISO(), competition: CFG.competition, data: clone(S) };
}
function validateBackup(obj) {
  const e = [];
  try {
    if (!obj || typeof obj !== 'object') return { ok: false, errors: ['Arquivo não é um objeto JSON.'] };
    if (obj.format !== CFG.backupFormat) e.push('Formato de backup não reconhecido.');
    if (obj.version !== CFG.backupVersion) e.push('Versão de backup incompatível (' + obj.version + ').');
    const S = obj.data; if (!S || typeof S !== 'object') return { ok: false, errors: e.concat('Backup sem dados.') };
    if (!S.settings || typeof S.settings.mtbAsGame !== 'boolean' || typeof S.settings.allowCrossMonth !== 'boolean') e.push('Configurações ausentes ou inválidas.');
    if (!S.base || !validateBase(S.base).ok) e.push('Calendário-base inválido.');
    if (!S.classes || !CFG.classes.every(c => S.classes[c] && ['abertas', 'encerradas', 'sorteio', 'publicado', 'encerrada'].includes(S.classes[c].status))) e.push('Status das classes inválido.');
    if (!Array.isArray(S.players)) e.push('Lista de jogadores ausente.');
    if (!Array.isArray(S.draws) || !Array.isArray(S.tieDraws) || !Array.isArray(S.audit)) e.push('Sorteios ou histórico ausentes.');
    if (!S.sched || !S.results) e.push('Agendamentos ou resultados ausentes.');
    if (e.length) return { ok: false, errors: e };
    const ids = new Set();
    S.players.forEach(p => { if (!p.id || ids.has(p.id)) e.push('Jogador com ID ausente/duplicado.'); ids.add(p.id);
      if (!CFG.classes.includes(p.cls)) e.push('Jogador com classe inválida: ' + p.display); if (!p.name || !p.display) e.push('Jogador sem nome.'); });
    CFG.classes.forEach(c => {
      if (S.players.filter(p => p.cls === c).length > 28) e.push('Classe ' + c + ' com mais de 28 jogadores.');
      const vig = S.draws.filter(d => d.cls === c && d.status === 'vigente');
      if (vig.length > 1) e.push('Mais de um sorteio vigente na Classe ' + c + '.');
      const st = S.classes[c].status;
      if (['sorteio', 'publicado', 'encerrada'].includes(st)) {
        if (vig.length !== 1) e.push('Classe ' + c + ' sem sorteio vigente.');
        else { const m = vig[0].map, occ = Array.isArray(m) ? m.filter(Boolean) : []; if (!Array.isArray(m) || m.length !== 28 || new Set(occ).size !== occ.length || !occ.every(id => ids.has(id))) e.push('Sorteio vigente inválido na Classe ' + c + '.'); }
      }
      const res = S.results[c] || {}, sch = S.sched[c] || {};
      if (Object.keys(res).length && !['publicado', 'encerrada'].includes(st)) e.push('Resultados na Classe ' + c + ' sem calendário publicado.');
      Object.entries(res).forEach(([k, r]) => {
        const n = +k; if (!(n >= 1 && n <= 378) || r.n !== n) { e.push('Resultado vinculado a partida inexistente: ' + k); return; }
        const ev = evaluate(r.type === 'wo' ? { type: 'wo', woWinner: r.woWinner } : { type: 'played', s1: r.s1, s2: r.s2, tb: r.tb }, S.settings);
        if (!ev.ok) e.push('Placar inválido em ' + gameCode(c, n) + '.');
        if (playedMonthOf(r) < 0 || (r.date && !isISODate(r.date))) e.push('Mês/data de realização inválidos em ' + gameCode(c, n) + '.');
      });
      Object.keys(sch).forEach(k => { if (!(+k >= 1 && +k <= 378)) e.push('Agendamento de partida inexistente: ' + k); });
    });
    if (S.photos !== undefined && (typeof S.photos !== 'object' || Object.entries(S.photos).some(([id, d]) => !ids.has(id) || !validPhoto(d)))) e.push('Fotos inválidas ou de jogadores inexistentes.');
  } catch (err) { e.push('Erro ao validar: ' + err.message); }
  return { ok: e.length === 0, errors: e.slice(0, 30) };
}
function restoreBackup(obj) {
  const v = validateBackup(obj); if (!v.ok) return fail(v.errors.join(' '));
  const S = clone(obj.data); S.photos = S.photos || {};
  audit(S, 'Importação de backup', 'Base completa', null, { exportedAt: obj.exportedAt, version: obj.version });
  return OK({ state: S });
}

// ───────────────────────── Dashboard ─────────────────────────
function refMonth(today) { if (today < CFG.seasonStart) return 0; if (today > CFG.seasonEnd) return 8; return Math.max(0, monthOfDate(today)); }
function dashboard(S, classes, scope, today) { // scope: 'season' | month index
  const k = classes.length;
  const M = []; classes.forEach(c => allMatches(S, c).forEach(m => M.push(m)));
  const inScope = m => scope === 'season' || m.month === scope;
  const sm = M.filter(inScope);
  const status = m => matchStatus(m, today);
  const cnt = arr => { const o = { vaga: 0, pendente: 0, agendada: 0, realizada: 0, wo: 0, atrasada: 0 }; arr.forEach(m => o[status(m)]++); return o; };
  const c = cnt(sm), rm = refMonth(today), cm = cnt(M.filter(m => m.month === rm));
  const prev = sm.length, done = c.realizada + c.wo;
  const ins = classes.reduce((s, cl) => s + classPlayers(S, cl).length, 0);
  const byMonth = MONTHS.map(mo => { const a = M.filter(m => m.month === mo.i); const x = cnt(a); return { prev: a.length, done: x.realizada + x.wo, played: x.realizada, wo: x.wo }; });
  let acc = 0, accP = 0; const cum = byMonth.map(b => { acc += b.done; accP += b.prev; return { prev: accP, done: acc }; });
  const byRound = Array.from({ length: 27 }, (_, i) => { const a = M.filter(m => m.round === i + 1); const d = a.filter(m => m.result).length; return { round: i + 1, prev: a.length, done: d, pct: a.length ? d / a.length * 100 : 0 }; });
  const kinds = { v20: 0, v21: 0, wo: 0 };
  sm.forEach(m => { if (!m.result) return; if (m.result.type === 'wo') kinds.wo++; else if (m.result.tb) kinds.v21++; else kinds.v20++; });
  const civil = MONTHS.map(mo => M.filter(m => m.result && m.result.type === 'played' && playedMonthOf(m.result) === mo.i).length);
  const leaders = classes.map(cl => { if (!isPublished(S, cl)) return { cls: cl, row: null }; const st = standings(S, cl, scope === 'season' ? { mode: 'season' } : { mode: 'month', m: scope }); const r = st.rows[0]; return { cls: cl, row: r && r.j > 0 ? r : null, tied: r && r.pending }; });
  return { inscritos: ins, vagas: CFG.maxPerClass * k - ins, prevSeason: 378 * k, prevMonth: 42 * k, refMonth: rm,
    scopePrev: prev, agendadas: c.agendada, realizadas: c.realizada, wo: c.wo, concluidas: done, pendentes: prev - done, atrasadas: c.atrasada,
    pctScope: prev ? done / prev * 100 : 0, pctMonth: cm.realizada + cm.wo ? (cm.realizada + cm.wo) / (42 * k) * 100 : 0,
    pctSeason: M.length ? M.filter(m => m.result).length / M.length * 100 : 0, status: c, byMonth, cum, byRound, kinds, civil, leaders };
}

// ───────────────────────── Persistência: documentos ─────────────────────────
function toDocs(S) {
  const docs = {
    core: { schema: S.schema, settings: S.settings, base: S.base, classes: S.classes, players: S.players.map(scrub), draws: S.draws, tieDraws: S.tieDraws, meta: S.meta,
      auditChunks: Math.ceil(S.audit.length / CFG.auditChunk) },
    sch_A: { items: S.sched.A }, sch_B: { items: S.sched.B }, res_A: { items: S.results.A }, res_B: { items: S.results.B },
  };
  Object.entries(S.photos || {}).forEach(([id, data]) => { docs['photo_' + id] = { id, data }; });
  for (let i = 0; i < docs.core.auditChunks; i++) docs['audit_' + pad(i + 1, 4)] = { items: S.audit.slice(i * CFG.auditChunk, (i + 1) * CFG.auditChunk).map(a => Object.assign({}, a, { before: scrub(a.before), after: scrub(a.after) })) };
  return docs;
}
function fromDocs(map) {
  const core = map.core; if (!core) return null;
  const S = { schema: core.schema, settings: core.settings, base: core.base, classes: core.classes, players: core.players || [], draws: core.draws || [],
    tieDraws: core.tieDraws || [], meta: core.meta || {}, sched: { A: (map.sch_A || {}).items || {}, B: (map.sch_B || {}).items || {} },
    results: { A: (map.res_A || {}).items || {}, B: (map.res_B || {}).items || {} }, audit: [], photos: {} };
  Object.keys(map).forEach(k => { if (k.startsWith('photo_') && map[k] && validPhoto(map[k].data)) S.photos[map[k].id] = map[k].data; });
  Object.keys(map).filter(k => /^audit_\d{4}$/.test(k)).sort().forEach(k => { const d = map[k]; if (d && d.items) S.audit.push(...d.items); });
  return clone(S);
}

// Cores dos meses (tela, Excel e PDF): matiz por mês, tom por rodada
const MHUE = [210, 145, 45, 275, 8, 182, 325, 88, 28];
function hsl2hex(h, s, l) { const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [f(0), f(8), f(4)].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('').toUpperCase(); }
function mixWhite(hex, p) { return [0, 2, 4].map(i => { const c = parseInt(hex.substr(i, 2), 16); return Math.round(c * p + 255 * (1 - p)).toString(16).padStart(2, '0'); }).join('').toUpperCase(); }
const ROUND_MIX = [0.07, 0.15, 0.25];
const monthBar = mi => hsl2hex(MHUE[mi], 0.6, 0.52);
const monthTint = (mi, p) => mixWhite(hsl2hex(MHUE[mi], 0.7, 0.55), p);
const roundTint = m => monthTint(m.month, ROUND_MIX[(m.round - 1) % 3]);

const API = { cpfDigits, validCPF, fmtCPF, SENSITIVE, scrub, MHUE, monthBar, monthTint, roundTint, CFG, MONTHS, STATUS_LABEL, MATCH_STATUS_LABEL, CRIT, pad, gameCode, roundOf, monthOfRound, monthOfGame, monthOfDate, isISODate, isTime, norm, clone, fmtDate, fmtMonthYear, monthStartOf, MES, uid,
  cryptoInt, fisherYates, mulberry32, circlePairs, generateBase, validateBase, balanceReport, baseGame, newState, classStatus, isPublished, classPlayers, activeCount,
  playerById, currentDraw, posMap, positionOf, nextInscription, addPlayer, updatePlayer, deletePlayer, setPlayerStatus, closeRegistrations, reopenRegistrations,
  canDraw, doDraw, validateDraw, canPublish, publish, cancelPublication, match, allMatches, matchStatus, monthEnded, scheduleMatch, unscheduleMatch,
  byeNumber, byeLabel, playWindow, eligibleIn, vacantPositions, assignVacancy, windowText, playedMonthOf, validSet, validMTB, evaluate, scoreText, playerCounts, validateResult, saveResult, deleteResult, inPeriod, periodKey, periodLabel, computeStats, standings,
  tieBreakDraw, refreshTieDraws, monthlyControl, plannedByMonth, monthCellClass, playerMatches, positionPlan, started, updateSettings, seasonPendencies, closeSeason, reopenSeason,
  ZONES, zoneOf, setPhoto, validPhoto, exportBackup, validateBackup, restoreBackup, refMonth, dashboard, toDocs, fromDocs, nowISO };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.LTC = API;
})(typeof window !== 'undefined' ? window : this);
