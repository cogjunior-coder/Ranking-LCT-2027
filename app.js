/* Ranking de Tênis LTC 2027 — interface. Regras em logic.js; exportação em xlsx.js/reports.js. */
{
const L = window.LTC, X = window.XLSXW, R = window.REPORTS, TT = window.LTCTESTS;
const { CFG, MONTHS } = L;
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const h = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const localToday = () => { const d = new Date(); return d.getFullYear() + '-' + L.pad(d.getMonth() + 1) + '-' + L.pad(d.getDate()); };
const fmtTs = ts => { if (!ts) return ''; const d = new Date(ts); return L.pad(d.getDate()) + '/' + L.pad(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + L.pad(d.getHours()) + ':' + L.pad(d.getMinutes()); };
const n1 = v => (Math.round(v * 10) / 10).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const sgn = v => (v > 0 ? '+' : '') + v;

// ───────── ícones (traçado Lucide) ─────────
const IC = {
  dash: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  res: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
  trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  dl: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  up: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', edit: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>', trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>', eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>', shuffle: '<path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="m18 2 4 4-4 4"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/><path d="m18 14 4 4-4 4"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>', lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', check: '<path d="M20 6 9 17l-5-5"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>', play: '<polygon points="6 3 20 12 6 21 6 3"/>',
};
const ic = k => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + IC[k] + '</svg>';

// ───────── estado ─────────
let S = null, MODE = 'loading', TODAY = localToday(), RO = false, OFFICIAL = null, DB = null, DL = null, USER = null, ROLE = { role: 'visitor' };
let RAW = {}, PEOPLE_SAVED = {}, PENDING = 0, CONFLICT = false, SYNC_T = null, PUSHST = null;
let lastSaved = {}, saveChain = Promise.resolve(), saveInfo = { state: 'idle', at: null, err: null };
const UI = { tab: 'dashboard', cls: 'A',
  dash: { scope: null, period: 'geral' },
  ins: { q: '', cls: 'all', st: 'all', reveal: false },
  cal: { showVac: false, mode: 'table', month: 'all', round: 'all', player: '', cond: 'any', status: 'all', q: '', date: '', sort: 'n', dir: 1, view: 0 },
  res: { tab: 'lancar', month: null, q: '', h: { month: 'all', round: 'all', player: '', q: '', type: 'all', from: '', to: '' } },
  rk: { mode: 'season', m: 0, full: false, open: {} },
  adm: { sec: 'geral', q: '', lim: 60, tests: null },
};
try { const sv = JSON.parse(localStorage.getItem('ltc2027ui') || '{}'); if (sv.cls === 'A' || sv.cls === 'B') UI.cls = sv.cls; if (sv.rkFull) UI.rk.full = true; } catch (e) { /* sem armazenamento local */ }
const remember = () => { try { localStorage.setItem('ltc2027ui', JSON.stringify({ cls: UI.cls, rkFull: UI.rk.full })); } catch (e) { /* ignora */ } };
const canEdit = () => !RO && MODE !== 'loading';
// comandos que só o administrador vê e usa (visitantes e jogadores apenas consultam; o mandante lança o próprio resultado)
const ADMIN_ONLY = ['pushTest', 'sendNotice', 'admSec', 'auditMore', 'runTests', 'backup', 'import', 'demo', 'setting', 'exp', 'expRes', 'expCal', 'xcal', 'expPlayer'];
// jogador inscrito com conta: lança só os próprios jogos como mandante, uma vez (correções só pelo administrador)
const isPlayer = () => ROLE.role === 'player' && MODE === 'db';
const canLaunch = m => isPlayer() && !!m && !m.result && !m.vacant && !!m.hId && m.hId === ROLE.player_id && S.classes[m.cls].status === 'publicado';
const C = () => UI.cls;

// ───────── capacidades da plataforma ─────────
const cap = n => (window.claude && typeof window.claude.use === 'function') ? window.claude.use(n).catch(() => null) : Promise.resolve(null);

async function boot() {
  S = L.newState(); render();
  const [db, user, dl] = await Promise.all([cap('db'), cap('user'), cap('downloads')]);
  DB = db; DL = dl; USER = user;
  if (user) { try { if (user.profile) ROLE = await user.profile(); if ((await user.isOwner()) === false) RO = true; } catch (e) { /* decide na gravação */ } }
  if (ROLE.role === 'player' && (ROLE.cls === 'A' || ROLE.cls === 'B')) UI.cls = ROLE.cls;
  if (!db) { MODE = 'memory'; render(); return; }
  let done = false; const timer = setTimeout(() => { if (!done) { saveInfo.err = 'Os dados salvos ainda não puderam ser acessados. Aguardando conexão…'; render(); } }, 10000);
  try {
    const snap = await db.collection('ltc').get(); done = true; clearTimeout(timer);
    RAW = {}; snap.docs.forEach(d => { RAW[d.id] = d.data(); });
    applyRaw(true);
    MODE = 'db'; saveInfo.err = null;
    if (ROLE.role === 'admin' && !RO) {
      try { await loadPeople(); }
      catch (e) { RO = true; saveInfo.err = 'Banco desatualizado: rode o arquivo supabase_jogadores.sql no SQL Editor do Supabase. Até lá, a base fica em modo leitura.'; toast(saveInfo.err, true); }
    }
  } catch (e) { done = true; clearTimeout(timer); MODE = 'memory';
    saveInfo.err = e && e.code === '42703' ? 'Banco desatualizado: rode o arquivo supabase_jogadores.sql no SQL Editor do Supabase e recarregue a página.' : 'Falha ao carregar os dados salvos (' + (e && e.code || 'erro') + '). Nada será gravado nesta sessão para não sobrescrever a base.'; }
  render();
  if (MODE === 'db') { if (ROLE.role === 'admin' && !RO) save(); startSync(); refreshPush(); }
}
// monta o estado a partir dos documentos lidos; guarda a forma canônica para comparar nas gravações
function applyRaw(first) {
  const loaded = L.fromDocs(RAW); if (!loaded) return false;
  const priv = {}; if (S) S.players.forEach(p => { priv[p.id] = { email: p.email, cpf: p.cpf, phone: p.phone, access: p.access }; });
  S = loaded; if (!first) S.players.forEach(p => { if (priv[p.id]) Object.assign(p, priv[p.id]); });
  lastSaved = {}; const d = L.toDocs(S);
  Object.keys(RAW).forEach(k => { lastSaved[k] = k in d ? JSON.stringify(d[k]) : '\u0000'; });
  // base antiga com e-mail/telefone no documento público: força regravar o núcleo já sem os dados pessoais
  if (RAW.core && (RAW.core.players || []).some(p => p.email || p.phone || p.cpf)) lastSaved.core = '\u0000';
  return true;
}
// dados pessoais (tabela privada, só administrador)
const personRow = p => ({ player_id: p.id, cls: p.cls, name: p.name, email: p.email ? String(p.email).trim().toLowerCase() : null, cpf: p.cpf ? L.cpfDigits(p.cpf) : null, phone: p.phone || '' });
async function loadPeople() {
  const rows = await window.LTC_API.people.list(), by = {};
  rows.forEach(r => { by[r.player_id] = r; });
  PEOPLE_SAVED = {};
  S.players.forEach(p => { const r = by[p.id];
    if (r) { p.email = r.email || p.email || ''; p.cpf = r.cpf || p.cpf || ''; p.phone = r.phone || p.phone || ''; p.access = r.user_id ? { at: r.linked_at } : null; } else p.access = null; });
  rows.forEach(r => { PEOPLE_SAVED[r.player_id] = JSON.stringify({ player_id: r.player_id, cls: r.cls, name: r.name, email: r.email || null, cpf: r.cpf || null, phone: r.phone || '' }); });
}
// atualização automática: confere a versão dos documentos e recarrega só o que mudou (ex.: um jogador lançou um resultado)
function startSync() { if (SYNC_T) return; SYNC_T = setInterval(() => { syncNow(); }, 20000); document.addEventListener('visibilitychange', () => { if (!document.hidden) syncNow(); }); }
async function syncNow(force) {
  if (MODE !== 'db' || !DB || !DB.revs) return false;
  if (!force && (PENDING > 0 || MODALS.length || document.hidden)) return false;
  try {
    const now = await DB.revs('ltc'), known = DB.known('ltc');
    const changed = Object.keys(now).filter(k => now[k] !== known[k]), gone = Object.keys(known).filter(k => !(k in now));
    if (!changed.length && !gone.length) return false;
    if (changed.length) { const snap = await DB.collection('ltc').get(changed); snap.docs.forEach(d => { RAW[d.id] = d.data(); }); }
    gone.forEach(k => { delete RAW[k]; });
    if (!applyRaw(false)) return false;
    if (ROLE.role === 'admin' && !RO) { try { const rows = await window.LTC_API.people.list(); const acc = {}; rows.forEach(r => { acc[r.player_id] = r.user_id ? { at: r.linked_at } : null; }); S.players.forEach(p => { p.access = acc[p.id] || null; }); } catch (e) { /* mantém */ } }
    render(); return true;
  } catch (e) { return false; }
}
async function writeDoc(k, body) {
  const ref = DB.doc('ltc/' + k);
  for (let a = 0; a < 2; a++) {
    try { if (body === null) await ref.delete(); else await ref.set(body); return; }
    catch (e) { if (e && e.code === 'unavailable' && a === 0) { await new Promise(r => setTimeout(r, 600 + Math.random() * 800)); continue; } throw e; }
  }
}
function save() {
  if (MODE !== 'db') { paintSave(); return; }
  const docs = L.toDocs(S), jobs = [];
  Object.entries(docs).forEach(([k, v]) => { const s = JSON.stringify(v); if (lastSaved[k] !== s) jobs.push([k, v, s]); });
  Object.keys(lastSaved).forEach(k => { if (!(k in docs)) jobs.push([k, null, null]); });
  let pj = null;
  if (ROLE.role === 'admin' && window.LTC_API && window.LTC_API.enabled) {
    const rows = S.players.map(personRow), up = rows.filter(r => PEOPLE_SAVED[r.player_id] !== JSON.stringify(r)), del = Object.keys(PEOPLE_SAVED).filter(id => !S.players.some(p => p.id === id));
    if (up.length || del.length) pj = { up, del };
  }
  if (!jobs.length && !pj) return;
  saveInfo.state = 'saving'; paintSave(); PENDING++;
  if (pj) saveChain = saveChain.then(async () => {
    try { await window.LTC_API.people.remove(pj.del); await window.LTC_API.people.upsert(pj.up);
      pj.del.forEach(id => { delete PEOPLE_SAVED[id]; }); pj.up.forEach(r => { PEOPLE_SAVED[r.player_id] = JSON.stringify(r); }); }
    catch (e) { saveInfo.state = 'err'; saveInfo.err = e && e.code === 'conflict' ? 'E-mail ou CPF já usado por outra inscrição: dados pessoais não salvos. Corrija o cadastro.' : 'Falha ao salvar e-mail/CPF/telefone (' + (e && e.code || 'erro') + ').'; toast(saveInfo.err, true); }
  });
  jobs.forEach(([k, v, s]) => { saveChain = saveChain.then(async () => {
    try { await writeDoc(k, v); if (s === null) delete lastSaved[k]; else lastSaved[k] = s; if (saveInfo.state !== 'err') { saveInfo.state = 'ok'; saveInfo.err = null; } saveInfo.at = new Date(); }
    catch (e) { saveInfo.state = 'err'; const c = e && e.code;
      if (c === 'conflict') { CONFLICT = true; saveInfo.err = 'Os dados foram alterados por outro usuário (por exemplo, um jogador lançou um resultado) enquanto você editava. A tela foi atualizada: confira e refaça a última alteração.'; }
      else saveInfo.err = c === 'invalid_argument' ? 'Sem permissão de gravação nesta base (somente leitura).' : c === 'quota_exceeded' ? 'Limite de armazenamento atingido. Exporte um backup.' : 'Falha ao salvar (' + (c || 'erro') + '). Exporte um backup.';
      if (c === 'invalid_argument') RO = true; if (c !== 'conflict') { toast(saveInfo.err, true); render(); } }
    paintSave(); }); });
  saveChain = saveChain.then(async () => { PENDING = Math.max(0, PENDING - 1);
    if (CONFLICT) { CONFLICT = false; await syncNow(true); toast(saveInfo.err, true); }
    else if (saveInfo.state === 'saving') saveInfo.state = 'ok';
    paintSave(); });
}
function paintSave() {
  const el = $('#saveInd'); if (!el) return;
  el.textContent = MODE === 'demo' ? 'Demonstração (não grava)' : MODE === 'memory' ? 'Sem persistência' : MODE === 'loading' ? 'Carregando…'
    : saveInfo.state === 'saving' ? 'Salvando…' : saveInfo.state === 'err' ? 'Erro ao salvar' : saveInfo.at ? 'Salvo às ' + L.pad(saveInfo.at.getHours()) + ':' + L.pad(saveInfo.at.getMinutes()) : 'Dados salvos';
}
// executa uma operação de negócio, registra e persiste
function op(res, okMsg, after) {
  if (!res || !res.ok) { toast(res ? res.error : 'Operação não concluída.', true); return false; }
  L.refreshTieDraws(S); save(); if (okMsg) toast(okMsg); if (after) after(res); render(); return true;
}

// ───────── utilidades de UI ─────────
function toast(msg, err) { const t = document.createElement('div'); t.className = 'toast' + (err ? ' e' : ''); t.textContent = msg; $('#toasts').appendChild(t); setTimeout(() => t.remove(), err ? 7000 : 3500); }
const MODALS = [];
function modal({ title, body, wide, foot, onMount }) {
  const ov = document.createElement('div'); ov.className = 'ov';
  ov.innerHTML = '<div class="dlg' + (wide ? ' wide' : '') + '" role="dialog" aria-modal="true" aria-label="' + h(title) + '"><header><h3>' + h(title) + '</h3><button class="btn ghost sm" data-close aria-label="Fechar">' + ic('x') + '</button></header><div class="bd">' + body + '</div>' + (foot ? '<footer>' + foot + '</footer>' : '') + '</div>';
  $('#modals').appendChild(ov); MODALS.push(ov);
  const close = () => { ov.remove(); const i = MODALS.indexOf(ov); if (i >= 0) MODALS.splice(i, 1); };
  ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('[data-close]')) close(); });
  ov._close = close; if (onMount) onMount(ov, close); focusables(ov);
  const f = ov.querySelector('input:not([type=hidden]),select,textarea,button.pri'); if (f) setTimeout(() => f.focus(), 30);
  return { el: ov, close };
}
function focusables(root = document) { $$('[data-act]:not(button):not(a):not([tabindex])', root).forEach(el => { el.tabIndex = 0; el.setAttribute('role', 'button'); }); }
function closeTop() { const m = MODALS[MODALS.length - 1]; if (m) m._close(); }
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeTop(); else if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-act][role=button]')) { e.preventDefault(); e.target.click(); } });
// diálogo de confirmação com motivo opcional/obrigatório
function ask({ title, html = '', ok = 'Confirmar', danger = false, reason = false, check = null, extra = '' }) {
  return new Promise(res => {
    const body = html + (reason ? '<label class="f"><span>Motivo' + (reason === 'req' ? ' (obrigatório)' : ' (opcional)') + '</span><textarea id="askR" maxlength="500"></textarea></label>' : '') +
      (check ? '<label class="row" style="gap:8px;font-weight:600"><input type="checkbox" id="askC" style="width:auto;min-height:0"> ' + h(check) + '</label>' : '') + '<div id="askE"></div>';
    let done = false;
    const m = modal({ title, body, foot: extra + '<button class="btn" data-close>Cancelar</button><button class="btn ' + (danger ? 'dan' : 'pri') + '" id="askOk">' + h(ok) + '</button>',
      onMount: (el, close) => {
        el.querySelector('#askOk').onclick = () => {
          const r = reason ? el.querySelector('#askR').value.trim() : '';
          if (reason === 'req' && !r) { el.querySelector('#askE').innerHTML = '<div class="err">Informe o motivo.</div>'; return; }
          if (check && !el.querySelector('#askC').checked) { el.querySelector('#askE').innerHTML = '<div class="err">Marque a confirmação para prosseguir.</div>'; return; }
          done = true; close(); res({ reason: r });
        };
        const obs = new MutationObserver(() => { if (!el.isConnected) { obs.disconnect(); if (!done) res(null); } }); obs.observe($('#modals'), { childList: true });
      } });
    return m;
  });
}
async function download(filename, data, label) {
  if (!DL) { toast('Download indisponível neste navegador.', true); return false; }
  try { await DL.save({ filename, data }); toast((label || 'Arquivo') + ' gerado: ' + filename); return true; }
  catch (e) { const c = e && e.code; toast(c === 'declined' ? 'Download cancelado.' : c === 'rate_limited' ? 'Aguarde um instante e tente novamente.' : 'Não foi possível salvar o arquivo (' + (c || 'erro') + ').', c !== 'declined'); return false; }
}
let ASSETS = null;
async function pdfAssets() {
  if (ASSETS) return ASSETS;
  const cv = document.createElement('canvas'), ctx = cv.getContext('2d');
  const measure = (s, size, bold) => { ctx.font = (bold ? 'bold ' : '') + size + 'px Helvetica, Arial, "Liberation Sans", sans-serif'; return ctx.measureText(s).width; };
  let logoPng = null, logoJpeg = null;
  try {
    logoPng = new Uint8Array(await (await fetch('logo.png')).arrayBuffer());
    const url = URL.createObjectURL(new Blob([logoPng], { type: 'image/png' }));
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; const g = c.getContext('2d');
    g.fillStyle = '#1C3566'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0); logoJpeg = window.PDFW.dataUrlBytes(c.toDataURL('image/jpeg', 0.92)); URL.revokeObjectURL(url);
  } catch (e) { /* segue sem logotipo */ }
  ASSETS = { measure, logoPng, logoJpeg }; return ASSETS;
}
async function pdfOut(make, base) {
  const A = await pdfAssets(); let bytes;
  try { bytes = make(Object.assign({ today: TODAY }, A)); } catch (e) { toast('Falha ao gerar o PDF: ' + e.message, true); return; }
  return download(base + '.pdf', bytes, 'PDF');
}
function exportChoice(title, desc, excel, pdf) {
  modal({ title, body: (desc ? '<p class="sub">' + desc + '</p>' : '') + '<div class="grid g2" style="gap:10px"><button class="btn pri" id="xcX" style="min-height:64px">' + ic('dl') + 'Planilha Excel (.xlsx)</button><button class="btn pri" id="xcP" style="min-height:64px">' + ic('dl') + 'PDF</button></div>',
    onMount: (el, close) => { el.querySelector('#xcX').onclick = () => { close(); excel(); }; el.querySelector('#xcP').onclick = () => { close(); pdf(); }; } });
}
async function xl(sheets, base) {
  const A = await pdfAssets();
  const bytes = X.build(Array.isArray(sheets) ? sheets : [sheets], { format: 'xlsx', title: CFG.competition, logo: A.logoPng });
  const v = X.verify(bytes); if (!v.ok) { toast('Falha na validação do arquivo: ' + v.errors.join(' '), true); return; }
  return download(base + '.xlsx', bytes, 'Planilha Excel');
}
const initials = n => String(n || '?').split(/\s+/).filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase();
const av = (id, sz = 30) => { const ph = S.photos && S.photos[id], p = L.playerById(S, id); return ph && L.validPhoto(ph) ? '<img class="av" src="' + ph + '" alt="" style="width:' + sz + 'px;height:' + sz + 'px">' : '<span class="av ini" style="width:' + sz + 'px;height:' + sz + 'px;font-size:' + Math.round(sz * .38) + 'px" aria-hidden="true">' + h(initials(p ? p.display : '')) + '</span>'; };
async function toThumb(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('img')); i.src = url; });
    const w = img.naturalWidth, hh = img.naturalHeight, s = Math.min(w, hh), c = document.createElement('canvas'); c.width = c.height = 192;
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 192, 192); g.drawImage(img, (w - s) / 2, (hh - s) * 0.25, s, s, 0, 0, 192, 192);
    let q = 0.85, d = c.toDataURL('image/jpeg', q); while (d.length > 70000 && q > 0.4) { q -= 0.15; d = c.toDataURL('image/jpeg', q); }
    return d;
  } finally { URL.revokeObjectURL(url); }
}
const pn = (id) => { const p = id && L.playerById(S, id); return p ? p.display : ''; };
const plink = (id, cls) => { const p = id && L.playerById(S, id); if (!p) return ''; return '<button class="plink" data-act="player" data-id="' + h(id) + '">' + h(p.display) + '</button>' + (p.status === 'inativo' ? ' <span class="tag">inativo</span>' : ''); };
const sideHTML = (m, w, link = true) => { const id = w === 'h' ? m.hId : m.aId, pos = w === 'h' ? m.hp : m.ap; if (!id && L.posMap(S, m.cls)) return '<span class="vac" title="Posição ' + L.pad(pos) + ' ainda não ocupada">' + L.byeLabel(S, m.cls, pos) + '</span>'; return id ? (link ? plink(id) : h(pn(id))) : '<span class="pos">Posição ' + L.pad(pos) + '</span>'; };
const stTag = k => '<span class="st ' + k + '">' + h(L.MATCH_STATUS_LABEL[k]) + '</span>';
const evalR = r => L.evaluate(r.type === 'wo' ? { type: 'wo', woWinner: r.woWinner } : { type: 'played', s1: r.s1, s2: r.s2, tb: r.tb }, S.settings);
const monthOpts = (sel, all) => (all ? '<option value="all"' + (sel === 'all' ? ' selected' : '') + '>' + all + '</option>' : '') + MONTHS.map(m => '<option value="' + m.i + '"' + (String(sel) === String(m.i) ? ' selected' : '') + '>' + m.name + '</option>').join('');
const playerOpts = (cls, sel, label = 'Todos os jogadores') => '<option value="">' + label + '</option>' + L.classPlayers(S, cls).slice().sort((a, b) => a.display.localeCompare(b.display)).map(p => '<option value="' + h(p.id) + '"' + (sel === p.id ? ' selected' : '') + '>' + h(p.display) + '</option>').join('');
const fileMonth = p => p.mode === 'season' ? 'Acumulado_ate_' + MONTHS[L.refMonth(TODAY)].file : p.mode === 'month' ? MONTHS[p.m].file : 'Acumulado_ate_' + MONTHS[p.m].file;

// ───────── gráficos (SVG em tamanho real, com camada de hover) ─────────
const CHARTS = {}; let chartSeq = 0;
const ro = new ResizeObserver(es => es.forEach(e => drawChart(e.target)));
function chart(spec) { const id = 'ch' + (++chartSeq); CHARTS[id] = spec; return '<div class="fig" data-chart="' + id + '" style="height:' + (spec.h || 230) + 'px" role="img" aria-label="' + h(spec.title || '') + '"><svg></svg></div>'; }
function mountCharts() { $$('[data-chart]').forEach(el => { if (!el._obs) { el._obs = true; ro.observe(el); } drawChart(el); }); }
// cor própria e estável por jogador (posição sorteada → matiz espalhado pelo ângulo áureo)
const playerColor = pos => { const hue = Math.round((pos * 137.508) % 360), l = [55, 40, 48][pos % 3]; return 'light-dark(hsl(' + hue + ' 68% ' + l + '%), hsl(' + hue + ' 72% ' + (l + 18) + '%))'; };
function drawBump(el, s, spec) {
  const W = el.clientWidth, H = el.clientHeight, n = Math.max(spec.n, 2), k = spec.labels.length, narrow = W < 560;
  const pl = 30, pr = narrow ? 128 : 190, pt = 12, pb = 26, iw = Math.max(40, W - pl - pr), ih = H - pt - pb;
  const x = i => (k === 1 ? pl + iw / 2 : pl + iw * i / (k - 1)), y = p => pt + (p - 1) * ih / (n - 1), step = ih / (n - 1);
  let g = '';
  (spec.bands || []).forEach(b => { g += '<rect x="' + (pl - 6) + '" y="' + (y(b.from) - step / 2) + '" width="' + (iw + 12) + '" height="' + (step * (b.to - b.from + 1)) + '" fill="' + b.color + '" opacity=".09" rx="6"/>'; });
  for (let p = 1; p <= n; p++) { g += '<line x1="' + pl + '" x2="' + (pl + iw) + '" y1="' + y(p) + '" y2="' + y(p) + '" stroke="var(--line)" stroke-width="1"/>';
    if (step >= 13 || p % 2 === 1) g += '<text x="' + (pl - 9) + '" y="' + (y(p) + 4) + '" text-anchor="end" font-style="italic">' + p + '</text>'; }
  spec.labels.forEach((lb, i) => { g += '<line x1="' + x(i) + '" x2="' + x(i) + '" y1="' + pt + '" y2="' + (pt + ih) + '" stroke="var(--line)" stroke-width="1" opacity=".7"/><text x="' + x(i) + '" y="' + (H - 7) + '" text-anchor="middle">' + h(lb) + '</text>'; });
  // rótulos finais sem sobreposição
  const lab = spec.series.map((sr, i) => ({ i, y: y(sr.values[sr.values.length - 1] || n) })).sort((a, b) => a.y - b.y), gap = Math.max(14, Math.min(22, step));
  lab.forEach((l, j) => { if (j && l.y < lab[j - 1].y + gap) l.y = lab[j - 1].y + gap; });
  const over = lab.length ? lab[lab.length - 1].y - (pt + ih) : 0; if (over > 0) lab.forEach(l => { l.y -= over; });
  lab.forEach((l, j) => { if (j && l.y < lab[j - 1].y + gap) l.y = lab[j - 1].y + gap; });
  const ly = {}; lab.forEach(l => { ly[l.i] = l.y; });
  spec.series.forEach((sr, i) => {
    const pts = sr.values.map((v, j) => (v == null ? null : [x(j), y(v)])).filter(Boolean), d = pts.map(p => p.join(',')).join(' '), last = pts[pts.length - 1], tx = pl + iw + 14, r = narrow ? 7 : 8;
    let o = '<g class="bl' + (sr.neutral ? ' nt' : '') + '" data-id="' + h(sr.id) + '" style="--c:' + sr.color + '"><title>' + h(sr.name) + ' — ' + sr.values.map((v, j) => spec.labels[j] + ': ' + (v ? v + 'º' : '—')).join(' · ') + '</title>' +
      '<polyline class="hit" points="' + d + '" fill="none" stroke="transparent" stroke-width="14"/><polyline class="ln" points="' + d + '" fill="none" stroke="var(--c)" stroke-width="2.4" stroke-linejoin="round"/>';
    pts.forEach(p => { o += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (narrow ? 3.4 : 4.2) + '" fill="var(--card)" stroke="var(--c)" stroke-width="2.2"/>'; });
    if (last) o += '<line x1="' + (last[0] + 5) + '" y1="' + last[1] + '" x2="' + (tx - 3) + '" y2="' + ly[i] + '" stroke="var(--c)" stroke-width="1" opacity=".5"/>';
    const cx = tx + r, cy = ly[i];
    o += '<g class="lbl" data-act="player" data-id="' + h(sr.id) + '">' + (sr.photo ? '<clipPath id="bc' + i + '"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"/></clipPath><image href="' + sr.photo + '" x="' + (cx - r) + '" y="' + (cy - r) + '" width="' + 2 * r + '" height="' + 2 * r + '" clip-path="url(#bc' + i + ')" preserveAspectRatio="xMidYMid slice"/>'
      : '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="var(--schBg)"/><text x="' + cx + '" y="' + (cy + 3) + '" text-anchor="middle" class="ini">' + h(sr.ini) + '</text>');
    o += '<text x="' + (cx + r + 5) + '" y="' + (cy + 4) + '" class="bt"><tspan class="bp">' + (sr.values[sr.values.length - 1] || '—') + '</tspan> ' + h(narrow && sr.name.length > 12 ? sr.name.slice(0, 11) + '…' : sr.name) + '</text></g></g>';
    g += o;
  });
  s.innerHTML = g;
  // destaque: passar o mouse (temporário) ou clicar/tocar (fixo até novo clique)
  const groups = $$('.bl', s), ov = document.createElementNS('http://www.w3.org/2000/svg', 'g'); ov.setAttribute('class', 'ovl'); ov.style.pointerEvents = 'none'; s.appendChild(ov);
  let hov = null; if (el._sel && !groups.some(g => g.dataset.id === el._sel)) el._sel = null;
  const paint = () => { const id = hov || el._sel; el.classList.toggle('hl', !!id); ov.innerHTML = ''; groups.forEach(g => g.classList.toggle('on', g.dataset.id === id));
    const g = id && groups.find(x => x.dataset.id === id); if (g) { const c = g.cloneNode(true); c.querySelectorAll('clipPath').forEach(x => x.remove()); c.classList.add('on'); ov.appendChild(c); } };
  groups.forEach(g => {
    g.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hov = g.dataset.id; paint(); } });
    g.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { hov = null; paint(); } });
    g.addEventListener('click', e => { if (e.target.closest('.lbl')) return; e.stopPropagation(); el._sel = el._sel === g.dataset.id ? null : g.dataset.id; paint(); });
  });
  s.addEventListener('click', e => { if (!e.target.closest('.bl')) { el._sel = null; paint(); } });
  paint();
}
function drawChart(el) {
  const spec = CHARTS[el.dataset.chart]; if (!spec) return; const s = el.querySelector('svg'); const W = el.clientWidth, H = el.clientHeight; if (!W) return;
  if (spec.type === 'bump') return drawBump(el, s, spec);
  const narrow = W < 520, pl = 38, pr = 10, pt = 10, pb = 26, iw = W - pl - pr, ih = H - pt - pb, n = spec.labels.length;
  const vals = spec.series.flatMap(x => x.values).filter(v => v != null);
  let max = spec.max || Math.max(1, ...vals), min = spec.min != null ? spec.min : Math.min(0, ...vals);
  if (!spec.max) { const raw = (max - min) / 4 || 1, p = 10 ** Math.floor(Math.log10(raw)), st = [1, 2, 2.5, 5, 10].map(x => x * p).find(x => x >= raw); max = Math.ceil(max / st) * st; if (spec.min == null || min < 0) min = Math.floor(min / st) * st; }
  const y = v => spec.invert ? pt + (v - min) / (max - min) * ih : pt + ih - (v - min) / (max - min) * ih, band = iw / n;
  let g = '';
  const ticks = 4; for (let i = 0; i <= ticks; i++) { const v = min + (max - min) * i / ticks, yy = y(v);
    g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + yy + '" y2="' + yy + '" stroke="var(--line)" stroke-width="1"/>' + (i % (narrow ? 2 : 1) === 0 ? '<text x="' + (pl - 6) + '" y="' + (yy + 4) + '" text-anchor="end">' + Math.round(v) + (spec.pct ? '%' : '') + '</text>' : ''); }
  const step = Math.ceil(n / (narrow ? 6 : 14));
  spec.labels.forEach((lb, i) => { if (i % step === 0) g += '<text x="' + (pl + band * i + band / 2) + '" y="' + (H - 7) + '" text-anchor="middle">' + h(lb) + '</text>'; });
  if (spec.type === 'line') {
    spec.series.forEach(sr => { const pts = sr.values.map((v, i) => (v == null ? null : [pl + band * i + band / 2, y(v)]));
      const segs = []; let cur = []; pts.forEach(p => { if (p) cur.push(p); else if (cur.length) { segs.push(cur); cur = []; } }); if (cur.length) segs.push(cur);
      segs.forEach(sg => { g += '<polyline fill="none" stroke="' + sr.color + '" stroke-width="2" stroke-linejoin="round" points="' + sg.map(p => p.join(',')).join(' ') + '"/>'; });
      pts.forEach(p => { if (p) g += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="' + sr.color + '" stroke="var(--card)" stroke-width="2"/>'; }); });
  } else {
    const k = spec.series.length, gap = 2, bw = Math.max(2, Math.min(28, (band * 0.72 - gap * (k - 1)) / k));
    spec.series.forEach((sr, j) => sr.values.forEach((v, i) => { if (!v) return; const x = pl + band * i + band / 2 - (bw * k + gap * (k - 1)) / 2 + j * (bw + gap), y0 = y(0), y1 = y(v), hh = Math.max(1, y0 - y1), r = Math.min(4, bw / 2, hh);
      g += '<path d="M' + x + ',' + y0 + 'V' + (y1 + r) + 'Q' + x + ',' + y1 + ' ' + (x + r) + ',' + y1 + 'H' + (x + bw - r) + 'Q' + (x + bw) + ',' + y1 + ' ' + (x + bw) + ',' + (y1 + r) + 'V' + y0 + 'Z" fill="' + sr.color + '"/>'; }));
  }
  g += '<line id="xh" x1="0" x2="0" y1="' + pt + '" y2="' + (pt + ih) + '" stroke="var(--mut)" stroke-dasharray="3 3" opacity="0"/>';
  s.innerHTML = g;
  el.onmousemove = e => { const rc = el.getBoundingClientRect(), i = Math.floor((e.clientX - rc.left - pl) / band); if (i < 0 || i >= n) { tip(); return; }
    const xh = s.querySelector('#xh'); xh.setAttribute('x1', pl + band * i + band / 2); xh.setAttribute('x2', pl + band * i + band / 2); xh.setAttribute('opacity', '.6');
    tip(e, '<b>' + h(spec.tipLabels ? spec.tipLabels[i] : spec.labels[i]) + '</b><br>' + spec.series.map(sr => '<span class="sw" style="background:' + sr.color + '"></span>' + h(sr.name) + ': ' + (sr.values[i] == null ? '—' : (spec.pct ? n1(sr.values[i]) + '%' : sr.values[i].toLocaleString('pt-BR')))).join('<br>')); };
  el.onmouseleave = () => { tip(); const xh = s.querySelector('#xh'); if (xh) xh.setAttribute('opacity', '0'); };
}
function tip(e, html) { const t = $('#tip'); if (!e) { t.style.display = 'none'; return; } t.innerHTML = html; t.style.display = 'block'; const x = Math.min(window.innerWidth - t.offsetWidth - 8, e.clientX + 14); t.style.left = x + 'px'; t.style.top = (e.clientY - t.offsetHeight - 10) + 'px'; }
const legend = series => series.length > 1 ? '<div class="legend">' + series.map(s => '<span><span class="sw" style="background:' + s.color + '"></span>' + h(s.name) + '</span>').join('') + '</div>' : '';
const hbars = items => { const max = Math.max(1, ...items.map(i => i.v)); return items.map(i => '<div class="hbar"><span>' + h(i.label) + '</span><span class="t"><i style="width:' + (i.v / max * 100) + '%;background:' + i.color + '"></i></span><span class="n num">' + i.v + (i.pct != null ? ' <small style="color:var(--mut)">' + n1(i.pct) + '%</small>' : '') + '</span></div>').join(''); };

// ───────── renderização principal ─────────
const TABS = [['dashboard', 'Dashboard', 'dash'], ['classificacao', 'Classificação', 'trophy'], ['calendario', 'Calendário', 'cal'], ['resultados', 'Resultados', 'res'], ['inscricoes', 'Inscrições', 'users']];
function navHTML() { return TABS.map(([k, l, i]) => '<a href="#' + k + '"' + (UI.tab === k ? ' aria-current="page"' : '') + '>' + ic(i) + '<span>' + l + '</span></a>').join(''); }
function render() {
  const ae = document.activeElement, fid = ae && ae.id, sel = ae && 'selectionStart' in ae ? [ae.selectionStart, ae.selectionEnd] : null;
  document.body.classList.toggle('noadm', RO);
  if (RO && UI.tab === 'administracao') { UI.tab = 'dashboard'; if (location.hash === '#administracao') history.replaceState(null, '', '#dashboard'); }
  $('#gear').hidden = RO;
  $('#side').innerHTML = navHTML() + (RO ? '' : '<a href="#administracao"' + (UI.tab === 'administracao' ? ' aria-current="page"' : '') + '>' + ic('gear') + '<span>Configurações</span></a>') + '<div class="foot">Temporada 01/03 a 30/11/2027<br>' + (MODE === 'db' ? 'Base no Supabase' : MODE === 'demo' ? 'Modo demonstração' : 'Sem persistência') + (RO ? '<br>Somente leitura' : '') + '</div>';
  $('#bottom').innerHTML = navHTML();
  $('#gear').innerHTML = ic('gear'); $('#gear').toggleAttribute('aria-current', UI.tab === 'administracao'); if (UI.tab === 'administracao') $('#gear').setAttribute('aria-current', 'page');
  $$('.seg [data-act=cls]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === UI.cls)));
  $('#stChip').textContent = 'Classe ' + UI.cls + ': ' + L.STATUS_LABEL[L.classStatus(S, UI.cls)];
  paintSave();
  let b = '';
  if (MODE === 'demo') b += '<div class="bar demo">' + ic('play') + ' MODO DEMONSTRAÇÃO — dados fictícios, data simulada ' + L.fmtDate(TODAY) + '. Nada é gravado na base oficial. <button class="btn sm" data-act="demoExit">Sair da demonstração</button></div>';
  if (MODE === 'memory') b += '<div class="bar warn">' + ic('alert') + ' <span>' + h(saveInfo.err || 'Armazenamento persistente indisponível nesta visualização.') + ' Os dados existem apenas nesta sessão — exporte o backup (Configurações → Backup) regularmente.</span></div>';
  if (MODE === 'loading') b += '<div class="bar info">' + ic('clock') + ' ' + h(saveInfo.err || 'Carregando a base salva… as alterações ficam disponíveis em instantes.') + '</div>';
  if (MODE === 'db' && saveInfo.state === 'err') b += '<div class="bar warn">' + ic('alert') + ' ' + h(saveInfo.err) + '</div>';
  if (MODE === 'db' && ROLE.role === 'player') b += '<div class="bar info">' + ic('users') + ' <span>Olá, <b>' + h(pn(ROLE.player_id) || ROLE.name || '') + '</b>! Você pode lançar os resultados dos seus jogos como <b>mandante</b> em Resultados → Meus jogos. Correções são feitas pelo administrador.</span></div>';
  else if (MODE === 'db' && ROLE.role === 'unlinked') b += '<div class="bar warn">' + ic('alert') + ' <span>Sua conta (' + h(ROLE.email || '') + ') não está vinculada a uma inscrição. Confira com o administrador se o e-mail e o CPF da inscrição são os mesmos usados na conta.</span></div>';
  else if (RO && MODE !== 'loading') b += '<div class="bar info">' + ic('lock') + ' Visualização somente leitura.</div>';
  $('#banner').innerHTML = b;
  const V = { dashboard: vDash, inscricoes: vIns, calendario: vCal, resultados: vRes, classificacao: vRank, administracao: vAdm }[UI.tab] || vDash;
  for (const k in CHARTS) delete CHARTS[k];
  try { $('#main').innerHTML = V(); } catch (e) { $('#main').innerHTML = '<div class="err">Erro ao montar a tela: ' + h(e.message) + '</div>'; console.error(e); }
  mountCharts(); focusables();
  if (fid) { const el = document.getElementById(fid); if (el) { el.focus(); if (sel && el.setSelectionRange) try { el.setSelectionRange(sel[0], sel[1]); } catch (e) { /* */ } } }
}

// ═════════ DASHBOARD ═════════
// faixa de notificações no topo do painel (jogador ou administrador conectado)
function pushCard() {
  if (MODE !== 'db' || !(ROLE.role === 'player' || ROLE.role === 'admin') || !window.LTC_PUSH) return '';
  const s = PUSHST;
  if (!s || s === 'unsupported' || s === 'unavailable') return '';
  if (s === 'on') return '<div class="pushbar on">' + ic('check') + '<span>Notificações ativadas neste aparelho.</span><button class="btn sm" data-act="pushOff">Desativar</button></div>';
  if (s === 'needs-home') return '<div class="pushbar">' + ic('alert') + '<span><b>Notificações no iPhone:</b> abra o Ranking pelo ícone da tela de início e ative aqui.</span></div>';
  if (s === 'denied') return '<div class="pushbar">' + ic('alert') + '<span>As notificações estão bloqueadas neste aparelho. Libere nas configurações do celular (Notificações → Ranking LTC).</span></div>';
  return '<div class="pushbar">' + ic('alert') + '<span><b>Receba avisos no celular:</b> resultados dos seus jogos, jogos do mês e classificação.</span><button class="btn sm pri" data-act="pushOn">Ativar notificações</button></div>';
}
function refreshPush() {
  if (!window.LTC_PUSH || MODE !== 'db' || !(ROLE.role === 'player' || ROLE.role === 'admin')) return;
  window.LTC_PUSH.status().then(st => { if (st !== PUSHST) { PUSHST = st; if (UI.tab === 'dashboard') render(); } }).catch(() => {});
}
function vDash() { return pushCard() + vDashCore(); }
function vDashCore() {
  const D = UI.dash, scope = D.scope === 'A' || D.scope === 'B' ? D.scope : UI.cls, classes = [scope], rm = L.refMonth(TODAY), mo = MONTHS[rm];
  const geral = D.period === 'season' || D.period === 'geral' || D.period == null, pm = geral ? rm : +D.period;
  const per = geral ? { mode: 'upto', m: rm } : { mode: 'month', m: pm }, perLab = geral ? 'Geral até ' + mo.name : 'Mês de ' + MONTHS[pm].name;
  const ins = classes.reduce((t, c) => t + L.classPlayers(S, c).length, 0), cap = 28 * classes.length;
  const kpi = (l, v, s) => '<div class="kpi"><span>' + l + '</span><b>' + v + '</b><small>' + s + '</small></div>';
  let o = '<div class="head"><div><h2>Painel da competição</h2><p class="sub">' + (classes.length > 1 ? 'Classes A e B' : 'Classe ' + scope) + ' · ' + perLab + ' · mês vigente: ' + mo.name + '/2027 · hoje ' + L.fmtDate(TODAY) + '</p></div>' +
    '<div class="seg" style="background:var(--card);border:1px solid var(--line)" role="group" aria-label="Escopo">' + [['A', 'Classe A'], ['B', 'Classe B']].map(([k, l]) => '<button data-act="dscope" data-v="' + k + '" aria-pressed="' + (scope === k) + '">' + l + '</button>').join('') + '</div>' +
    '<label class="f" style="width:240px"><span>Período</span><select id="dPer" data-f="dash.period"><option value="geral"' + (geral ? ' selected' : '') + '>Geral (até o mês vigente)</option><optgroup label="Mês específico">' + MONTHS.map(m => '<option value="' + m.i + '"' + (!geral && pm === m.i ? ' selected' : '') + '>' + m.name + (m.i === rm ? ' (vigente)' : '') + '</option>').join('') + '</optgroup></select></label></div>';
  o += '<div class="kpis" style="grid-template-columns:repeat(auto-fill,minmax(180px,1fr));max-width:520px">' + kpi('Jogadores inscritos', ins, 'de ' + cap + ' vagas' + (classes.length > 1 ? ' (28 por classe)' : '')) + kpi('Vagas disponíveis', cap - ins, 'limite de 28 por classe') + '</div>';
  const top5 = cls => { if (!L.isPublished(S, cls)) return '<p class="empty">Calendário da Classe ' + cls + ' ainda não publicado.</p>';
    const st = L.standings(S, cls, per); if (!st.list.length) return '<p class="empty">Sem resultados ' + (geral ? 'registrados' : 'em ' + MONTHS[pm].name) + '.</p>';
    return '<div class="list">' + st.rows.slice(0, 5).map(r => '<div class="li"><span class="medal' + (r.pos <= 3 ? ' m' + r.pos : '') + '">' + r.pos + '</span>' + av(r.id, 32) + '<span class="grow">' + plink(r.id) + (r.pending ? ' <span class="tag tie">empate</span>' : '') + '</span><span class="num" style="font-size:18px;font-weight:700">' + r.pts + '</span><span class="pos">' + r.v + 'V ' + r.d + 'D</span></div>').join('') + '</div>'; };
  const em = geral ? rm : pm, P = []; classes.forEach(c => { if (L.isPublished(S, c)) L.allMatches(S, c).filter(m => L.eligibleIn(S, c, m, em)).forEach(m => P.push(m)); });
  P.sort((a, b) => a.cls.localeCompare(b.cls) || a.n - b.n);
  const pend = P.length ? '<div class="list" style="max-height:420px;overflow:auto">' + P.map(m => '<div class="li mo r' + ((m.round - 1) % 3 + 1) + '" style="cursor:pointer;--mh:' + MHUE[m.month] + '" data-act="' + ((canEdit() && S.classes[m.cls].status !== 'encerrada') || canLaunch(m) ? 'result' : 'match') + '" data-cls="' + m.cls + '" data-n="' + m.n + '"><span class="code">' + m.code + '</span><span class="grow">' + h(pn(m.hId)) + ' × ' + h(pn(m.aId)) + '</span>' + (m.month !== em ? '<span class="tag wo" title="Jogo atrasado liberado">atrasado · ' + MONTHS[m.month].short + '</span>' : '') + '<span class="pos">R' + L.pad(m.round) + '</span></div>').join('') + '</div>'
    : '<p class="empty">' + (classes.some(c => L.isPublished(S, c)) ? 'Nenhuma partida elegível em ' + MONTHS[em].name + '.' : 'Calendário ainda não publicado.') + '</p>';
  const lastM = geral ? rm : pm, evo = [];
  if (L.isPublished(S, scope)) for (let mi = 0; mi <= lastM; mi++) { const st = L.standings(S, scope, { mode: 'upto', m: mi }); if (st.list.length) evo.push({ mi, pos: Object.fromEntries(st.rows.map(r => [r.id, r.pos])), rows: st.rows }); }
  let bump = '<p class="empty">' + (L.isPublished(S, scope) ? 'A evolução aparece a partir do primeiro resultado registrado.' : 'Calendário da Classe ' + scope + ' ainda não publicado.') + '</p>';
  if (evo.length) {
    const fin = evo[evo.length - 1].rows, nAll = fin.length, zone = (i) => L.zoneOf(scope, i, nAll, true), top10 = UI.dash.bump !== 'all';
    const series = fin.map((r, i) => { const z = zone(i), p = r.player || {}, ph = S.photos && S.photos[r.id];
      return { id: r.id, name: r.name, ini: initials(r.name), photo: ph && L.validPhoto(ph) ? ph : null, color: playerColor(L.positionOf(S, scope, r.id) || i + 1), values: evo.map(e => e.pos[r.id] || null) }; }).filter((sr, i) => !top10 || i < 5);
    const n = top10 ? Math.min(nAll, Math.max(...series.flatMap(sr => sr.values.filter(Boolean)))) : nAll;
    const bands = (scope === 'B' ? [{ from: 1, to: Math.min(L.ZONES.B.promote, n), color: 'var(--ok)' }] : [{ from: Math.max(1, nAll - L.ZONES.A.down + 1), to: nAll, color: 'var(--bad)' }]).filter(b => b.from <= n).map(b => Object.assign(b, { to: Math.min(b.to, n) }));
    bump = chart({ type: 'bump', labels: evo.map(e => MONTHS[e.mi].short), series, n, bands, h: Math.max(240, n * 24 + 40), title: 'Evolução da posição por mês' }) +
      '<div class="legend">' + (scope === 'B' ? '<span><span class="sw" style="background:var(--ok);opacity:.3"></span>faixa da zona de acesso (os 4 primeiros sobem para a A)</span>' : '<span><span class="sw" style="background:var(--bad);opacity:.3"></span>faixa da zona de rebaixamento (os 4 últimos caem para a B)</span>') +
      '<span>Cada jogador tem uma cor própria.</span><span>Posição na classificação acumulada ao fim de cada mês (o mês vigente, até hoje). Passe o mouse para destacar; clique ou toque na linha para fixar o destaque; clique no nome para abrir a ficha.</span></div>';
  }
  o += '<div class="card" style="margin-top:14px"><div class="row" style="justify-content:space-between;align-items:flex-start"><div><h3>Evolução da posição · Classe ' + scope + '</h3><p class="sub" style="margin:3px 0 8px">Março a ' + MONTHS[lastM].name + ' · 1º lugar no topo</p></div>' +
    '<div class="seg" style="background:var(--card2);border:1px solid var(--line)" role="group" aria-label="Jogadores no gráfico">' + [['top10', 'Top 5'], ['all', 'Todos']].map(([k, l]) => '<button data-act="dbump" data-v="' + k + '" aria-pressed="' + ((UI.dash.bump || 'top10') === k) + '">' + l + '</button>').join('') + '</div></div>' + bump + '</div>';
  o += '<div class="grid g3" style="margin-top:14px"><div class="card"><h3>Top 5 · Classe A</h3><p class="sub" style="margin:-6px 0 6px">' + perLab + '</p>' + top5('A') + '</div><div class="card"><h3>Top 5 · Classe B</h3><p class="sub" style="margin:-6px 0 6px">' + perLab + '</p>' + top5('B') + '</div>' +
    '<div class="card"><div class="row" style="justify-content:space-between;margin-bottom:10px"><h3>Partidas pendentes · ' + MONTHS[em].name + '</h3><span class="tag">' + P.length + '</span></div><p class="sub" style="margin:-4px 0 8px">Elegíveis em ' + MONTHS[em].name + ': partidas do mês e jogos atrasados já liberados. Partidas contra Bye não aparecem.</p>' + pend + '</div></div>';
  return o;
}

// ═════════ INSCRIÇÕES ═════════
function byeRange(cls) { const n = L.vacantPositions(S, cls).map(p => L.byeNumber(S, cls, p)).sort((a, b) => a - b);
  return n.length && n[n.length - 1] === n.length ? (n.length === 1 ? 'Bye 1' : 'Bye 1 a Bye ' + n.length) : n.map(x => 'Bye ' + x).join(', '); }
function classCard(cls) {
  const vac = L.posMap(S, cls) ? L.vacantPositions(S, cls).length : null;
  const st = L.classStatus(S, cls), n = L.classPlayers(S, cls).length, act = L.activeCount(S, cls), raw = S.classes[cls].status;
  const cd = L.canDraw(S, cls), cp = L.canPublish(S, cls), E = canEdit();
  let btns = '';
  if (E) {
    if (raw === 'abertas') btns += '<button class="btn" data-act="closeReg" data-cls="' + cls + '">' + ic('lock') + 'Encerrar inscrições</button>';
    if (raw === 'encerradas') btns += '<button class="btn" data-act="reopenReg" data-cls="' + cls + '">Reabrir inscrições</button>';
    if (raw === 'abertas' || raw === 'encerradas') btns += '<button class="btn pri" data-act="draw" data-cls="' + cls + '"' + (cd.ok ? '' : ' disabled title="' + h(cd.reasons.join(' ')) + '"') + '>' + ic('shuffle') + 'Realizar sorteio</button>';
    if (raw === 'sorteio') btns += '<button class="btn" data-act="redraw" data-cls="' + cls + '">' + ic('shuffle') + 'Refazer sorteio</button><button class="btn pri" data-act="publish" data-cls="' + cls + '"' + (cp.ok ? '' : ' disabled') + '>Publicar calendário</button>';
    if (raw === 'publicado' && !Object.keys(S.results[cls]).length) btns += '<button class="btn dan" data-act="unpublish" data-cls="' + cls + '">Cancelar publicação</button>';
  }
  const vnote = vac ? '<div class="note">' + ic('users') + ' ' + vac + ' posições vagas, exibidas como ' + byeRange(cls) + '. Cada jogador mantém 3 jogos por mês; o adversário ainda não ocupado aparece como Bye. Novos inscritos ocupam uma posição vaga por sorteio; os jogos de meses anteriores ao da inscrição ficam liberados como jogos atrasados.</div>' : '';
  const why = vnote + (['abertas', 'encerradas'].includes(raw) && !cd.ok && n > 0 ? '<div class="note">' + cd.reasons.map(h).join('<br>') + '</div>' : raw === 'sorteio' && !cp.ok ? '<div class="note">' + cp.reasons.map(h).join('<br>') + '</div>' : '');
  return '<div class="card"><div class="row" style="justify-content:space-between"><h3>Classe ' + cls + '</h3><span class="chip" style="background:var(--okBg);color:var(--accInk)">' + h(L.STATUS_LABEL[st]) + '</span></div>' +
    '<div class="row" style="justify-content:space-between;margin:8px 0 4px"><span><b class="num" style="font-size:26px">' + n + '/28</b> jogadores inscritos</span><span class="pos">' + act + ' ativos · ' + (28 - n) + ' vagas</span></div>' +
    '<div class="prog" role="progressbar" aria-valuenow="' + n + '" aria-valuemin="0" aria-valuemax="28" aria-label="Ocupação das vagas da Classe ' + cls + '"><i style="width:' + (n / 28 * 100) + '%"></i></div>' +
    '<div class="row" style="margin-top:12px">' + btns + '</div>' + why + '</div>';
}
const SHOWACC = () => ROLE.role === 'admin' && MODE === 'db' && !RO;
function accessTag(p) {
  if (p.access) return '<span class="st ativo" title="Conta criada' + (p.access.at ? ' em ' + h(fmtTs(p.access.at)) : '') + '">Conta criada</span>';
  if (!p.email || !p.cpf) return '<span class="tag wo" title="Sem e-mail ou CPF o jogador não consegue criar a conta">Falta e-mail/CPF</span>';
  return '<span class="st pendente" title="Inscrição pronta; o jogador ainda não criou a conta">Aguardando cadastro</span>';
}
function vIns() {
  const F = UI.ins, E = canEdit();
  let ps = S.players.filter(p => (F.cls === 'all' || p.cls === F.cls) && (F.st === 'all' || p.status === F.st) && (!F.q || L.norm(p.name + ' ' + p.display + ' ' + p.insc).includes(L.norm(F.q))));
  ps.sort((a, b) => a.cls.localeCompare(b.cls) || String(a.insc).localeCompare(String(b.insc), 'pt-BR', { numeric: true }));
  let o = '<div class="head"><div><h2>Inscrições</h2><p class="sub">Cadastro → encerramento → sorteio das posições → publicação do calendário oficial.</p></div>' +
    (E ? '<button class="btn pri" data-act="newPlayer">' + ic('plus') + 'Novo cadastro</button>' : '') + '<button class="btn" data-act="exp" data-k="players">' + ic('dl') + 'Exportar inscritos</button></div>';
  o += '<div class="grid g2">' + classCard('A') + classCard('B') + '</div>';
  o += '<div class="card" style="margin-top:14px"><h3>Jogadores inscritos</h3><div class="filters"><label class="f"><span>Pesquisar por nome</span><input id="insQ" data-f="ins.q" value="' + h(F.q) + '" placeholder="Nome ou nº de inscrição"></label>' +
    '<label class="f"><span>Classe</span><select data-f="ins.cls" id="insC"><option value="all">Todas</option><option value="A"' + (F.cls === 'A' ? ' selected' : '') + '>Classe A</option><option value="B"' + (F.cls === 'B' ? ' selected' : '') + '>Classe B</option></select></label>' +
    '<label class="f"><span>Status</span><select data-f="ins.st" id="insS"><option value="all">Todos</option><option value="ativo"' + (F.st === 'ativo' ? ' selected' : '') + '>Ativo</option><option value="inativo"' + (F.st === 'inativo' ? ' selected' : '') + '>Inativo</option></select></label></div>';
  o += ps.length ? '<div class="tw"><table><thead><tr><th>Nº inscrição</th><th>Jogador</th><th class="c">Classe</th><th class="hide-m">Inscrição</th><th class="n">Posição sorteada</th><th>Status</th>' + (SHOWACC() ? '<th>Acesso</th>' : '') + '<th>Ações</th></tr></thead><tbody>' +
    ps.map(p => { const pos = L.positionOf(S, p.cls, p.id), pre = ['abertas', 'encerradas'].includes(S.classes[p.cls].status);
      return '<tr><td class="code">' + h(p.insc) + '</td><td><div class="row" style="flex-wrap:nowrap;gap:0">' + av(p.id, 34) + '<div>' + plink(p.id) + '<div class="pos">' + h(p.name) + '</div></div></div></td><td class="c">' + p.cls + '</td><td class="hide-m">' + L.fmtMonthYear(p.date) + '</td><td class="n num">' + (pos ? L.pad(pos) : '—') + '</td><td><span class="st ' + p.status + '">' + (p.status === 'ativo' ? 'Ativo' : 'Inativo') + '</span></td>' + (SHOWACC() ? '<td>' + accessTag(p) + '</td>' : '') + '<td><div class="row" style="flex-wrap:nowrap">' +
        (E ? '<button class="btn sm" data-act="editPlayer" data-id="' + h(p.id) + '" title="Editar">' + ic('edit') + '</button>' + (pre ? '<button class="btn sm dan" data-act="delPlayer" data-id="' + h(p.id) + '" title="Excluir">' + ic('trash') + '</button>'
          : '<button class="btn sm" data-act="togglePlayer" data-id="' + h(p.id) + '">' + (p.status === 'ativo' ? 'Inativar' : 'Reativar') + '</button>') : '') + '</div></td></tr>'; }).join('') + '</tbody></table></div>'
    : '<p class="empty">' + (S.players.length ? 'Nenhum jogador encontrado com os filtros atuais.' : 'Nenhum jogador inscrito. Use “Novo cadastro” para começar.') + '</p>';
  o += '</div>';
  // sorteio da classe selecionada
  const cls = C(), d = L.currentDraw(S, cls), br = L.balanceReport(S.base);
  o += '<div class="card" style="margin-top:14px"><div class="head" style="margin-bottom:8px"><div><h3>Sorteio das posições · Classe ' + cls + '</h3><p class="sub">' + (d ? 'Sorteio ' + h(d.id) + ' · ' + fmtTs(d.ts) + ' · ' + h(d.algorithm) + ' com ' + h(d.randomness) + (S.draws.filter(x => x.cls === cls).length > 1 ? ' · ' + S.draws.filter(x => x.cls === cls).length + ' sorteios no histórico' : '') : 'Ainda não realizado. O calendário-base por posições já está gerado e validado; o sorteio apenas vincula cada jogador a uma posição.') + '</p></div>' +
    (d ? '<button class="btn" data-act="exp" data-k="draw">' + ic('dl') + 'Exportar sorteio</button>' : '') + '</div>';
  if (d) o += '<div class="tw"><table><thead><tr><th class="n">Posição</th><th>Jogador</th><th>Nº inscrição</th><th class="c">Classe</th><th class="n">Jogos mandante</th><th class="n">Jogos visitante</th></tr></thead><tbody>' +
    br.map((r, i) => { const p = L.playerById(S, d.map[r.pos - 1]); return '<tr class="' + (UI.ins.reveal ? 'reveal' : '') + '" style="animation-delay:' + (i * 45) + 'ms"><td class="n num"><b>' + L.pad(r.pos) + '</b></td><td>' + (p ? plink(p.id) : '<span class="vac">' + L.byeLabel(S, cls, r.pos) + '</span>') + '</td><td class="code">' + h(p ? p.insc : '') + '</td><td class="c">' + cls + '</td><td class="n">' + r.h + '</td><td class="n">' + r.a + '</td></tr>'; }).join('') + '</tbody></table></div>';
  UI.ins.reveal = false;
  return o + '</div>';
}
function regMonthOpts(sel) {
  const cur = (L.monthStartOf(sel) || '').slice(0, 7), opts = [];
  for (let y = 2026, m = 7; y < 2027 || m <= 11; m++) { if (m > 12) { m = 1; y++; } const k = y + '-' + L.pad(m); opts.push(k); }
  if (cur && !opts.includes(cur)) opts.unshift(cur);
  return opts.map(k => '<option value="' + k + '"' + (k === cur ? ' selected' : '') + '>' + L.fmtMonthYear(k) + (k >= '2027-03' ? ' — ' + (MONTHS.find(x => x.key === k) || {}).name + ' da temporada' : '') + '</option>').join('');
}
function playerForm(p) {
  const canAdd = c => S.classes[c].status === 'abertas' || (['sorteio', 'publicado'].includes(S.classes[c].status) && L.vacantPositions(S, c).length > 0);
  const isNew = !p, cls = p ? p.cls : (canAdd(C()) ? C() : canAdd('A') ? 'A' : 'B');
  const d = p || { insc: L.nextInscription(S, cls), name: '', display: '', cls, phone: '', email: '', cpf: '', date: TODAY.slice(0, 7) + '-01', obs: '' };
  const clsLocked = p && !['abertas', 'encerradas'].includes(S.classes[p.cls].status);
  const body = '<div class="row" style="gap:14px"><span id="pfAv">' + (p ? av(p.id, 76) : '<span class="av ini" style="width:76px;height:76px;font-size:26px">' + ic('users') + '</span>') + '</span><div><div class="row"><label class="btn sm" style="cursor:pointer">' + ic('up') + 'Escolher foto<input type="file" id="pfPh" accept="image/*" hidden></label><button class="btn sm ghost" id="pfPhDel" type="button"' + (p && S.photos && S.photos[p.id] ? '' : ' hidden') + '>Remover foto</button></div><p class="sub">Opcional. JPG ou PNG; recortada em quadrado e reduzida automaticamente.</p></div></div>' +
    '<div class="fg"><label class="f"><span>Código único</span><input value="' + h(p ? p.id : 'gerado automaticamente') + '" disabled></label><label class="f"><span>Número de inscrição *</span><input id="pfI" value="' + h(d.insc) + '"></label></div>' +
    '<label class="f"><span>Nome completo *</span><input id="pfN" value="' + h(d.name) + '" autocomplete="off"></label>' +
    '<label class="f"><span>Nome de exibição no ranking *</span><input id="pfD" value="' + h(d.display) + '" maxlength="40"></label>' +
    '<div class="fg"><label class="f"><span>Classe *</span><select id="pfC"' + (clsLocked ? ' disabled' : '') + '><option value="A"' + (d.cls === 'A' ? ' selected' : '') + '>Classe A</option><option value="B"' + (d.cls === 'B' ? ' selected' : '') + '>Classe B</option></select></label>' +
    '<label class="f"><span>Mês/ano de inscrição</span><select id="pfDt">' + regMonthOpts(d.date) + '</select></label></div>' + '<p class="sub" style="margin-top:-6px">Os jogos de meses anteriores ao mês de inscrição ficam liberados como jogos atrasados, a partir do mês de inscrição. Quem entrar já avançado no mês deve ser inscrito no mês seguinte.</p>' +
    '<div class="fg"><label class="f"><span>E-mail *</span><input id="pfE" type="email" autocomplete="off" value="' + h(d.email || '') + '"></label><label class="f"><span>CPF *</span><input id="pfCpf" inputmode="numeric" autocomplete="off" placeholder="000.000.000-00" value="' + h(d.cpf ? L.fmtCPF(d.cpf) : '') + '"></label></div>' +
    '<p class="sub" style="margin-top:-6px">' + ic('lock') + ' E-mail e CPF ficam visíveis só para o administrador. O jogador usa os mesmos dados para criar a conta e lançar os resultados dos seus jogos como mandante.</p>' +
    '<label class="f"><span>Telefone/WhatsApp (opcional)</span><input id="pfP" type="tel" inputmode="tel" value="' + h(d.phone || '') + '"></label>' +
    '<label class="f"><span>Observações</span><textarea id="pfO">' + h(d.obs) + '</textarea></label>' + (clsLocked ? '<div class="note">' + ic('lock') + ' A classe não pode ser alterada após o sorteio/publicação.</div>' : '') + (p ? '<label class="f"><span>Motivo da alteração (opcional)</span><input id="pfR"></label>' : '') + '<div id="pfErr"></div>';
  modal({ title: isNew ? 'Novo cadastro' : 'Editar jogador', body, foot: '<button class="btn" data-close>Cancelar</button><button class="btn pri" id="pfOk">' + (isNew ? 'Cadastrar' : 'Salvar alterações') + '</button>', onMount: (el, close) => {
    const nameIn = el.querySelector('#pfN'), disp = el.querySelector('#pfD'); let touched = !!(p && p.display), photo;
    el.querySelector('#pfPh').addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return;
      try { photo = await toThumb(f); el.querySelector('#pfAv').innerHTML = '<img class="av" src="' + photo + '" alt="" style="width:76px;height:76px">'; el.querySelector('#pfPhDel').hidden = false; }
      catch (err) { el.querySelector('#pfErr').innerHTML = '<div class="err">Não foi possível ler a imagem. Use JPG ou PNG.</div>'; } });
    el.querySelector('#pfPhDel').addEventListener('click', () => { photo = null; el.querySelector('#pfAv').innerHTML = '<span class="av ini" style="width:76px;height:76px;font-size:26px">' + ic('users') + '</span>'; el.querySelector('#pfPhDel').hidden = true; });
    disp.addEventListener('input', () => { touched = true; });
    const cpfIn = el.querySelector('#pfCpf'); cpfIn.addEventListener('input', () => { const x = L.cpfDigits(cpfIn.value).slice(0, 11); cpfIn.value = x.replace(/^(\d{3})(\d)/, '$1.$2').replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d)/, '.$1-$2'); });
    nameIn.addEventListener('input', () => { if (!touched) { const w = nameIn.value.trim().split(/\s+/); disp.value = w.length > 1 ? w[0] + ' ' + w[w.length - 1] : w[0] || ''; } });
    el.querySelector('#pfC').addEventListener('change', e => { if (isNew) el.querySelector('#pfI').value = L.nextInscription(S, e.target.value); });
    el.querySelector('#pfOk').onclick = () => {
      const v = { insc: el.querySelector('#pfI').value, name: nameIn.value, display: disp.value, cls: el.querySelector('#pfC').value, date: el.querySelector('#pfDt').value, phone: el.querySelector('#pfP').value, email: el.querySelector('#pfE').value.trim(), cpf: L.cpfDigits(el.querySelector('#pfCpf').value), obs: el.querySelector('#pfO').value };
      const miss = !v.email ? 'Informe o e-mail do jogador (usado para criar a conta).' : !v.cpf ? 'Informe o CPF do jogador (usado para criar a conta).' : !L.validCPF(v.cpf) ? 'CPF inválido (confira os dígitos).' : null;
      if (miss) { el.querySelector('#pfErr').innerHTML = '<div class="err">' + h(miss) + '</div>'; return; }
      const r = isNew ? L.addPlayer(S, v) : L.updatePlayer(S, p.id, v, (el.querySelector('#pfR') || {}).value);
      if (!r.ok) { el.querySelector('#pfErr').innerHTML = '<div class="err">' + h(r.error) + '</div>'; return; }
      if (photo !== undefined) { const pr = L.setPhoto(S, r.player.id, photo); if (!pr.ok) toast(pr.error, true); }
      close(); op(r, isNew ? (r.position ? 'Jogador cadastrado e sorteado para a posição ' + L.pad(r.position) + ' (antigo Bye).' : 'Jogador cadastrado.') : 'Cadastro atualizado.');
    };
  } });
}

// ═════════ CALENDÁRIO ═════════
function qMatch(m, q) {
  if (!q) return true; const s = L.norm(q).replace(/\s/g, ''), num = s.replace(/^[ab]-?/, '');
  if (/^\d+$/.test(num) && +num === m.n) return true;
  return L.norm(pn(m.hId) + ' ' + pn(m.aId)).includes(L.norm(q)) || L.norm(m.code).includes(s);
}
function statusOk(m, k) { const st = L.matchStatus(m, TODAY); return k === 'all' || (k === 'open' ? !m.result && !m.vacant : k === 'done' ? !!m.result : st === k); }
function calFiltered() {
  const f = UI.cal, cls = C();
  let ms = L.allMatches(S, cls).filter(m => (f.month === 'all' || m.month === +f.month) && (f.round === 'all' || m.round === +f.round) &&
    (!f.player || (f.cond === 'h' ? m.hId === f.player : f.cond === 'a' ? m.aId === f.player : (m.hId === f.player || m.aId === f.player))) &&
    statusOk(m, f.status) && (f.showVac || !(m.vacant && !m.hId && !m.aId)) && qMatch(m, f.q));
  const key = { n: m => m.n, status: m => (m.result ? 1 : 0), round: m => m.round, h: m => pn(m.hId), a: m => pn(m.aId) }[f.sort] || (m => m.n);
  ms.sort((a, b) => { const x = key(a), y = key(b); return (x < y ? -1 : x > y ? 1 : a.n - b.n) * f.dir; });
  return ms;
}
// cores por mês (matiz) e tom por rodada — tintas esmaecidas
const MHUE = L.MHUE;
const toneAttr = m => ' class="mo r' + ((m.round - 1) % 3 + 1) + '" style="--mh:' + MHUE[m.month] + '"';
const monthDot = mi => '<span class="mdot" style="--mh:' + MHUE[mi] + '"></span>';
function resultCell(m, forId) {
  if (m.vacant && !m.result) return '<span class="st neutro" title="Adversário ainda não ocupado: partida sem disputa por enquanto">Bye</span>';
  if (!m.result) { const w = L.playWindow(S, m.cls, m.n);
    return '<span class="st pendente">Pendente</span>' + (w.late ? ' <span class="tag wo" title="' + h(L.windowText(w)) + '">jogo atrasado · ' + (w.from > 8 ? 'sem mês' : 'a partir de ' + MONTHS[w.from].short) + '</span>'
      : L.matchStatus(m, TODAY) === 'atrasada' ? ' <span class="tag neg" title="Mês de referência encerrado sem resultado">mês encerrado</span>' : ''); }
  const r = m.result, ev = evalR(r), wH = ev.winner === 'H', pmo = L.playedMonthOf(r), late = pmo !== m.month && pmo >= 0 ? '<span class="tag" title="Jogo atrasado realizado em ' + MONTHS[pmo].name + '">realizado em ' + MONTHS[pmo].short + '</span>' : '';
  const sc = r.type === 'wo' ? '<span class="tag wo">W.O.</span>' : h(L.scoreText(r));
  if (forId) return '<span class="res"><span class="num sc">' + sc + '</span><b class="num">' + sgn(forId === m.hId ? ev.ptsH : ev.ptsA) + ' pts</b>' + late + '</span>';
  const wp = wH ? ev.ptsH : ev.ptsA, lp = wH ? ev.ptsA : ev.ptsH;
  return '<span class="res"><span class="num sc">' + sc + '</span><span class="vit">Vitória <b>' + h(pn(r.winnerId)) + '</b></span><span class="ptbox" title="Vencedor: ' + wp + ' pontos · perdedor: ' + lp + ' pontos">' + wp + ' pts</span>' + late + '</span>';
}
// nomes no calendário: vencedor em negrito, perdedor esmaecido
const sideWL = (m, w) => { const id = w === 'h' ? m.hId : m.aId; const c = !m.result || !id ? '' : m.result.winnerId === id ? 'wn' : 'ls'; return c ? '<span class="' + c + '">' + sideHTML(m, w) + '</span>' : sideHTML(m, w); };
function vCal() {
  const f = UI.cal, cls = C(), pub = L.isPublished(S, cls), drawn = !!L.posMap(S, cls);
  if (f.mode !== 'table' && f.mode !== 'matrix') f.mode = 'table';
  let o = '<div class="head"><div><h2>Calendário de confrontos · Classe ' + cls + '</h2><p class="sub">' + (pub ? 'Calendário oficial publicado. Toque em uma partida pendente para lançar o resultado.' : drawn ? 'Sorteio realizado; aguardando publicação do calendário oficial.' : 'Calendário-base por posições (antes do sorteio). Os nomes aparecem após o sorteio.') + '</p></div>' +
    '<button class="btn" data-act="expCal">' + ic('dl') + 'Exportar</button></div>';
  o += '<div class="tabs" role="tablist">' + [['table', 'Tabela'], ['matrix', 'Matriz de confrontos']].map(([k, l]) => '<button role="tab" aria-selected="' + (f.mode === k) + '" data-act="calMode" data-v="' + k + '">' + l + '</button>').join('') + '</div>';
  if (f.mode === 'matrix') return o + calMatrix(cls);
  o += '<div class="mleg" role="group" aria-label="Filtrar por mês"><button data-act="calMonth" data-v="all" aria-pressed="' + (f.month === 'all') + '">Todos</button>' + MONTHS.map(m => '<button data-act="calMonth" data-v="' + m.i + '" aria-pressed="' + (String(f.month) === String(m.i)) + '">' + monthDot(m.i) + m.short + '</button>').join('') + '</div>';
  o += '<div class="filters"><label class="f"><span>Busca rápida</span><input id="cQ" data-f="cal.q" value="' + h(f.q) + '" placeholder="Jogador ou nº do jogo"></label>' +
    '<label class="f"><span>Rodada</span><select id="cR" data-f="cal.round"><option value="all">Todas</option>' + Array.from({ length: 27 }, (_, i) => '<option value="' + (i + 1) + '"' + (String(f.round) === String(i + 1) ? ' selected' : '') + '>Rodada ' + L.pad(i + 1) + ' · ' + MONTHS[L.monthOfRound(i + 1)].short + '</option>').join('') + '</select></label>' +
    (drawn ? '<label class="f"><span>Jogador</span><select id="cP" data-f="cal.player">' + playerOpts(cls, f.player) + '</select></label><label class="f"><span>Condição</span><select id="cC" data-f="cal.cond"><option value="any">Mandante ou visitante</option><option value="h"' + (f.cond === 'h' ? ' selected' : '') + '>Como mandante</option><option value="a"' + (f.cond === 'a' ? ' selected' : '') + '>Como visitante</option></select></label>' : '') +
    (L.posMap(S, cls) && L.vacantPositions(S, cls).length > 1 ? '<label class="f"><span>Jogos Bye × Bye</span><button class="btn" data-act="calVac" aria-pressed="' + !!f.showVac + '" style="justify-content:flex-start">' + (f.showVac ? ic('eye') + 'Mostrando' : ic('x') + 'Ocultos') + '</button></label>' : '') +
    '<label class="f"><span>Situação</span><select id="cS" data-f="cal.status">' + [['all', 'Todas'], ['open', 'Pendentes'], ['vaga', 'Contra Bye'], ['atrasada', 'Pendentes de mês encerrado'], ['done', 'Concluídas'], ['realizada', 'Realizadas em quadra'], ['wo', 'W.O.']].map(([k, l]) => '<option value="' + k + '"' + (f.status === k ? ' selected' : '') + '>' + l + '</option>').join('') + '</select></label></div>';
  const ms = calFiltered(), th = (k, l, c) => '<th class="sort ' + (c || '') + '" data-act="calSort" data-v="' + k + '">' + l + (f.sort === k ? (f.dir > 0 ? ' ▲' : ' ▼') : '') + '</th>';
  const done = ms.filter(m => m.result).length, nv = ms.filter(m => m.vacant).length;
  o += '<p class="sub" style="margin-bottom:8px">' + ms.length + ' partidas · ' + done + ' concluídas · ' + (ms.length - done - nv) + ' pendentes' + (nv ? ' · ' + nv + ' contra Bye' : '') + (!f.showVac ? (() => { const hv = L.allMatches(S, cls).filter(m => m.vacant && !m.hId && !m.aId && (f.month === 'all' || m.month === +f.month)).length; return hv ? ' · ' + hv + ' Bye × Bye ocultos' : ''; })() : '') + '</p>';
  if (!ms.length) return o + '<p class="empty">Nenhuma partida com os filtros atuais.</p>';
  const grouped = f.sort === 'n' || f.sort === 'round', E = canEdit() && pub && S.classes[cls].status !== 'encerrada';
  let rows = '', last = -1;
  ms.forEach(m => {
    if (grouped && m.month !== last) { last = m.month; const mo = MONTHS[m.month], all = L.allMatches(S, cls).filter(x => x.month === m.month), dn = all.filter(x => x.result).length;
      rows += '<tr class="mhead" style="--mh:' + MHUE[m.month] + '"><td colspan="6"><b>' + mo.name + '</b> <span class="pos">· rodadas ' + mo.rounds.map(r => L.pad(r)).join(', ') + ' · jogos ' + L.pad(mo.first, 3) + '–' + L.pad(mo.last, 3) + ' · ' + dn + '/42 concluídas</span></td></tr>'; }
    const LN = !m.result && !m.vacant && (E || canLaunch(m)), act = LN ? ' data-act="result"' : ' data-act="match"';
    rows += '<tr' + toneAttr(m) + act + ' data-cls="' + cls + '" data-n="' + m.n + '" style="--mh:' + MHUE[m.month] + ';cursor:pointer"><td class="code">' + m.code + '</td><td class="n"><span class="rchip">R' + L.pad(m.round) + '</span></td><td>' + sideWL(m, 'h') + '</td><td>' + sideWL(m, 'a') + '</td><td>' + resultCell(m) + '</td><td class="c">' + (LN ? '<button class="btn sm pri" data-act="result" data-cls="' + cls + '" data-n="' + m.n + '">Lançar</button>' : ic('eye')) + '</td></tr>';
  });
  o += '<div class="tw"><table class="calt"><thead><tr>' + th('n', 'Nº do jogo') + th('round', 'Rodada', 'n') + th('h', 'Mandante') + th('a', 'Visitante') + th('status', 'Resultado') + '<th class="c"></th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  o += '<p class="sub" style="margin-top:8px">Cada mês tem uma cor; dentro do mês, a rodada vai do tom mais claro (1ª) ao mais forte (3ª).</p>';
  return o;
}
function calMatrix(cls) {
  const map = L.posMap(S, cls), idx = {}; L.allMatches(S, cls).forEach(m => { idx[m.hp + '-' + m.ap] = m; idx[m.ap + '-' + m.hp] = m; });
  const name = p => map ? (map[p - 1] ? pn(map[p - 1]) : L.byeLabel(S, cls, p)) : 'Posição ' + L.pad(p);
  let o = '<div class="legend" style="margin:0 0 10px"><span><span class="sw" style="background:var(--pendBg);outline:1px solid var(--line)"></span>· pendente</span><span><span class="sw" style="background:var(--ok)"></span>V vitória do jogador da linha</span><span><span class="sw" style="background:var(--bad)"></span>D derrota do jogador da linha</span><span><span class="sw" style="background:var(--wo)"></span>W+ / W− W.O. (vitória/derrota)</span><span><span class="sw" style="background:var(--diag)"></span>diagonal</span><span><span class="sw x-v" style="border:1px dashed var(--line)"></span>– Bye (posição ainda não ocupada)</span></div>';
  o += '<div class="tw" style="max-height:78vh"><table class="mx"><thead><tr><th class="rh">Jogador (linha)</th>' + Array.from({ length: 28 }, (_, i) => '<th title="' + h(name(i + 1)) + '">' + L.pad(i + 1) + '</th>').join('') + '</tr></thead><tbody>';
  for (let r = 1; r <= 28; r++) {
    o += '<tr><td class="rh"><span class="pos">' + L.pad(r) + '</span> ' + (map ? (map[r - 1] ? plink(map[r - 1]) : '<span class="vac">' + L.byeLabel(S, cls, r) + '</span>') : h(name(r))) + '</td>';
    for (let c = 1; c <= 28; c++) {
      if (r === c) { o += '<td><span class="x-d" style="display:block"></span></td>'; continue; }
      const m = idx[r + '-' + c], st = L.matchStatus(m, TODAY), me = map ? map[r - 1] : null; let cl = 'x-p', tx = '·'; if (m.vacant) { cl = 'x-v'; tx = '–'; }
      if (m.result) { const won = m.result.winnerId === me; if (m.result.type === 'wo') { cl = won ? 'x-ow' : 'x-ol'; tx = won ? 'W+' : 'W−'; } else { cl = won ? 'x-w' : 'x-l'; tx = won ? 'V' : 'D'; } }
      else if (st === 'atrasada') { tx = '!'; }
      o += '<td><button class="' + cl + '" data-act="match" data-cls="' + cls + '" data-n="' + m.n + '" title="' + h(m.code + ' · ' + name(r) + ' × ' + name(c) + (m.result ? ' · ' + L.scoreText(m.result) : ' · ' + L.MATCH_STATUS_LABEL[st])) + '">' + tx + '</button></td>';
    }
    o += '</tr>';
  }
  return o + '</tbody></table></div><p class="sub" style="margin-top:8px">Toque em uma célula para ver o número do jogo, o placar e os detalhes. “!” indica partida atrasada.</p>';
}
function matchModal(cls, n) {
  const m = L.match(S, cls, n), st = L.matchStatus(m, TODAY), r = m.result, E = canEdit() && L.isPublished(S, cls) && S.classes[cls].status !== 'encerrada';
  let body = '<div class="row" style="justify-content:space-between"><span class="pos">' + monthDot(m.month) + ' Classe ' + cls + ' · ' + MONTHS[m.month].name + ' · Rodada ' + L.pad(m.round) + '</span>' + (r ? (r.type === 'wo' ? '<span class="st wo">W.O.</span>' : '<span class="st realizada">Realizada</span>') : '<span class="st pendente">Pendente</span>') + '</div>';
  const ev = r ? evalR(r) : null;
  body += '<div class="vs"><div class="side2"><small>Mandante · posição ' + L.pad(m.hp) + '</small>' + sideHTML(m, 'h') + (ev ? '<div class="big">' + ev.ptsH + '</div><small>pontos</small>' : '') + '</div><b>×</b><div class="side2"><small>Visitante · posição ' + L.pad(m.ap) + '</small>' + sideHTML(m, 'a') + (ev ? '<div class="big">' + ev.ptsA + '</div><small>pontos</small>' : '') + '</div></div>';
  if (r) body += '<div class="prev"><div>Placar<b class="num">' + h(L.scoreText(r)) + '</b></div><div>Vencedor<b>' + h(pn(r.winnerId)) + '</b></div><div>Realização<b>' + (MONTHS[L.playedMonthOf(r)] || {}).name + (r.date ? ' · ' + L.fmtDate(r.date) : '') + '</b></div><div>Lançado em<b>' + fmtTs(r.createdAt) + '</b></div>' + (r.by && r.by.name ? '<div>Lançado por<b>' + h(r.by.name) + ' (mandante)</b></div>' : '') + '</div>' + (r.type === 'wo' ? '<div class="note">Resultado por W.O. — placar automático 6x0 6x0.</div>' : '') + (r.obs ? '<div class="note">' + h(r.obs) + '</div>' : '');
  if (m.vacant) body += '<div class="note">' + ic('users') + ' Partida contra Bye (posição ainda não ocupada). Não vale pontos nem entra na classificação. Quando um novo inscrito ocupar a posição, ela passa a valer (como jogo atrasado, se o mês já tiver passado).</div>';
  if (st === 'atrasada') body += '<div class="note">' + ic('alert') + ' Mês de referência encerrado sem resultado. A partida não é convertida em W.O. automaticamente: registre o resultado formalmente.</div>';
  const hist = S.audit.filter(a => a.entity === m.code).slice(-6).reverse();
  if (hist.length) body += '<details><summary>Histórico desta partida (' + hist.length + ')</summary><div class="list">' + hist.map(a => '<div class="li"><span class="pos">' + fmtTs(a.ts) + '</span><span class="grow">' + h(a.op) + (a.reason ? ' — ' + h(a.reason) : '') + '</span></div>').join('') + '</div></details>';
  let foot = '<button class="btn" data-close>Fechar</button>';
  if ((E || canLaunch(m)) && !r && !m.vacant) foot += '<button class="btn pri" data-act="result" data-cls="' + cls + '" data-n="' + n + '">Lançar resultado</button>';
  if (E && r) foot = '<button class="btn dan" data-act="delResult" data-cls="' + cls + '" data-n="' + n + '">Excluir resultado</button><button class="btn pri" data-act="result" data-cls="' + cls + '" data-n="' + n + '">Editar resultado</button>';
  modal({ title: 'Partida ' + m.code, body, foot });
}

// ═════════ LANÇAMENTO DE RESULTADO ═════════
function resultModal(cls, n) {
  const m = L.match(S, cls, n), r = m.result, editing = !!r, mo = MONTHS[m.month];
  const w = L.playWindow(S, cls, n), rm = L.refMonth(TODAY), started = TODAY >= CFG.seasonStart;
  const allowed = MONTHS.filter(x => x.i >= w.from && x.i <= w.to && x.start <= TODAY);
  const defM = r ? L.playedMonthOf(r) : (allowed.some(x => x.i === rm) ? rm : allowed.length ? allowed[allowed.length - 1].i : w.from);
  const hn = h(pn(m.hId)), an = h(pn(m.aId)), v = (a, i) => (r && r.type === 'played' && r[a] ? r[a][i] : '');
  const body = '<div class="prev"><div>Jogo<b class="code">' + m.code + '</b></div><div>Classe · mês<b>' + cls + ' · ' + mo.name + '</b></div><div>Rodada<b>' + L.pad(m.round) + '</b></div></div>' +
    '<div class="vs"><div class="side2"><small>Mandante</small><b>' + hn + '</b></div><b>×</b><div class="side2"><small>Visitante</small><b>' + an + '</b></div></div>' +
    '<div class="note' + (w.late ? '" style="border-color:var(--wo)' : '') + '">' + ic(w.late ? 'clock' : 'lock') + ' ' + h(L.windowText(w)) + '</div>' +
    '<div class="fg"><label class="f"><span>Mês de realização do jogo *</span><select id="rfM">' + (allowed.length ? '' : '<option value="">' + (started ? 'Nenhum mês permitido até hoje' : 'Temporada ainda não iniciada') + '</option>') + MONTHS.filter(x => x.i >= w.from && x.i <= w.to).map(x => '<option value="' + x.i + '"' + (x.i === defM ? ' selected' : '') + (x.start > TODAY ? ' disabled' : '') + '>' + x.name + '/2027' + (x.start > TODAY ? ' (futuro)' : '') + '</option>').join('') + '</select></label>' +
    '<label class="f"><span>Data (opcional)</span><input type="date" id="rfD" value="' + h(r ? r.date : '') + '"></label></div>' +
    '<div class="radios" role="radiogroup" aria-label="Tipo de resultado"><label><input type="radio" name="rfT" value="played"' + (!r || r.type === 'played' ? ' checked' : '') + '> Partida realizada</label><label><input type="radio" name="rfT" value="wo"' + (r && r.type === 'wo' ? ' checked' : '') + '> W.O.</label></div>' +
    '<div id="rfPlayed"><div class="score"><span></span><span class="hd" title="' + hn + '">' + hn + '</span><span class="hd" title="' + an + '">' + an + '</span>' +
      '<span><b>1º set</b></span><input id="s1h" inputmode="numeric" type="number" min="0" max="7" value="' + v('s1', 0) + '" aria-label="Games do mandante no 1º set"><input id="s1a" inputmode="numeric" type="number" min="0" max="7" value="' + v('s1', 1) + '" aria-label="Games do visitante no 1º set">' +
      '<span><b>2º set</b></span><input id="s2h" inputmode="numeric" type="number" min="0" max="7" value="' + v('s2', 0) + '" aria-label="Games do mandante no 2º set"><input id="s2a" inputmode="numeric" type="number" min="0" max="7" value="' + v('s2', 1) + '" aria-label="Games do visitante no 2º set">' +
      '<span class="tbrow"><b>Match tie-break</b><br><small class="pos">até 10, dif. 2</small></span><input class="tbrow" id="tbh" inputmode="numeric" type="number" min="0" value="' + (r && r.tb ? r.tb[0] : '') + '" aria-label="Pontos do mandante no match tie-break"><input class="tbrow" id="tba" inputmode="numeric" type="number" min="0" value="' + (r && r.tb ? r.tb[1] : '') + '" aria-label="Pontos do visitante no match tie-break"></div></div>' +
    '<div id="rfWo" class="radios" role="radiogroup" aria-label="Vencedor do W.O."><label><input type="radio" name="rfW" value="H"' + (r && r.woWinner === 'H' ? ' checked' : '') + '> Vencedor: ' + hn + '</label><label><input type="radio" name="rfW" value="A"' + (r && r.woWinner === 'A' ? ' checked' : '') + '> Vencedor: ' + an + '</label></div>' +
    '<label class="f"><span>Observações</span><textarea id="rfO">' + h(r ? r.obs : '') + '</textarea></label>' +
    (editing ? '<label class="f"><span>Motivo da correção (obrigatório)</span><textarea id="rfR"></textarea></label>' : '') +
    '<div id="rfPrev"></div>';
  modal({ title: (editing ? 'Editar resultado ' : 'Lançar resultado ') + m.code, wide: false, body, foot: '<button class="btn" data-close>Cancelar</button><button class="btn pri" id="rfOk">' + (editing ? 'Salvar correção' : 'Confirmar lançamento') + '</button>', onMount: (el, close) => {
    const num = id => { const x = el.querySelector('#' + id).value; return x === '' ? null : Number(x); };
    const read = () => { const type = el.querySelector('input[name=rfT]:checked').value, w = el.querySelector('input[name=rfW]:checked');
      const mv = el.querySelector('#rfM').value; return { type, month: mv === '' ? null : +mv, date: el.querySelector('#rfD').value, s1: [num('s1h'), num('s1a')], s2: [num('s2h'), num('s2a')], tb: [num('tbh'), num('tba')], woWinner: w ? w.value : null, obs: el.querySelector('#rfO').value, editing }; };
    const upd = () => {
      const i = read(), wo = i.type === 'wo', dIn = el.querySelector('#rfD'); if (i.month != null) { dIn.min = MONTHS[i.month].start; dIn.max = [MONTHS[i.month].end, TODAY].sort()[0]; }
      el.querySelector('#rfPlayed').style.display = wo ? 'none' : ''; el.querySelector('#rfWo').style.display = wo ? '' : 'none';
      const setsDone = L.validSet(i.s1[0], i.s1[1]) && L.validSet(i.s2[0], i.s2[1]), tied = setsDone && (i.s1[0] > i.s1[1]) !== (i.s2[0] > i.s2[1]);
      $$('.tbrow', el).forEach(x => { x.style.display = tied ? '' : 'none'; });
      if (!tied) i.tb = null;
      const vr = L.validateResult(S, cls, n, i, TODAY), P = el.querySelector('#rfPrev'), ev = vr.ev;
      if (!vr.ok) { P.innerHTML = '<div class="err">' + vr.errors.map(h).join('<br>') + '</div>'; el.querySelector('#rfOk').disabled = true; return; }
      const winH = ev.winner === 'H';
      P.innerHTML = '<div class="okb">' + ic('check') + ' Prévia — confira antes de confirmar</div><div class="prev"><div>Placar<b class="num">' + h(L.scoreText({ type: ev.type, s1: ev.s1, s2: ev.s2, tb: ev.tb })) + (wo ? ' (6x0 6x0)' : '') + '</b></div><div>Vencedor<b>' + (winH ? hn : an) + ' · ' + (winH ? ev.setsH + 'x' + ev.setsA : ev.setsA + 'x' + ev.setsH) + '</b></div>' +
        '<div>Pontos mandante<b class="num">' + ev.ptsH + '</b></div><div>Pontos visitante<b class="num">' + ev.ptsA + '</b></div><div>Saldo de sets (M/V)<b class="num">' + sgn(ev.setsH - ev.setsA) + ' / ' + sgn(ev.setsA - ev.setsH) + '</b></div><div>Saldo de games (M/V)<b class="num">' + sgn(ev.gamesH - ev.gamesA) + ' / ' + sgn(ev.gamesA - ev.gamesH) + '</b></div>' +
        '<div>Concluídas em ' + mo.short + ' (mandante)<b class="num">' + vr.monthAfter.H + '/' + vr.monthAfter.HP + '</b></div><div>Concluídas em ' + mo.short + ' (visitante)<b class="num">' + vr.monthAfter.A + '/' + vr.monthAfter.AP + '</b></div></div>';
      el.querySelector('#rfOk').disabled = false;
    };
    el.addEventListener('input', upd); el.addEventListener('change', upd); upd();
    el.querySelector('#rfOk').onclick = async () => {
      const i = read(); if (!(L.validSet(i.s1[0], i.s1[1]) && L.validSet(i.s2[0], i.s2[1]) && (i.s1[0] > i.s1[1]) !== (i.s2[0] > i.s2[1]))) i.tb = null;
      const reason = editing ? el.querySelector('#rfR').value.trim() : '';
      if (editing && !reason) { el.querySelector('#rfPrev').insertAdjacentHTML('afterbegin', '<div class="err">Informe o motivo da correção.</div>'); return; }
      if (i.type === 'wo') { const w = i.woWinner === 'H' ? pn(m.hId) : pn(m.aId), l = i.woWinner === 'H' ? pn(m.aId) : pn(m.hId);
        const okk = await ask({ title: 'Confirmar W.O. em ' + m.code, html: '<p>Vitória por W.O. de <b>' + h(w) + '</b> (150 pontos). <b>' + h(l) + '</b> recebe <b>−25 pontos</b>. Placar automático 6x0 6x0. A partida conta no limite mensal de ambos.</p>', ok: 'Registrar W.O.', danger: true }); if (!okk) return; }
      if (!canEdit() && canLaunch(m)) {
        const T = L.clone(S), pr = L.saveResult(T, cls, n, i, TODAY, ''); if (!pr.ok) { el.querySelector('#rfPrev').innerHTML = '<div class="err">' + h(pr.error) + '</div>'; return; }
        const btn = el.querySelector('#rfOk'); btn.disabled = true; btn.textContent = 'Enviando…';
        try { await window.LTC_API.submitResult(cls, n, pr.result); }
        catch (e) { btn.disabled = false; btn.textContent = 'Confirmar lançamento'; el.querySelector('#rfPrev').innerHTML = '<div class="err">' + h(e.userMessage || e.message || 'Não foi possível registrar o resultado.') + '</div>'; return; }
        $$('#modals .ov').forEach(o => o._close()); await syncNow(true); toast('Resultado registrado: ' + m.code + '. Obrigado!');
        if (window.LTC_PUSH) window.LTC_PUSH.notify({ type: 'result', cls, n }); return;
      }
      const res = L.saveResult(S, cls, n, i, TODAY, reason); if (!res.ok) { el.querySelector('#rfPrev').innerHTML = '<div class="err">' + h(res.error) + '</div>'; return; }
      $$('#modals .ov').forEach(o => o._close()); op(res, editing ? 'Resultado corrigido e classificação recalculada.' : 'Resultado registrado: ' + m.code + '.');
      if (MODE === 'db' && window.LTC_PUSH) saveChain.then(() => { if (saveInfo.state !== 'err') window.LTC_PUSH.notify({ type: 'result', cls, n }); });
    };
  } });
}

// ═════════ RESULTADOS ═════════
function myGames(cls) {
  const me = ROLE.player_id, p = L.playerById(S, me);
  if (!p) return '<p class="empty">Sua inscrição não foi encontrada no ranking. Fale com o administrador.</p>';
  if (p.cls !== cls) return '<p class="empty">Seus jogos estão na Classe ' + p.cls + '. <button class="btn sm" data-act="cls" data-v="' + p.cls + '">Ver Classe ' + p.cls + '</button></p>';
  const cur = L.refMonth(TODAY), mine = L.allMatches(S, cls).filter(m => m.hId === me && !m.vacant);
  const open = mine.filter(m => !m.result && (() => { const w = L.playWindow(S, cls, m.n); return w.from <= cur && w.from <= 8 && MONTHS[w.from].start <= TODAY; })());
  const later = mine.filter(m => !m.result).length - open.length, done = mine.filter(m => m.result).length;
  let o = '<div class="note" style="margin-bottom:12px">' + ic('users') + ' Você lança os resultados dos seus jogos como <b>mandante</b> (inclusive W.O.). Cada jogo é lançado uma vez; se algo sair errado, avise o administrador, que faz a correção.</div>';
  o += '<p class="sub" style="margin-bottom:8px">' + open.length + ' jogo(s) para lançar agora · ' + done + ' já lançado(s)' + (later ? ' · ' + later + ' de meses seguintes' : '') + '.</p>';
  o += open.length ? '<div class="list card" style="padding:4px 14px">' + open.map(m => '<div class="li mo r' + ((m.round - 1) % 3 + 1) + '" style="cursor:pointer;--mh:' + MHUE[m.month] + '" data-act="result" data-cls="' + cls + '" data-n="' + m.n + '"><span class="code">' + m.code + '</span><span class="grow"><b>' + h(pn(m.hId)) + '</b> × <b>' + h(pn(m.aId)) + '</b><div class="pos">' + MONTHS[m.month].short + ' · R' + L.pad(m.round) + '</div></span><button class="btn sm pri" data-act="result" data-cls="' + cls + '" data-n="' + m.n + '">Lançar</button></div>').join('') + '</div>'
    : '<p class="empty">' + (TODAY < CFG.seasonStart ? 'A temporada começa em 01/03/2027. Seus jogos aparecem aqui a partir do mês de cada um.' : 'Nenhum jogo seu como mandante aguardando resultado neste momento.') + '</p>';
  return o;
}
function vRes() {
  const cls = C(), T = UI.res.tab, pub = L.isPublished(S, cls);
  let o = '<div class="head"><div><h2>Resultados · Classe ' + cls + '</h2><p class="sub">' + (pub ? 'Todo resultado é vinculado a uma partida do calendário oficial.' : 'Lançamentos liberados após a publicação do calendário oficial.') + '</p></div></div>';
  o += '<div class="tabs" role="tablist">' + [['lancar', isPlayer() ? 'Meus jogos' : 'Lançar resultado'], ['hist', 'Histórico'], ['mensal', 'Controle mensal']].map(([k, l]) => '<button role="tab" aria-selected="' + (T === k) + '" data-act="resTab" data-v="' + k + '">' + l + '</button>').join('') + '</div>';
  if (T === 'lancar') {
    if (!pub) return o + '<p class="empty">' + ic('lock') + ' Lançamento bloqueado: o calendário oficial da Classe ' + cls + ' ainda não foi publicado.</p>';
    if (S.classes[cls].status === 'encerrada') return o + '<p class="empty">' + ic('lock') + ' Temporada encerrada para a Classe ' + cls + '. Novos lançamentos estão bloqueados.</p>';
    if (!canEdit()) return o + (isPlayer() ? myGames(cls) : '<p class="empty">Somente leitura.</p>');
    const mi = UI.res.month == null ? L.refMonth(TODAY) : UI.res.month, lateMode = mi === 'late', cur = L.refMonth(TODAY);
    const ms = L.allMatches(S, cls).filter(m => !m.result && !m.vacant && (UI.res.q ? qMatch(m, UI.res.q) : lateMode ? (() => { const w = L.playWindow(S, cls, m.n); return w.late && w.from <= cur && w.from <= 8; })() : m.month === mi)).sort((a, b) => a.n - b.n);
    o += (TODAY < CFG.seasonStart ? '<div class="note" style="margin-bottom:12px">' + ic('clock') + ' A temporada começa em 01/03/2027. Partidas de meses futuros não podem ser registradas como concluídas — o lançamento fica disponível a partir do mês de realização. Para conhecer o fluxo agora, use o modo demonstração em Configurações.</div>' : '') +
      '<div class="filters"><label class="f"><span>Nº do jogo ou jogador</span><input id="rQ" data-f="res.q" value="' + h(UI.res.q) + '" placeholder="Ex.: 015 ou Maria"></label><label class="f"><span>Partidas</span><select id="rM" data-f="res.month">' + monthOpts(lateMode ? '' : mi).replace(/>(Março|Abril|Maio|Junho|Julho|Agosto|Setembro|Outubro|Novembro)</g, '>Do mês de $1<') + '<option value="late"' + (lateMode ? ' selected' : '') + '>Jogos atrasados liberados</option></select></label></div>' +
      '<p class="sub" style="margin-bottom:8px">' + ms.length + ' partidas sem resultado' + (UI.res.q ? ' encontradas' : lateMode ? ' — jogos atrasados de inscritos tardios, já liberados' : ' em ' + MONTHS[mi].name) + '. Toque para lançar.</p>' +
      (ms.length ? '<div class="list card" style="padding:4px 14px">' + ms.map(m => '<div class="li mo r' + ((m.round - 1) % 3 + 1) + '" style="cursor:pointer;--mh:' + MHUE[m.month] + '" data-act="result" data-cls="' + cls + '" data-n="' + m.n + '"><span class="code">' + m.code + '</span><span class="grow"><b>' + h(pn(m.hId)) + '</b> × <b>' + h(pn(m.aId)) + '</b><div class="pos">' + MONTHS[m.month].short + ' · R' + L.pad(m.round) + '</div></span>' + resultCell(m) + '</div>').join('') + '</div>' : '<p class="empty">Nenhuma partida pendente.</p>');
    return o;
  }
  if (T === 'hist') {
    const f = UI.res.h;
    const ms = L.allMatches(S, cls).filter(m => m.result && (f.month === 'all' || m.month === +f.month) && (f.round === 'all' || m.round === +f.round) && (!f.player || m.hId === f.player || m.aId === f.player) && qMatch(m, f.q) &&
      (f.type === 'all' || (f.type === 'wo' ? m.result.type === 'wo' : f.type === '21' ? !!m.result.tb : f.type === '20' ? m.result.type === 'played' && !m.result.tb : m.result.type === 'played')) &&
      (f.pm === undefined || f.pm === 'all' || L.playedMonthOf(m.result) === +f.pm)).sort((a, b) => L.playedMonthOf(b.result) - L.playedMonthOf(a.result) || (b.result.date || '').localeCompare(a.result.date || '') || b.n - a.n);
    o += '<div class="filters"><label class="f"><span>Nº do jogo</span><input id="hQ" data-f="res.h.q" value="' + h(f.q) + '"></label><label class="f"><span>Mês</span><select id="hM" data-f="res.h.month">' + monthOpts(f.month, 'Todos') + '</select></label>' +
      '<label class="f"><span>Rodada</span><select id="hR" data-f="res.h.round"><option value="all">Todas</option>' + Array.from({ length: 27 }, (_, i) => '<option value="' + (i + 1) + '"' + (String(f.round) === String(i + 1) ? ' selected' : '') + '>' + L.pad(i + 1) + '</option>').join('') + '</select></label>' +
      '<label class="f"><span>Jogador</span><select id="hP" data-f="res.h.player">' + playerOpts(cls, f.player) + '</select></label><label class="f"><span>Tipo</span><select id="hT" data-f="res.h.type">' + [['all', 'Todos'], ['played', 'Realizadas em quadra'], ['20', 'Vitórias 2x0 (quadra)'], ['21', 'Vitórias 2x1'], ['wo', 'W.O.']].map(([k, l]) => '<option value="' + k + '"' + (f.type === k ? ' selected' : '') + '>' + l + '</option>').join('') + '</select></label>' +
      '<label class="f"><span>Mês de realização</span><select id="hPM" data-f="res.h.pm">' + monthOpts(f.pm || 'all', 'Todos') + '</select></label></div>' +
      '<div class="row" style="justify-content:space-between;margin-bottom:8px"><span class="sub">' + ms.length + ' resultados</span><div class="row"><button class="btn sm" data-act="expRes" data-v="f">' + ic('dl') + 'Exportar filtrados</button><button class="btn sm" data-act="expRes" data-v="all">' + ic('dl') + 'Exportar todos</button></div></div>';
    const E = canEdit() && S.classes[cls].status !== 'encerrada';
    o += ms.length ? '<div class="tw"><table><thead><tr><th>Nº do jogo</th><th>Realização</th><th class="hide-m">Mês ref.</th><th class="n hide-m">Rod.</th><th class="c hide-m">Classe</th><th>Mandante</th><th>Visitante</th><th class="c">1º set</th><th class="c">2º set</th><th class="c">MTB</th><th class="c">Result.</th><th>Vencedor</th><th class="n">Pts M</th><th class="n">Pts V</th><th class="c">W.O.</th><th>Ações</th></tr></thead><tbody>' +
      ms.map(m => { const r = m.result, ev = evalR(r); return '<tr' + toneAttr(m) + ' style="--mh:' + MHUE[m.month] + '"><td><button class="plink code" data-act="match" data-cls="' + cls + '" data-n="' + m.n + '">' + m.code + '</button></td><td>' + ((MONTHS[L.playedMonthOf(r)] || {}).short || '') + (r.date ? ' <span class="pos">' + L.fmtDate(r.date).slice(0, 5) + '</span>' : '') + '</td><td class="hide-m">' + MONTHS[m.month].short + '</td><td class="n hide-m">' + L.pad(m.round) + '</td><td class="c hide-m">' + cls + '</td><td>' + plink(m.hId) + '</td><td>' + plink(m.aId) + '</td><td class="c num">' + r.s1.join('x') + '</td><td class="c num">' + r.s2.join('x') + '</td><td class="c num">' + (r.tb ? r.tb.join('x') : '—') + '</td><td class="c num">' + (ev.winner === 'H' ? ev.setsH + 'x' + ev.setsA : ev.setsA + 'x' + ev.setsH) + '</td><td>' + h(pn(r.winnerId)) + '</td><td class="n">' + ev.ptsH + '</td><td class="n">' + ev.ptsA + '</td><td class="c">' + (r.type === 'wo' ? '<span class="tag wo">W.O.</span>' : '') + '</td><td><div class="row" style="flex-wrap:nowrap">' + (E ? '<button class="btn sm" data-act="result" data-cls="' + cls + '" data-n="' + m.n + '" title="Editar">' + ic('edit') + '</button><button class="btn sm dan" data-act="delResult" data-cls="' + cls + '" data-n="' + m.n + '" title="Excluir">' + ic('trash') + '</button>' : '') + '</div></td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="empty">Nenhum resultado com os filtros atuais.</p>';
    return o;
  }
  // controle mensal
  const mc = L.monthlyControl(S, cls);
  o += '<div class="row" style="justify-content:space-between;margin-bottom:10px"><div class="legend" style="margin:0"><span><span class="sw c3"></span>completou os jogos do mês</span><span><span class="sw c2"></span>realizou algum jogo, tem pendentes</span><span><span class="sw cr"></span>não realizou nenhum jogo</span><span><span class="sw cn"></span>mês não iniciado</span><span>Concluídas ÷ jogos válidos do mês (incluindo W.O.; jogos contra Bye não contam). “—”: mês só com Bye.</span></div><button class="btn sm" data-act="exp" data-k="monthly">' + ic('dl') + 'Exportar controle mensal</button></div>';
  o += mc.length ? '<div class="tw"><table class="mc"><thead><tr><th>Jogador</th>' + MONTHS.map(m => '<th class="c">' + m.short + '</th>').join('') + '<th class="n">Total</th></tr></thead><tbody>' +
    mc.map(r => '<tr><td>' + (r.pos ? '<span class="pos">' + L.pad(r.pos) + '</span> ' : '') + plink(r.id) + '</td>' + r.months.map((v, i) => '<td class="cell"><button class="' + L.monthCellClass(v, r.planned[i], MONTHS[i].start <= TODAY) + '" data-act="mcell" data-id="' + h(r.id) + '" data-m="' + i + '" aria-label="' + h(r.name) + ' ' + MONTHS[i].name + ': ' + v + ' de ' + r.planned[i] + (r.planned[i] < 3 ? ' (' + (3 - r.planned[i]) + ' Bye)' : '') + '" title="' + (r.planned[i] < 3 ? (3 - r.planned[i]) + ' jogo(s) contra Bye não contam' : '') + '">' + (r.planned[i] ? v + '/' + r.planned[i] : '—') + '</button></td>').join('') + '<td class="n num"><b>' + r.total + '</b>/' + r.plannedTotal + '</td></tr>').join('') + '</tbody></table></div>' : '<p class="empty">Sem jogadores inscritos.</p>';
  return o;
}

// ═════════ CLASSIFICAÇÃO ═════════
function rankExport(c, per) {
  const base = 'LTC_2027_Classificacao_' + c + '_' + fileMonth(per);
  exportChoice('Exportar classificação · Classe ' + c, h(R.periodText(per, TODAY)) + '. O Excel traz todos os critérios; o PDF segue o visual do ranking, com logotipo e fotos.',
    () => xl(R.classification(S, c, per, TODAY), base), () => pdfOut(A => R.classificationPDF(S, c, per, A), base));
}
function periodObj() { const k = UI.rk; return k.mode === 'season' ? { mode: 'season' } : { mode: k.mode, m: +k.m }; }
function vRank() {
  const cls = C(), K = UI.rk, per = periodObj(), pub = L.isPublished(S, cls);
  let o = '<div class="head"><div><h2>Classificação · Classe ' + cls + '</h2><p class="sub">' + h(L.periodLabel(per)) + ' · recalculada a partir dos resultados registrados</p></div>' +
    '<label class="f" style="width:200px"><span>Visualização</span><select id="kM" data-f="rk.mode"><option value="season">Geral acumulada</option><option value="month"' + (K.mode === 'month' ? ' selected' : '') + '>Exclusiva do mês</option><option value="upto"' + (K.mode === 'upto' ? ' selected' : '') + '>Acumulada até o mês</option></select></label>' +
    (K.mode !== 'season' ? '<label class="f" style="width:160px"><span>Mês</span><select id="kMm" data-f="rk.m">' + monthOpts(K.m) + '</select></label>' : '') +
    '<button class="btn" data-act="rkFull">' + (K.full ? 'Visão resumida' : 'Visão completa') + '</button><button class="btn" data-act="exp" data-k="rank">' + ic('dl') + 'Exportar</button></div>';
  if (!L.classPlayers(S, cls).length) return o + '<p class="empty">Nenhum jogador inscrito na Classe ' + cls + '.</p>';
  const st = L.standings(S, cls, per), noRes = !st.list.length;
  // evolução
  let prev = null, rm = L.refMonth(TODAY);
  const pm = K.mode === 'upto' ? +K.m - 1 : K.mode === 'season' ? (TODAY > CFG.seasonEnd ? 7 : rm - 1) : -1;
  if (pm >= 0 && K.mode !== 'month') { const ps = L.standings(S, cls, { mode: 'upto', m: pm }); if (ps.list.length) { prev = {}; ps.rows.forEach(r => { prev[r.id] = r.pos; }); } }
  const evo = r => { if (!prev || prev[r.id] == null || !r.j) return '<span class="evo eq" title="Sem classificação anterior consolidada">—</span>'; const d = prev[r.id] - r.pos;
    return d > 0 ? '<span class="evo up" title="Subiu ' + d + ' (era ' + prev[r.id] + 'º)">▲' + d + '</span>' : d < 0 ? '<span class="evo dn" title="Caiu ' + (-d) + ' (era ' + prev[r.id] + 'º)">▼' + (-d) + '</span>' : '<span class="evo eq" title="Manteve a posição">=</span>'; };
  if (noRes) o += '<div class="note" style="margin-bottom:12px">' + (pub ? 'Nenhum resultado no período. Todos os jogadores permanecem empatados sem partidas — não há sorteio antes do início da competição.' : 'O calendário ainda não foi publicado. A classificação será formada a partir dos resultados.') + '</div>';
  const full = K.full, cols = full ? ['PTS', 'J', 'V', 'D', 'V 2x0', 'V 2x1', 'WO+', 'WO-', 'SG', 'SP', 'SS', 'GG', 'GP', 'SGA', 'APROV.'] : ['PTS', 'J', 'V', 'D', 'SS', 'SGA'];
  const val = (r, c) => ({ PTS: r.pts, J: r.j, V: r.v, D: r.d, 'V 2x0': r.v20, 'V 2x1': r.v21, 'WO+': r.woW, 'WO-': r.woL, SG: r.sg, SP: r.sp, SS: sgn(r.ss), GG: r.gg, GP: r.gp, SGA: sgn(r.sga), 'APROV.': n1(r.aprov) + '%' }[c]);
  o += '<div class="tw rank"><table><thead><tr><th class="sticky1 c">POS</th><th class="sticky2">JOGADOR</th>' + cols.map(c => '<th class="n' + (c === 'PTS' ? ' pts' : '') + '">' + c + '</th>').join('') + (K.mode !== 'month' ? '<th class="c">Evol.</th>' : '') + '<th class="hide-m">Critério</th></tr></thead><tbody>' +
    st.rows.map((r, ri) => { const open = UI.rk.open[r.id] && !full, z = L.zoneOf(cls, ri, st.rows.length, !noRes);
      const zc = z ? ' z' + z + (z === 'up' && ri === L.ZONES.B.promote - 1 ? ' zcut' : '') + (z === 'down' && ri === st.rows.length - L.ZONES.A.down ? ' zcutd' : '') : '';
      const ztag = z === 'up' && ri < L.ZONES.B.promote ? ' <span class="tag zu" title="Sobe para a Classe A ao final da temporada">▲ sobe</span>' : z === 'down' ? ' <span class="tag zd" title="Cai para a Classe B ao final da temporada">▼ cai</span>' : '';
      return '<tr class="' + zc.trim() + '"' + (!full ? ' data-act="rkRow" data-id="' + h(r.id) + '" style="cursor:pointer"' : '') + '><td class="sticky1 c"><span class="medal' + (r.pos <= 3 && r.j && !noRes ? ' m' + r.pos : '') + '">' + r.pos + '</span></td><td class="sticky2"><div class="row" style="flex-wrap:nowrap;gap:0">' + av(r.id, 30) + '<span>' + plink(r.id) + ztag + '</span></div>' + (r.pending && r.j ? ' <span class="tag tie" title="Empate pendente: aguardando confronto direto ou sorteio">empate</span>' : '') + (r.pts < 0 ? ' <span class="tag neg">negativo</span>' : '') + '</td>' +
        cols.map(c => '<td class="n' + (c === 'PTS' ? ' pts' : '') + '">' + val(r, c) + '</td>').join('') + (K.mode !== 'month' ? '<td class="c">' + evo(r) + '</td>' : '') + '<td class="hide-m"><span class="pos" title="Critério que definiu a posição em relação ao jogador anterior">' + h(r.crit) + '</span></td></tr>' +
        (open ? '<tr><td colspan="' + (cols.length + 4) + '" style="background:var(--card2)"><div class="prev">' + [['Vitórias 2x0', r.v20], ['Vitórias 2x1', r.v21], ['W.O. a favor', r.woW], ['W.O. contra', r.woL], ['Sets', r.sg + ' × ' + r.sp], ['Games', r.gg + ' × ' + r.gp], ['Aproveitamento', n1(r.aprov) + '%'], ['Critério', r.crit]].map(([a, b]) => '<div>' + a + '<b>' + h(b) + '</b></div>').join('') + '</div></td></tr>' : ''); }).join('') + '</tbody></table></div>';
  if (!noRes) o += '<div class="legend" style="margin-top:8px">' + (cls === 'B' ? '<span><span class="sw" style="background:var(--zu)"></span><b>Zona de acesso:</b> os 4 primeiros sobem para a Classe A</span>' : '<span><span class="sw" style="background:var(--zd)"></span><b>Zona de rebaixamento:</b> os 4 últimos caem para a Classe B</span>') + '</div>';
  o += '<div class="legend"><span><b>PTS</b> pontos</span><span><b>J</b> jogos</span><span><b>V/D</b> vitórias/derrotas</span><span><b>V 2x0</b> inclui W.O.</span><span><b>V 2x1</b></span><span><b>WO+/WO−</b> vitórias/derrotas por W.O.</span><span><b>SG/SP/SS</b> sets ganhos/perdidos/saldo</span><span><b>GG/GP/SGA</b> games ganhos/perdidos/saldo</span><span><b>APROV.</b> vitórias ÷ jogos</span><span>Desempate: pontos → vitórias → saldo de sets → saldo de games → confronto direto → sorteio</span>' + (!full ? '<span>Toque numa linha para ver as estatísticas complementares.</span>' : '') + '</div>';
  const pend = st.pending.filter(p => p.anyGame);
  if (pend.length && pub) o += '<div class="card" style="margin-top:14px"><h3>' + ic('alert') + ' Empates pendentes</h3><p class="sub" style="margin-bottom:8px">Jogadores empatados nos quatro critérios e sem decisão por confronto direto. Permanecem na mesma posição oficial até o sorteio administrativo.</p>' +
    pend.map(p => '<div class="li"><span class="grow">' + p.ids.map(id => h(pn(id))).join(' · ') + '<div class="pos">' + (p.ids.length === 2 ? 'Ainda não se enfrentaram no período' : 'Confronto direto insuficiente ou circular') + '</div></span>' + (canEdit() ? '<button class="btn sm" data-act="tieDraw" data-ids="' + h(p.ids.join(',')) + '">' + ic('shuffle') + 'Sortear desempate</button>' : '') + '</div>').join('') + '</div>';
  const tds = S.tieDraws.filter(t => t.cls === cls && t.periodKey === L.periodKey(per));
  if (tds.length) o += '<div class="card" style="margin-top:14px"><h3>Sorteios de desempate neste período</h3>' + tds.map(t => '<div class="li"><span class="pos">' + fmtTs(t.ts) + '</span><span class="grow">' + t.order.map((id, i) => (i + 1) + 'º ' + h(pn(id))).join(' · ') + '</span><span class="st ' + (t.status === 'vigente' ? 'realizada' : 'neutro') + '">' + (t.status === 'vigente' ? 'Vigente' : 'Invalidado') + '</span></div>').join('') + '</div>';
  return o;
}

// ═════════ FICHA DO JOGADOR ═════════
function playerModal(id) {
  const p = L.playerById(S, id); if (!p) return; const cls = p.cls, pos = L.positionOf(S, cls, id);
  const st = L.standings(S, cls, { mode: 'season' }), me = st.rows.find(r => r.id === id), s = st.stats[id];
  const plan = pos ? L.positionPlan(S.base, pos) : [], pH = plan.filter(g => g.home).length, pA = plan.length - pH;
  const rm = L.refMonth(TODAY), months = MONTHS.filter(m => m.i <= rm);
  const mStats = MONTHS.map(m => L.computeStats(S, cls, { mode: 'month', m: m.i }).stats[id]);
  let acc = 0; const cum = MONTHS.map((m, i) => (i <= rm ? (acc += mStats[i].pts) : null));
  const posM = MONTHS.map(m => { if (m.i > rm) return null; const x = L.standings(S, cls, { mode: 'upto', m: m.i }); return x.list.length ? x.rows.find(r => r.id === id).pos : null; });
  const cnt = L.playerCounts(S, cls, id).byRef;
  const k = (a, b) => '<div>' + a + '<b class="num">' + b + '</b></div>';
  const mL = MONTHS.map(m => m.short), mT = MONTHS.map(m => m.name);
  const ms = L.playerMatches(S, cls, id);
  const body = '<div class="row" style="justify-content:space-between"><div class="row" style="flex-wrap:nowrap;gap:14px">' + av(id, 72) + '<div><h3 style="font-size:24px">' + h(p.name) + '</h3><p class="sub">' + h(p.display) + ' · Classe ' + cls + ' · inscrição ' + h(p.insc) + ' em ' + L.fmtMonthYear(p.date) + ((L.monthStartOf(p.date) || '') > CFG.seasonStart ? ' (inscrição tardia: jogos de meses anteriores liberados a partir de ' + (MONTHS[Math.max(0, L.monthOfDate(L.monthStartOf(p.date)))] || {}).name + ')' : '') + ' · ' + (pos ? 'posição sorteada ' + L.pad(pos) : 'sem sorteio') + (p.status === 'inativo' ? ' · <span class="tag">inativo</span>' : '') + '</p></div></div>' +
    '<div class="kpi hl" style="min-width:140px"><span>Posição atual</span><b>' + (me && me.j ? me.pos + 'º' : '—') + '</b><small>' + (me ? me.pts + ' pontos' : '') + '</small></div></div>' +
    '<div class="prev">' + k('Pontos', s.pts) + k('Jogos', s.j) + k('Vitórias', s.v) + k('Derrotas', s.d) + k('Aproveitamento', n1(s.aprov) + '%') + k('Sets G × P', s.sg + ' × ' + s.sp) + k('Saldo de sets', sgn(s.ss)) + k('Games G × P', s.gg + ' × ' + s.gp) + k('Saldo de games', sgn(s.sga)) + k('Vitórias por W.O.', s.woW) + k('Derrotas por W.O.', s.woL) + '</div>' +
    '<h3>Mandos</h3><div class="prev">' + k('Previstas mandante', pH) + k('Previstas visitante', pA) + k('Concluídas mandante', s.hDone) + k('Concluídas visitante', s.aDone) + k('Vitórias mandante', s.hWin) + k('Vitórias visitante', s.aWin) + k('Aprov. mandante', n1(s.hDone ? s.hWin / s.hDone * 100 : 0) + '%') + k('Aprov. visitante', n1(s.aDone ? s.aWin / s.aDone * 100 : 0) + '%') + '</div>' +
    '<div class="grid g2"><div class="card"><h3>Pontuação mensal</h3>' + chart({ labels: mL, tipLabels: mT, series: [{ name: 'Pontos no mês', color: 'var(--pri)', values: mStats.map(x => x.pts) }], min: Math.min(0, ...mStats.map(x => x.pts)), h: 180 }) + '</div>' +
    '<div class="card"><h3>Pontuação acumulada</h3>' + chart({ type: 'line', labels: mL, tipLabels: mT, series: [{ name: 'Acumulado', color: 'var(--brand)', values: cum }], min: Math.min(0, ...cum.filter(v => v != null)), h: 180 }) + '</div>' +
    '<div class="card"><h3>Posição ao fim de cada mês</h3>' + (posM.some(v => v != null) ? chart({ type: 'line', labels: mL, tipLabels: mT, series: [{ name: 'Posição (acumulada)', color: 'var(--c21)', values: posM }], min: 1, max: 28, invert: true, h: 180 }) + '<p class="sub">1º lugar no topo do gráfico. ' + posM.map((v, i) => v != null ? MONTHS[i].short + ' ' + v + 'º' : '').filter(Boolean).join(' · ') + '</p>' : '<p class="empty">Sem classificação consolidada.</p>') + '</div>' +
    '<div class="card"><h3>Aproveitamento e partidas por mês</h3>' + chart({ labels: mL, tipLabels: mT, series: [{ name: 'Aproveitamento %', color: 'var(--c20)', values: mStats.map(x => x.aprov) }], max: 100, pct: true, h: 150 }) + '<div class="row" style="gap:4px;margin-top:6px">' + cnt.map((v, i) => { const pl = L.plannedByMonth(S, cls, id)[i]; return '<span class="tag ' + L.monthCellClass(v, pl, MONTHS[i].start <= TODAY) + '" title="' + MONTHS[i].name + '">' + MONTHS[i].short + ' ' + (pl ? v + '/' + pl : '—') + '</span>'; }).join('') + '</div></div></div>' +
    '<div class="row" style="justify-content:space-between"><h3>Meus confrontos (' + ms.length + ')</h3>' + (ms.length ? '<button class="btn sm" data-act="expPlayer" data-id="' + h(id) + '">' + ic('dl') + 'Exportar calendário individual</button>' : '') + '</div>' +
    (ms.length ? '<div class="tw" style="max-height:50vh"><table><thead><tr><th>Nº</th><th>Mês</th><th class="n">Rod.</th><th>Adversário</th><th>Condição</th><th>Resultado</th></tr></thead><tbody>' +
      ms.map(m => { const home = m.hId === id; return '<tr' + toneAttr(m) + ' style="--mh:' + MHUE[m.month] + ';cursor:pointer" data-act="match" data-cls="' + cls + '" data-n="' + m.n + '"><td class="code">' + m.code + '</td><td>' + MONTHS[m.month].short + '</td><td class="n">' + L.pad(m.round) + '</td><td>' + (home ? m.aId : m.hId) ? h(pn(home ? m.aId : m.hId)) : '<span class="vac">' + L.byeLabel(S, cls, home ? m.ap : m.hp) + '</span>' + '</td><td>' + (home ? 'Mandante' : 'Visitante') + '</td><td>' + resultCell(m, id) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="empty">Confrontos disponíveis após o sorteio.</p>');
  modal({ title: 'Ficha do jogador', wide: true, body }); mountCharts();
}

// ═════════ CONFIGURAÇÕES E ADMINISTRAÇÃO ═════════
const ADM = [['geral', 'Geral', 'gear', 'Competição, pontuação e regras'], ['calendario', 'Calendário-base', 'cal', 'Validações e mandos'], ['sorteios', 'Sorteios', 'shuffle', 'Posições e desempates'], ['historico', 'Histórico', 'clock', 'Auditoria das alterações'], ['backup', 'Backup e exportação', 'dl', 'Cópia de segurança e planilhas'], ['temporada', 'Temporada', 'trophy', 'Encerrar ou reabrir'], ['avisos', 'Avisos', 'alert', 'Notificações no celular'], ['testes', 'Testes', 'check', 'Verificação automática'], ['demo', 'Demonstração', 'play', 'Base fictícia para treino']];
function vAdm() {
  const A = UI.adm, E = canEdit();
  let o = '<div class="head"><div><h2>Configurações e administração</h2><p class="sub">Regras protegidas, auditoria, backup e validações.</p></div></div><nav class="admnav" aria-label="Seções de configuração">' + ADM.map(([k, l, i, d]) => '<button type="button" aria-pressed="' + (A.sec === k) + '" data-act="admSec" data-v="' + k + '">' + ic(i) + '<b>' + l + '</b><small>' + d + '</small></button>').join('') + '</nav>';
  if (A.sec === 'geral') {
    o += '<div class="grid g2"><div class="card"><h3>Competição</h3><div class="list">' + [['Nome', CFG.competition], ['Clube', CFG.club], ['Modalidade', 'Tênis individual'], ['Temporada', '01/03/2027 a 30/11/2027 (9 meses)'], ['Classes', 'A e B — classificações independentes'], ['Limite', '28 jogadores por classe (56 no total)'], ['Formato', 'Round Robin simples — 27 rodadas, 378 partidas por classe'], ['Limite mensal', '3 partidas por jogador por mês, sem acúmulo']].map(([a, b]) => '<div class="li"><span class="pos" style="width:120px">' + a + '</span><span class="grow">' + h(b) + '</span></div>').join('') + '</div></div>' +
      '<div class="card"><h3>Pontuação ' + ic('lock') + '</h3><div class="tw"><table><thead><tr><th>Resultado</th><th class="n">Vencedor</th><th class="n">Perdedor</th></tr></thead><tbody><tr><td>Vitória 2x0</td><td class="n">150</td><td class="n">0</td></tr><tr><td>Vitória 2x1</td><td class="n">100</td><td class="n">50</td></tr><tr><td>Vitória por W.O. (6x0 6x0)</td><td class="n">150</td><td class="n">−25</td></tr></tbody></table></div><p class="sub" style="margin-top:8px">Sets válidos: 6x0–6x4, 7x5, 7x6. Match tie-break até 10 pontos com diferença mínima de 2 (acima de 10, diferença exata de 2). Pontuação negativa é permitida.</p></div>' +
      '<div class="card"><h3>Regras configuráveis</h3>' + toggle('mtbAsGame', 'Contar o match tie-break como 1 game para o vencedor no saldo de games', 'Desligado: o match tie-break é desconsiderado no saldo de games.') + '<div class="li"><span class="grow"><b>' + ic('lock') + ' Mês de realização</b><div class="pos">Inscrição por mês/ano. Se ambos estavam inscritos no mês da partida ou antes, ela só pode ser realizada nesse mês. Se pelo menos um se inscreveu em mês posterior, o jogo atrasado pode ser realizado a partir do mês de inscrição do último inscrito, até novembro. Quem entrar já avançado no mês é inscrito no mês seguinte. Jogos atrasados não consomem o limite de 3 partidas regulares do mês.</div></span></div>' +
      '<p class="sub">' + (L.started(S) ? ic('lock') + ' Competição iniciada: alterações exigem confirmação, motivo e recalculam toda a classificação.' : 'Antes do primeiro resultado, as alterações são registradas no histórico.') + '</p></div>' +
      '<div class="card"><h3>Status das classes</h3>' + ['A', 'B'].map(c => '<div class="li"><b style="width:70px">Classe ' + c + '</b><span class="grow">' + h(L.STATUS_LABEL[L.classStatus(S, c)]) + '</span><span class="pos">' + L.classPlayers(S, c).length + '/28 · ' + Object.keys(S.results[c]).length + ' resultados</span></div>').join('') + '<p class="sub" style="margin-top:8px">Transições na tela de Inscrições (encerrar, sortear, publicar) e na aba Temporada (encerrar). Fluxo: inscrições abertas → encerradas → aguardando sorteio → sorteio realizado → calendário publicado → em andamento → encerrada.</p></div></div>';
    o += '<div class="card" style="margin-top:14px"><h3>Armazenamento e limitações técnicas</h3><div class="list">' +
      '<div class="li"><span class="grow"><b>Persistência:</b> ' + (MODE === 'db' ? 'banco Supabase (tabela ltc_docs, documentos ltc/*), gravado automaticamente após cada alteração. Os dados sobrevivem a recarregamentos e novas versões do site.' : MODE === 'demo' ? 'modo demonstração — nada é gravado.' : 'indisponível nesta visualização; exporte backups.') + '</span></div>' +
      '<div class="li"><span class="grow"><b>Excel:</b> arquivos .xlsx reais (Office Open XML, estilos, filtros, painel congelado, datas DD/MM/AAAA). O formato .xlsm não é oferecido porque o canal de download deste ambiente só aceita .xlsx — não há renomeação de extensão. Macros VBA não fazem parte desta versão.</span></div>' +
      '<div class="li"><span class="grow"><b>Acesso:</b> lançamentos centralizados no administrador. Somente administradores (usuários cadastrados na tabela ltc_admins do Supabase, que entram pelo botão Entrar) gravam dados; qualquer visitante vê tudo em modo somente leitura.</span></div>' +
      '<div class="li"><span class="grow"><b>Concorrência:</b> a última gravação prevalece. Evite editar a mesma base em duas abas ao mesmo tempo.</span></div></div></div>';
  } else if (A.sec === 'calendario') {
    const v = L.validateBase(S.base);
    o += '<div class="grid g2"><div class="card"><h3>Validação do calendário-base ' + (v.ok ? '<span class="st realizada">Aprovado</span>' : '<span class="st atrasada">Reprovado</span>') + '</h3><p class="sub" style="margin-bottom:8px">' + h(S.base.method) + '. Gerado em ' + fmtTs(S.base.generatedAt) + '.</p><div class="list">' +
      v.tests.map(t => '<div class="li"><span class="st ' + (t.ok ? 'realizada' : t.mandatory ? 'atrasada' : 'wo') + '">' + (t.ok ? 'OK' : 'Falha') + '</span><span class="grow">' + h(t.name) + ' <span class="pos">' + (t.mandatory ? 'obrigatório' : 'desejável') + '</span></span><span class="pos">' + h(t.detail) + '</span></div>').join('') + '</div></div>' +
      '<div class="card"><h3>Resumo do equilíbrio de mandos</h3><div class="prev"><div>Posições 14M/13V<b>' + v.report.filter(r => r.h === 14).length + '</b></div><div>Posições 13M/14V<b>' + v.report.filter(r => r.h === 13).length + '</b></div><div>Exceções mensais<b>' + v.exceptions + '</b></div><div>Maior sequência<b>' + v.maxRun + '</b></div></div><p class="sub" style="margin-top:10px">Cada posição alterna mandante e visitante; há uma única repetição consecutiva por posição (26 no total — o mínimo teórico para 28 jogadores). Nenhum mês tem 3 mandos ou 3 visitas.</p>' +
      '<div class="row" style="margin-top:10px"><button class="btn" data-act="exp" data-k="balance">' + ic('dl') + 'Exportar equilíbrio Classe ' + C() + '</button></div></div></div>';
    const map = L.posMap(S, C());
    o += '<div class="card" style="margin-top:14px"><h3>Relatório de equilíbrio · Classe ' + C() + '</h3><div class="tw"><table><thead><tr><th class="n">Pos.</th><th>Jogador</th><th class="n">J</th><th class="n">M</th><th class="n">V</th><th class="n">Dif.</th>' + MONTHS.map(m => '<th class="c">' + m.short + '<br><small>M-V</small></th>').join('') + '<th class="n">Seq. M</th><th class="n">Seq. V</th><th>Status</th></tr></thead><tbody>' +
      v.report.map(r => '<tr><td class="n"><b>' + L.pad(r.pos) + '</b></td><td>' + (map ? plink(map[r.pos - 1]) : '<span class="pos">—</span>') + '</td><td class="n">' + r.total + '</td><td class="n">' + r.h + '</td><td class="n">' + r.a + '</td><td class="n">' + sgn(r.diff) + '</td>' + r.monthly.map(m => '<td class="c' + (m.h === 3 || m.a === 3 ? '" style="background:var(--woBg)' : '') + '">' + m.h + '-' + m.a + '</td>').join('') + '<td class="n">' + r.maxH + '</td><td class="n">' + r.maxA + '</td><td><span class="st ' + (r.status === 'Aprovado' ? 'realizada' : r.ok ? 'wo' : 'atrasada') + '">' + h(r.status) + '</span></td></tr>').join('') + '</tbody></table></div></div>';
    o += '<div class="card" style="margin-top:14px"><h3>Calendário-base por posições</h3><p class="sub" style="margin-bottom:8px">Tabela fixa, idêntica para as Classes A e B. Numeração definida na geração e nunca alterada.</p><div class="rounds">' +
      Array.from({ length: 27 }, (_, i) => '<div class="card" style="padding:10px"><b>Rodada ' + L.pad(i + 1) + ' · ' + MONTHS[L.monthOfRound(i + 1)].short + '</b><div style="font-size:12.5px;columns:2;margin-top:4px">' + S.base.games.map((g, j) => g[0] === i + 1 ? '<div><span class="code" style="font-size:12.5px">' + L.pad(j + 1, 3) + '</span> ' + L.pad(g[1]) + '×' + L.pad(g[2]) + '</div>' : '').join('') + '</div></div>').join('') + '</div></div>';
  } else if (A.sec === 'sorteios') {
    o += '<div class="card"><h3>Histórico de sorteios das posições</h3>' + (S.draws.length ? '<div class="tw"><table><thead><tr><th>ID</th><th>Classe</th><th>Data e hora</th><th>Algoritmo</th><th>Status</th><th>Detalhes</th></tr></thead><tbody>' + S.draws.slice().reverse().map(d => '<tr><td class="code">' + h(d.id) + '</td><td>' + d.cls + '</td><td>' + fmtTs(d.ts) + '</td><td>' + h(d.algorithm + ' · ' + d.randomness) + '</td><td><span class="st ' + (d.status === 'vigente' ? 'realizada' : 'neutro') + '">' + h(d.status) + '</span>' + (d.replaceReason ? '<div class="pos">' + h(d.replaceReason) + '</div>' : '') + '</td><td><details><summary>Posições</summary><div style="font-size:12.5px;columns:2">' + d.map.map((id, i) => L.pad(i + 1) + ' — ' + h(pn(id) || id)).join('<br>') + '</div></details></td></tr>').join('') + '</tbody></table></div>' : '<p class="empty">Nenhum sorteio realizado.</p>') + '</div>';
    o += '<div class="card" style="margin-top:14px"><h3>Sorteios de desempate</h3>' + (S.tieDraws.length ? '<div class="tw"><table><thead><tr><th>Classe</th><th>Período</th><th>Data e hora</th><th>Jogadores (condições)</th><th>Ordem sorteada</th><th>Status</th></tr></thead><tbody>' + S.tieDraws.slice().reverse().map(t => '<tr><td>' + t.cls + '</td><td>' + h(t.period) + '</td><td>' + fmtTs(t.ts) + '</td><td style="font-size:12.5px">' + t.conditions.map(c => h(pn(c.id)) + ' (' + c.k[0] + ' pts, ' + c.k[1] + ' V, SS ' + c.k[2] + ', SGA ' + c.k[3] + ')').join('<br>') + '</td><td>' + t.order.map((id, i) => (i + 1) + 'º ' + h(pn(id))).join('<br>') + '</td><td><span class="st ' + (t.status === 'vigente' ? 'realizada' : 'neutro') + '">' + h(t.status) + '</span></td></tr>').join('') + '</tbody></table></div>' : '<p class="empty">Nenhum sorteio de desempate realizado.</p>') + '</div>';
  } else if (A.sec === 'historico') {
    const q = L.norm(A.q), list = S.audit.slice().reverse().filter(a => !q || L.norm(a.op + ' ' + a.entity + ' ' + a.reason).includes(q));
    o += '<div class="filters"><label class="f"><span>Pesquisar no histórico</span><input id="aQ" data-f="adm.q" value="' + h(A.q) + '" placeholder="Operação, partida (A-015), jogador…"></label></div><p class="sub" style="margin-bottom:8px">' + list.length + ' registros</p>' +
      (list.length ? '<div class="tw"><table><thead><tr><th>Data e hora</th><th>Operação</th><th>Registro</th><th>Motivo</th><th>Valores</th></tr></thead><tbody>' + list.slice(0, A.lim).map(a => '<tr><td style="white-space:nowrap">' + fmtTs(a.ts) + '</td><td>' + h(a.op) + '</td><td class="code">' + h(a.entity) + '</td><td>' + h(a.reason) + '</td><td><details><summary>ver</summary><div class="grid g2" style="gap:6px"><div><small>Anterior</small><pre>' + h(JSON.stringify(a.before, null, 1)) + '</pre></div><div><small>Novo</small><pre>' + h(JSON.stringify(a.after, null, 1)) + '</pre></div></div></details></td></tr>').join('') + '</tbody></table></div>' + (list.length > A.lim ? '<div class="row" style="justify-content:center;margin-top:10px"><button class="btn" data-act="auditMore">Carregar mais</button></div>' : '') : '<p class="empty">Sem registros.</p>');
  } else if (A.sec === 'backup') {
    o += '<div class="grid g2"><div class="card"><h3>Backup completo (JSON)</h3><p class="sub">Formato ' + CFG.backupFormat + ' v' + CFG.backupVersion + '. Inclui jogadores, configurações, calendário-base, sorteios, agendamentos, resultados, desempates e histórico.</p><p style="margin:10px 0">Último backup: <b>' + (S.meta.lastBackup ? fmtTs(S.meta.lastBackup) : 'nunca') + '</b></p><div class="row"><button class="btn pri" data-act="backup">' + ic('dl') + 'Exportar backup</button>' + (E || MODE === 'memory' ? '<button class="btn" data-act="import">' + ic('up') + 'Importar backup</button>' : '') + '</div><p class="sub" style="margin-top:10px">A importação valida integralmente o arquivo antes de substituir a base; nada é importado parcialmente.</p></div>' +
      '<div class="card"><h3>Exportações (Excel e PDF)</h3><div class="row"><button class="btn pri" data-act="exp" data-k="full">' + ic('dl') + 'Exportar relatório completo (15 abas)</button></div><div class="row" style="margin-top:10px">' +
      [['rankA', 'Classificação A'], ['rankB', 'Classificação B'], ['resA', 'Resultados A'], ['resB', 'Resultados B'], ['calA', 'Calendário A (Excel)'], ['calB', 'Calendário B (Excel)'], ['calpdfA', 'Calendário A (PDF)'], ['calpdfB', 'Calendário B (PDF)'], ['players', 'Inscritos'], ['drawA', 'Sorteio A'], ['drawB', 'Sorteio B'], ['monthlyA', 'Controle mensal A'], ['monthlyB', 'Controle mensal B'], ['balA', 'Equilíbrio A'], ['balB', 'Equilíbrio B']].map(([k, l]) => '<button class="btn sm" data-act="exp" data-k="' + k + '">' + l + '</button>').join('') + '</div><p class="sub" style="margin-top:10px">Calendário mensal, por rodada e individual: telas de Calendário e Ficha do jogador.</p></div></div>';
  } else if (A.sec === 'avisos') {
    o += '<div class="grid g2"><div class="card"><h3>Enviar aviso</h3><p class="sub">Chega como notificação nos celulares de quem ativou as notificações no Dashboard.</p>' +
      '<label class="f"><span>Para</span><select id="avT"><option value="todos">Todos os jogadores</option><option value="A">Classe A</option><option value="B">Classe B</option></select></label>' +
      '<label class="f"><span>Título</span><input id="avTi" maxlength="60" value="Aviso do Ranking LTC"></label>' +
      '<label class="f"><span>Mensagem (até 240 caracteres)</span><textarea id="avM" rows="4" maxlength="240" placeholder="Ex.: Quadras descobertas fechadas no sábado por causa da chuva."></textarea></label>' +
      '<div class="row" style="margin-top:10px"><button class="btn pri" data-act="sendNotice">' + ic('alert') + 'Enviar aviso</button><button class="btn" data-act="pushTest">Enviar teste para mim</button></div></div>' +
      '<div class="card"><h3>Notificações automáticas</h3><ul style="margin:8px 0 0;padding-left:20px;line-height:1.6">' +
      '<li><b>Resultado lançado:</b> o adversário recebe o placar assim que o mandante lança. Correções suas avisam os dois jogadores.</li>' +
      '<li><b>Dia 1, por volta das 8h:</b> a classificação ao fim do mês anterior e os jogos do novo mês de cada jogador.</li>' +
      '<li><b>Dia 20, por volta das 8h:</b> lembrete dos jogos do mês ainda sem placar.</li></ul>' +
      '<p class="sub" style="margin-top:10px">Só recebe quem tem conta e ativou as notificações no celular. No iPhone, é preciso abrir o Ranking pelo ícone da tela de início.</p></div></div>';
  } else if (A.sec === 'temporada') {
    o += '<div class="grid g2">' + ['A', 'B'].map(c => { const st = S.classes[c].status, p = L.seasonPendencies(S, c, TODAY);
      return '<div class="card"><h3>Classe ' + c + ' · ' + h(L.STATUS_LABEL[L.classStatus(S, c)]) + '</h3>' + (L.isPublished(S, c) ? '<div class="prev"><div>Partidas sem resultado<b>' + p.pendingMatches.length + '</b></div><div>Empates não resolvidos<b>' + p.ties.length + '</b></div><div>Resultados<b>' + Object.keys(S.results[c]).length + '/378</b></div></div>' : '<p class="empty">Calendário não publicado.</p>') +
        '<div class="row" style="margin-top:10px">' + (E && st === 'publicado' ? '<button class="btn dan" data-act="endSeason" data-cls="' + c + '">Encerrar temporada</button>' : '') + (E && st === 'encerrada' ? '<button class="btn" data-act="reopenSeason" data-cls="' + c + '">Reabrir temporada</button>' : '') + (st === 'encerrada' ? '<button class="btn" data-act="exp" data-k="rank' + c + '">' + ic('dl') + 'Classificação final</button>' : '') + '</div></div>'; }).join('') + '</div>' +
      '<div class="note" style="margin-top:12px">Ao encerrar: novos lançamentos ficam bloqueados, as pendências são listadas e o encerramento exige confirmação explícita quando houver partidas sem resultado ou empates não resolvidos. Depois, exporte o relatório completo e o backup final.</div>' +
      '<div class="row" style="margin-top:10px"><button class="btn" data-act="exp" data-k="full">' + ic('dl') + 'Relatório completo</button><button class="btn" data-act="backup">' + ic('dl') + 'Backup final</button></div>';
  } else if (A.sec === 'testes') {
    const t = A.tests;
    o += '<div class="card"><div class="row" style="justify-content:space-between"><div><h3>Testes automatizados (item 23)</h3><p class="sub">Testes do item 23 e da regra do mês de realização, executados sobre bases isoladas, sem tocar na base oficial.</p></div><button class="btn pri" data-act="runTests">' + ic('play') + 'Executar testes</button></div>' +
      (t ? '<div class="prev" style="margin-top:12px"><div>Executados<b>' + t.total + '</b></div><div>Aprovados<b style="color:var(--ok)">' + t.passed + '</b></div><div>Reprovados<b style="color:' + (t.failed ? 'var(--bad)' : 'inherit') + '">' + t.failed + '</b></div><div>Executado em<b>' + fmtTs(t.ranAt) + '</b></div><div>Exceções de equilíbrio mensal<b>' + L.validateBase(S.base).exceptions + '</b></div></div>' +
        '<div class="tw" style="margin-top:12px"><table><thead><tr><th class="n">#</th><th>Grupo</th><th>Teste</th><th>Resultado</th><th class="n">ms</th></tr></thead><tbody>' + t.results.map(r => '<tr><td class="n">' + r.id + '</td><td>' + h(r.group) + '</td><td>' + h(r.name) + (r.detail ? '<div class="err" style="margin-top:4px">' + h(r.detail) + '</div>' : '') + '</td><td><span class="st ' + (r.ok ? 'realizada' : 'atrasada') + '">' + (r.ok ? 'Aprovado' : 'Reprovado') + '</span></td><td class="n">' + r.ms + '</td></tr>').join('') + '</tbody></table></div>' : '<p class="empty">Clique em “Executar testes”.</p>') + '</div>';
  } else if (A.sec === 'demo') {
    o += '<div class="card"><h3>Modo demonstração</h3><p>Carrega uma competição fictícia separada (56 jogadores, sorteio, calendário publicado e resultados de março a agosto, com data simulada de 20/08/2027) para explorar todas as telas, lançar resultados e testar exportações.</p><p class="sub">A base oficial não é alterada e nada da demonstração é gravado. Ao sair, a base oficial volta exatamente como estava.</p><div class="row" style="margin-top:10px">' + (MODE === 'demo' ? '<button class="btn" data-act="demoExit">Sair da demonstração</button>' : '<button class="btn pri" data-act="demo">' + ic('play') + 'Entrar no modo demonstração</button>') + '</div></div>';
  }
  return o;
}
function toggle(k, label, help) { const on = S.settings[k];
  return '<div class="li"><span class="grow"><b>' + h(label) + '</b><div class="pos">' + h(help) + '</div></span><button class="btn sm' + (on ? ' pri' : '') + '" data-act="setting" data-k="' + k + '" aria-pressed="' + on + '"' + (canEdit() ? '' : ' disabled') + '>' + (on ? 'Ativado' : 'Desativado') + '</button></div>'; }

// ═════════ DEMONSTRAÇÃO ═════════
function buildDemo() {
  const D = L.newState(), today = '2027-08-20', rnd = L.mulberry32(20270820);
  const F = ['Ana', 'Bruno', 'Carla', 'Diego', 'Eduarda', 'Felipe', 'Gabriela', 'Heitor', 'Isadora', 'João', 'Karen', 'Leonardo', 'Mariana', 'Nicolas', 'Otávio', 'Patrícia', 'Rafael', 'Sabrina', 'Tomás', 'Valentina', 'William', 'Yasmin', 'Arthur', 'Beatriz', 'Caio', 'Débora', 'Enzo', 'Fernanda'];
  const SN = ['Andrade', 'Barros', 'Cardoso', 'Dias', 'Esteves', 'Farias', 'Gomes', 'Hoffmann', 'Ivo', 'Jardim', 'Klein', 'Lopes', 'Moraes', 'Nogueira'];
  const NUM = { A: 14, B: 20 };
  ['A', 'B'].forEach((c, ci) => { const add = i => { const f = F[(i + ci * 11) % 28], s = SN[(i * 3 + ci * 5) % 14], s2 = SN[(i + 7 + ci) % 14];
      return L.addPlayer(D, { cls: c, insc: c + '-' + L.pad(i + 1), name: f + ' ' + s2 + ' ' + s + (ci ? ' (demo)' : ' (demonstração)'), display: f + ' ' + s.slice(0, 1) + '.' + (i > 13 ? s2.slice(0, 1) : ''), date: '2027-02' }); };
    for (let i = 0; i < NUM[c]; i++) add(i);
    L.closeRegistrations(D, c); L.doDraw(D, c); L.publish(D, c); });
  const sets = [[6, 0], [6, 1], [6, 2], [6, 3], [6, 4], [7, 5], [7, 6]];
  ['A', 'B'].forEach(c => L.allMatches(D, c).forEach(m => {
    const w = L.playWindow(D, c, m.n); if (w.from > 5) return;
    const pm = w.late ? w.from + Math.floor(rnd() * (6 - w.from)) : m.month, mo = MONTHS[pm], last = pm === 5 ? 20 : +mo.end.slice(8);
    const pr = w.late ? 0.55 : m.month < 4 ? 0.9 : m.month === 4 ? 0.8 : 0.42; const day = 1 + Math.floor(rnd() * last), date = mo.key + '-' + L.pad(day);
    if (rnd() > pr || m.vacant) return;
    const hw = rnd() < 0.52, k = rnd(), pick = () => sets[Math.floor(rnd() * sets.length)], or = s => (hw ? s : [s[1], s[0]]);
    let input;
    if (k < 0.05) input = { type: 'wo', woWinner: hw ? 'H' : 'A', date };
    else if (k < 0.35) { const a = pick(), b = pick(), w = 10 + Math.floor(rnd() * 3) * 0, l = Math.floor(rnd() * 9); input = { type: 'played', s1: or(a), s2: or([b[1], b[0]]), tb: or([w, l]), date }; }
    else input = { type: 'played', s1: or(pick()), s2: or(pick()), date };
    input.month = pm; L.saveResult(D, c, m.n, input, today);
  }));
  return { D, today };
}

// ═════════ AÇÕES ═════════
const calOpt = (t, d, a) => '<div class="li"><span class="grow"><b>' + h(t) + '</b><div class="pos">' + h(d) + '</div></span><button class="btn sm" data-act="xcal" data-fmt="x" ' + a + '>Excel</button><button class="btn sm" data-act="xcal" data-fmt="p" ' + a + '>PDF</button></div>';
const ACT = {
  cls: el => { UI.cls = el.dataset.v; UI.dash.scope = UI.cls; UI.cal.player = ''; UI.res.h.player = ''; remember(); render(); },
  dbump: el => { UI.dash.bump = el.dataset.v; render(); },
  dscope: el => { UI.dash.scope = UI.cls = el.dataset.v; remember(); render(); },
  newPlayer: () => playerForm(null),
  editPlayer: el => playerForm(L.playerById(S, el.dataset.id)),
  delPlayer: async el => { const p = L.playerById(S, el.dataset.id); const a = await ask({ title: 'Excluir jogador', html: '<p>Excluir <b>' + h(p.name) + '</b> (' + h(p.insc) + ', Classe ' + p.cls + ')? Permitido apenas antes do sorteio.</p>', ok: 'Excluir', danger: true, reason: 'opt' }); if (a) op(L.deletePlayer(S, p.id, a.reason), 'Jogador excluído.'); },
  togglePlayer: async el => { const p = L.playerById(S, el.dataset.id), to = p.status === 'ativo' ? 'inativo' : 'ativo';
    const a = await ask({ title: to === 'inativo' ? 'Inativação administrativa' : 'Reativar jogador', html: to === 'inativo' ? '<p><b>' + h(p.name) + '</b> será inativado. Confrontos, resultados e histórico são preservados. Desistências são tratadas administrativamente — nenhum W.O. é gerado automaticamente.</p>' : '<p>Reativar <b>' + h(p.name) + '</b>?</p>', ok: to === 'inativo' ? 'Inativar' : 'Reativar', danger: to === 'inativo', reason: to === 'inativo' ? 'req' : 'opt' });
    if (a) op(L.setPlayerStatus(S, p.id, to, a.reason), to === 'inativo' ? 'Jogador inativado.' : 'Jogador reativado.', r => { if (r.position) toast('Jogador sorteado para a posição vaga ' + L.pad(r.position) + '.'); }); },
  closeReg: async el => { const c = el.dataset.cls, n = L.activeCount(S, c); const a = await ask({ title: 'Encerrar inscrições · Classe ' + c, html: '<p>A classe possui <b>' + n + '</b> jogadores ativos.' + (n !== 28 ? ' <b>O sorteio exige exatamente 28.</b> Será possível reabrir as inscrições.' : ' A classe ficará aguardando o sorteio.') + '</p>', ok: 'Encerrar inscrições' }); if (a) { const r = L.closeRegistrations(S, c); op(r, 'Inscrições da Classe ' + c + ' encerradas.'); if (r.warning) toast(r.warning, true); } },
  reopenReg: async el => { const c = el.dataset.cls; const a = await ask({ title: 'Reabrir inscrições · Classe ' + c, ok: 'Reabrir', reason: 'opt' }); if (a) op(L.reopenRegistrations(S, c, a.reason), 'Inscrições reabertas.'); },
  draw: async el => { const c = el.dataset.cls; const a = await ask({ title: 'Sorteio das posições · Classe ' + c, html: '<p>' + (L.activeCount(S, c) === 1 ? 'O jogador ativo será sorteado para uma das posições 01 a 28' : 'Os ' + L.activeCount(S, c) + ' jogadores ativos serão distribuídos aleatoriamente entre as posições 01 a 28') + ' (Fisher-Yates com Web Crypto)' + (L.activeCount(S, c) < 28 ? '; as ' + (28 - L.activeCount(S, c)) + ' posições restantes ficam como Bye 1 a Bye ' + (28 - L.activeCount(S, c)) + ', em ordem, e serão ocupadas por novos inscritos (sorteio entre as vagas)' : '') + '.' + (L.classPlayers(S, c).some(p => p.status !== 'ativo') ? ' Jogadores inativos não entram no sorteio.' : '') + (S.classes[c].status === 'abertas' ? ' As inscrições continuam abertas.' : '') + ' Confrontos, rodadas, mandos e numeração do calendário-base não mudam.</p><p>O resultado fica registrado com data, hora e identificador.</p>', ok: 'Realizar sorteio', check: 'Confirmo a realização do sorteio oficial' });
    if (a) op(L.doDraw(S, c, { reason: a.reason }), 'Sorteio da Classe ' + c + ' realizado.', () => { UI.ins.reveal = true; }); },
  redraw: async el => { const c = el.dataset.cls; const a = await ask({ title: 'Refazer sorteio · Classe ' + c, html: '<p>O sorteio atual será marcado como substituído (mantido no histórico) e um novo sorteio será realizado. Permitido somente antes da publicação.</p>', ok: 'Refazer sorteio', danger: true, reason: 'req', check: 'Confirmo administrativamente o novo sorteio' });
    if (a) op(L.doDraw(S, c, { reason: a.reason }), 'Novo sorteio realizado.', () => { UI.ins.reveal = true; }); },
  publish: async el => { const c = el.dataset.cls; const v = L.validateBase(S.base); const a = await ask({ title: 'Publicar calendário oficial · Classe ' + c, html: '<p>Validações obrigatórias: <b>' + v.tests.filter(t => t.mandatory && t.ok).length + '/' + v.tests.filter(t => t.mandatory).length + ' aprovadas</b>. Exceções de equilíbrio mensal: ' + v.exceptions + '.</p><p>Após o primeiro resultado registrado, as posições sorteadas ficam bloqueadas definitivamente.</p>', ok: 'Publicar' }); if (a) op(L.publish(S, c), 'Calendário oficial da Classe ' + c + ' publicado.'); },
  unpublish: async el => { const c = el.dataset.cls; const a = await ask({ title: 'Cancelar publicação · Classe ' + c, html: '<p>Disponível apenas antes do primeiro resultado. A classe volta para “Sorteio realizado”, permitindo refazer o sorteio.</p>', ok: 'Cancelar publicação', danger: true, reason: 'req' }); if (a) op(L.cancelPublication(S, c, a.reason), 'Publicação cancelada.'); },
  player: el => playerModal(el.dataset.id),
  match: el => matchModal(el.dataset.cls, +el.dataset.n),
  result: el => resultModal(el.dataset.cls, +el.dataset.n),
  delResult: async el => { const c = el.dataset.cls, n = +el.dataset.n, m = L.match(S, c, n); const a = await ask({ title: 'Excluir resultado ' + m.code, html: '<p>' + h(pn(m.hId)) + ' × ' + h(pn(m.aId)) + ' — ' + h(L.scoreText(m.result)) + '.</p><p>A partida volta ao status apropriado (número, jogadores, mando, mês e rodada preservados) e toda a classificação é recalculada.</p>', ok: 'Excluir resultado', danger: true, reason: 'req' });
    if (a) { $$('#modals .ov').forEach(o => o._close()); op(L.deleteResult(S, c, n, a.reason), 'Resultado excluído e classificação recalculada.'); } },
  calMode: el => { UI.cal.mode = el.dataset.v; render(); },
  calMonth: el => { UI.cal.month = el.dataset.v; render(); },
  calVac: () => { UI.cal.showVac = !UI.cal.showVac; render(); },
  calSort: el => { const k = el.dataset.v; if (UI.cal.sort === k) UI.cal.dir *= -1; else { UI.cal.sort = k; UI.cal.dir = 1; } render(); },
  resTab: el => { UI.res.tab = el.dataset.v; render(); },
  mcell: el => { const id = el.dataset.id, mi = +el.dataset.m, ms = L.playerMatches(S, C(), id).filter(m => m.month === mi);
    modal({ title: pn(id) + ' · ' + MONTHS[mi].name, body: '<div class="list">' + ms.map(m => '<div class="li" style="cursor:pointer" data-act="match" data-cls="' + m.cls + '" data-n="' + m.n + '"><span class="code">' + m.code + '</span><span class="grow">R' + L.pad(m.round) + ' · ' + (m.hId === id ? 'mandante vs ' + h(pn(m.aId)) : 'visitante vs ' + h(pn(m.hId))) + '</span>' + (m.result ? '<span class="num">' + h(L.scoreText(m.result)) + '</span>' : '') + stTag(L.matchStatus(m, TODAY)) + '</div>').join('') + '</div>' }); },
  rkFull: () => { UI.rk.full = !UI.rk.full; remember(); render(); },
  rkRow: (el, e) => { if (e.target.closest('.plink')) return; UI.rk.open[el.dataset.id] = !UI.rk.open[el.dataset.id]; render(); },
  tieDraw: async el => { const ids = el.dataset.ids.split(','), per = periodObj();
    const a = await ask({ title: 'Sorteio de desempate', html: '<p>Jogadores: <b>' + ids.map(id => h(pn(id))).join(', ') + '</b>.</p><p>Período: ' + h(L.periodLabel(per)) + '. A ordem sorteada fica registrada e é preservada enquanto a condição do empate permanecer a mesma.</p>', ok: 'Realizar sorteio', reason: 'opt', check: 'Confirmo o sorteio administrativo de desempate' });
    if (a) op(L.tieBreakDraw(S, C(), per, ids, { reason: a.reason }), 'Sorteio de desempate registrado.'); },
  pushOn: async el => {
    el.disabled = true; el.textContent = 'Ativando…';
    try { await window.LTC_PUSH.enable(); PUSHST = 'on'; toast('Notificações ativadas. Enviamos uma de teste para este aparelho.'); }
    catch (e) { PUSHST = await window.LTC_PUSH.status(); toast(PUSHST === 'denied' ? 'Permissão negada. Libere nas configurações do celular.' : 'Não foi possível ativar: ' + (e && e.message || e), true); }
    render();
  },
  pushOff: async () => { try { await window.LTC_PUSH.disable(); } catch (e) { /* segue */ } PUSHST = await window.LTC_PUSH.status(); toast('Notificações desativadas neste aparelho.'); render(); },
  pushTest: async el => {
    el.disabled = true; const r = await window.LTC_PUSH.notify({ type: 'teste' }); el.disabled = false;
    toast(r.error ? r.error : r.sent ? 'Teste enviado para ' + r.sent + ' aparelho(s) seu(s).' : 'Nenhum aparelho seu com notificações ativadas. Ative no Dashboard, pelo celular.', !!r.error || !r.sent);
  },
  sendNotice: async el => {
    const text = $('#avM').value.trim(), title = $('#avTi').value.trim(), to = $('#avT').value;
    if (!text) { toast('Escreva a mensagem do aviso.', true); return; }
    const alvo = to === 'todos' ? 'todos os jogadores' : 'a Classe ' + to;
    if (!(await ask({ title: 'Enviar aviso', html: '<p>Enviar para <b>' + alvo + '</b> que ativaram as notificações?</p><p style="margin-top:8px"><b>' + h(title || 'Aviso do Ranking LTC') + '</b><br>' + h(text) + '</p>', ok: 'Enviar' }))) return;
    el.disabled = true; const r = await window.LTC_PUSH.notify({ type: 'aviso', title, text, to }); el.disabled = false;
    if (r.error) { toast(r.error, true); return; }
    toast('Aviso enviado: ' + r.sent + ' de ' + r.devices + ' aparelho(s) receberam.'); $('#avM').value = '';
  },
  admSec: el => { UI.adm.sec = el.dataset.v; render(); const c = document.querySelector('#main .admnav'); if (c && window.innerWidth < 760) c.nextElementSibling && c.nextElementSibling.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  auditMore: () => { UI.adm.lim += 100; render(); },
  setting: async el => { const k = el.dataset.k, to = !S.settings[k];
    const a = await ask({ title: 'Alterar regra', html: '<p>' + (k === 'mtbAsGame' ? 'Contabilização do match tie-break no saldo de games' : 'Antecipações e adiamentos entre meses') + ': <b>' + (to ? 'ativar' : 'desativar') + '</b>.</p>' + (L.started(S) ? '<p>A competição já começou: a classificação será recalculada integralmente.</p>' : ''), ok: 'Alterar', danger: L.started(S), reason: L.started(S) ? 'req' : 'opt', check: L.started(S) ? 'Confirmo a alteração de regra com impacto na classificação' : null });
    if (a) op(L.updateSettings(S, { [k]: to }, a.reason), 'Configuração alterada.'); },
  runTests: () => { UI.adm.tests = TT.run(); render(); toast(UI.adm.tests.passed + ' de ' + UI.adm.tests.total + ' testes aprovados.'); },
  backup: async () => { const b = L.exportBackup(S), d = new Date(), name = 'LTC_2027_Backup_' + d.getFullYear() + L.pad(d.getMonth() + 1) + L.pad(d.getDate()) + '_' + L.pad(d.getHours()) + L.pad(d.getMinutes()) + (MODE === 'demo' ? '_DEMO' : '') + '.json';
    if (await download(name, JSON.stringify(b, null, 1), 'Backup')) { if (MODE !== 'demo') { S.meta.lastBackup = new Date().toISOString(); save(); render(); } } },
  import: () => { if (MODE === 'demo') { toast('Saia do modo demonstração para importar um backup na base oficial.', true); return; } $('#fileIn').value = ''; $('#fileIn').click(); },
  demo: () => { const { D, today } = buildDemo(); OFFICIAL = { S, MODE, TODAY }; S = D; MODE = 'demo'; TODAY = today; UI.res.month = null; toast('Modo demonstração ativado.'); location.hash = 'dashboard'; render(); },
  demoExit: () => { if (!OFFICIAL) return; S = OFFICIAL.S; MODE = OFFICIAL.MODE; TODAY = OFFICIAL.TODAY; OFFICIAL = null; UI.res.month = null; UI.rk.open = {}; toast('Base oficial restaurada.'); render(); },
  endSeason: async el => { const c = el.dataset.cls, p = L.seasonPendencies(S, c, TODAY), has = p.pendingMatches.length || p.ties.length;
    const a = await ask({ title: 'Encerrar temporada · Classe ' + c, html: (has ? '<div class="err">Pendências: <b>' + p.pendingMatches.length + '</b> partidas sem resultado' + (p.pendingMatches.length ? ' (' + p.pendingMatches.slice(0, 12).map(m => m.code).join(', ') + (p.pendingMatches.length > 12 ? '…' : '') + ')' : '') + ' e <b>' + p.ties.length + '</b> empates não resolvidos.</div>' : '<div class="okb">Sem pendências.</div>') + '<p>Novos lançamentos serão bloqueados. A classificação final, o relatório completo e o backup final ficam disponíveis.</p>', ok: 'Encerrar temporada', danger: true, reason: 'req', check: has ? 'Estou ciente das pendências e confirmo o encerramento' : 'Confirmo o encerramento da temporada' });
    if (a) op(L.closeSeason(S, c, a.reason, true), 'Temporada da Classe ' + c + ' encerrada.'); },
  reopenSeason: async el => { const c = el.dataset.cls; const a = await ask({ title: 'Reabrir temporada · Classe ' + c, ok: 'Reabrir', reason: 'req' }); if (a) op(L.reopenSeason(S, c, a.reason), 'Temporada reaberta.'); },
  expRes: el => { const c = C(), f = UI.res.h, all = el.dataset.v === 'all';
    const filt = all ? null : (m => (f.month === 'all' || m.month === +f.month) && (f.round === 'all' || m.round === +f.round) && (!f.player || m.hId === f.player || m.aId === f.player) && qMatch(m, f.q) && (f.type === 'all' || (f.type === 'wo' ? m.result.type === 'wo' : f.type === '21' ? !!m.result.tb : f.type === '20' ? m.result.type === 'played' && !m.result.tb : m.result.type === 'played')) && (f.pm === undefined || f.pm === 'all' || L.playedMonthOf(m.result) === +f.pm));
    xl(R.results(S, c, filt, all ? 'Temporada acumulada' : 'Filtros aplicados' + (f.month !== 'all' ? ' — ' + MONTHS[f.month].name : '')), 'LTC_2027_Resultados_' + c + '_' + (all ? 'Acumulado' : f.month !== 'all' ? MONTHS[f.month].file : 'Filtrado')); },
  expCal: () => { const c = C(), f = UI.cal, fl = calFiltered().sort((a, b) => a.n - b.n), mi = f.month !== 'all' ? +f.month : L.refMonth(TODAY), rd = f.round !== 'all' ? +f.round : null;
    modal({ title: 'Exportar calendário · Classe ' + c, body: '<div class="list">' +
      calOpt('Calendário completo', '378 partidas da Classe ' + c, 'data-v="all"') + calOpt('Conforme filtros aplicados', fl.length + ' partidas', 'data-v="f"') +
      calOpt('Calendário mensal — ' + MONTHS[mi].name, '42 partidas', 'data-v="m" data-m="' + mi + '"') + calOpt('Calendário por rodada', rd ? 'Rodada ' + L.pad(rd) + ' (14 partidas)' : 'todas as rodadas, ordenadas por rodada', 'data-v="r" data-r="' + (rd || '') + '"') +
      '</div><p class="sub">Excel: nº do jogo, mandante e visitante, com as cores dos meses. PDF: mesmo visual do calendário, com placar, vencedor e pontos.</p>' }); },
  xcal: el => { const c = C(), v = el.dataset.v; let list = null, per = 'Temporada completa', name = 'LTC_2027_Calendario_' + c, title = 'Calendário';
    if (v === 'f') { list = calFiltered().sort((a, b) => a.n - b.n); per = 'Filtros aplicados'; name += '_Filtrado'; }
    if (v === 'm') { const mi = +el.dataset.m; list = L.allMatches(S, c).filter(m => m.month === mi); per = MONTHS[mi].name + '/2027'; name += '_' + MONTHS[mi].file; title = 'Calendário mensal'; }
    if (v === 'r') { const r = +el.dataset.r; list = L.allMatches(S, c).filter(m => !r || m.round === r).sort((a, b) => a.round - b.round || a.n - b.n); per = r ? 'Rodada ' + L.pad(r) : 'Por rodada'; name += r ? '_Rodada_' + L.pad(r) : '_Por_Rodada'; title = 'Calendário por rodada'; }
    closeTop(); if (el.dataset.fmt === 'p') { const ms = list || L.allMatches(S, c); pdfOut(A => R.gamesPDF(S, c, ms, A, title + ' · Classe ' + c, per), name); } else xl(R.calendar(S, c, list, per, TODAY, title), name); },
  expPlayer: el => { const p = L.playerById(S, el.dataset.id), base = 'LTC_2027_Calendario_' + p.cls + '_' + L.norm(p.display).replace(/[^a-z0-9]+/g, '_');
    exportChoice('Calendário individual · ' + p.display, '27 partidas programadas para ' + h(p.name) + '.', () => xl(R.playerCal(S, p.cls, p.id, TODAY), base),
      () => pdfOut(A => R.gamesPDF(S, p.cls, L.playerMatches(S, p.cls, p.id), A, 'Calendário individual · ' + p.display, 'Classe ' + p.cls + ' · Temporada 2027'), base)); },
  exp: el => { const k = el.dataset.k, c = C(), per = periodObj();
    const map = { players: () => xl(R.players(S), 'LTC_2027_Inscritos'), draw: () => xl(R.draw(S, c), 'LTC_2027_Sorteio_' + c), monthly: () => xl(R.monthly(S, c, TODAY), 'LTC_2027_Controle_Mensal_' + c),
      rank: () => rankExport(c, per), balance: () => xl(R.balance(S, c), 'LTC_2027_Equilibrio_Mandos_' + c),
      full: () => xl(R.fullReport(S, TODAY), 'LTC_2027_Relatorio_Completo' + (MODE === 'demo' ? '_DEMO' : '')) };
    ['A', 'B'].forEach(x => { map['rank' + x] = () => rankExport(x, { mode: 'season' });
      map['calpdf' + x] = () => pdfOut(A => R.gamesPDF(S, x, null, A, 'Calendário · Classe ' + x, 'Temporada completa'), 'LTC_2027_Calendario_' + x); map['res' + x] = () => xl(R.results(S, x), 'LTC_2027_Resultados_' + x + '_Acumulado');
      map['cal' + x] = () => xl(R.calendar(S, x, null, null, TODAY), 'LTC_2027_Calendario_' + x); map['draw' + x] = () => xl(R.draw(S, x), 'LTC_2027_Sorteio_' + x); map['monthly' + x] = () => xl(R.monthly(S, x, TODAY), 'LTC_2027_Controle_Mensal_' + x); map['bal' + x] = () => xl(R.balance(S, x), 'LTC_2027_Equilibrio_Mandos_' + x); });
    (map[k] || (() => {}))(); },
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
  const fn = ACT[el.dataset.act]; if (!fn) return;
  if (RO && ADMIN_ONLY.includes(el.dataset.act)) { toast('Função restrita ao administrador.', true); return; }
  const mutating = !['pushOn', 'pushOff', 'pushTest', 'sendNotice', 'cls', 'dscope', 'dbump', 'player', 'match', 'calMode', 'calSort', 'calMonth', 'calVac', 'resTab', 'mcell', 'rkFull', 'rkRow', 'admSec', 'auditMore', 'runTests', 'backup', 'demo', 'demoExit', 'exp', 'expRes', 'expCal', 'xcal', 'expPlayer', 'import'].includes(el.dataset.act);
  if (mutating && MODE === 'loading') { toast('Aguarde o carregamento da base salva.', true); return; }
  if (mutating && RO && !(el.dataset.act === 'result' && canLaunch(L.match(S, el.dataset.cls, +el.dataset.n)))) { toast(isPlayer() ? 'Você só pode lançar resultados dos seus jogos como mandante que ainda não têm placar.' : 'Visualização somente leitura.', true); return; }
  e.preventDefault(); fn(el, e);
});
// filtros: data-f="caminho.no.UI"
let fTimer = null;
function setPath(path, v) { const ks = path.split('.'); let o = UI; ks.slice(0, -1).forEach(k => { o = o[k]; }); o[ks[ks.length - 1]] = v; }
document.addEventListener('input', e => { const el = e.target.closest('[data-f]'); if (!el || el.closest('.ov')) return; setPath(el.dataset.f, el.value); if (el.dataset.f === 'res.month') UI.res.month = el.value === 'late' ? 'late' : +el.value;
  clearTimeout(fTimer); fTimer = setTimeout(render, el.tagName === 'INPUT' && el.type !== 'date' ? 220 : 0); });
$('#fileIn').addEventListener('change', async e => {
  const f = e.target.files[0]; if (!f) return; let obj;
  try { obj = JSON.parse(await f.text()); } catch (err) { toast('Arquivo inválido: não é um JSON.', true); return; }
  const v = L.validateBackup(obj);
  if (!v.ok) { modal({ title: 'Backup inválido', body: '<div class="err">O arquivo não foi importado. Nenhum dado foi alterado.</div><div class="list">' + v.errors.map(x => '<div class="li">' + h(x) + '</div>').join('') + '</div>' }); return; }
  const d = obj.data, nr = c => Object.keys(d.results[c]).length;
  const a = await ask({ title: 'Restaurar backup', html: '<div class="okb">Arquivo validado integralmente.</div><div class="prev"><div>Exportado em<b>' + fmtTs(obj.exportedAt) + '</b></div><div>Jogadores<b>' + d.players.length + '</b></div><div>Resultados A/B<b>' + nr('A') + ' / ' + nr('B') + '</b></div><div>Histórico<b>' + d.audit.length + '</b></div></div><p>A base atual será <b>substituída integralmente</b>. Recomenda-se exportar a base atual antes.</p>',
    ok: 'Substituir base', danger: true, check: 'Confirmo a substituição integral da base atual', extra: '<button class="btn" data-act="backup" style="margin-right:auto">' + ic('dl') + 'Exportar base atual</button>' });
  if (!a) return; const r = L.restoreBackup(obj); if (!r.ok) { toast(r.error, true); return; }
  const acc = {}; S.players.forEach(p => { acc[p.id] = p.access; }); S = r.state; S.players.forEach(p => { if (acc[p.id] !== undefined) p.access = acc[p.id]; }); save(); toast('Backup restaurado.'); render();
});
function route() { const k = (location.hash || '#dashboard').slice(1); UI.tab = TABS.some(t => t[0] === k) || k === 'administracao' ? k : 'dashboard'; render(); window.scrollTo(0, 0); }
window.addEventListener('hashchange', () => { while (MODALS.length) closeTop(); route(); });
UI.tab = (location.hash || '#dashboard').slice(1); if (!TABS.some(t => t[0] === UI.tab) && UI.tab !== 'administracao') UI.tab = 'dashboard';
boot();
}
