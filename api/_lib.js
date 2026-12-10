// Funções compartilhadas pelas rotas /api (servidor do Vercel). Arquivos com "_" não viram endereço público.
const L = require('../logic.js');
const webpush = require('web-push');
const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://xgoxawjhjqlrvygdwzvs.supabase.co';
const SITE = 'https://ranking-lct2027.vercel.app';

function fail(status, message) { const e = new Error(message); e.status = status; return e; }
function json(res, status, obj) { res.statusCode = status; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(obj)); }
function body(req) { const b = req.body; if (!b) return {}; if (typeof b === 'string') { try { return JSON.parse(b); } catch (e) { return {}; } } return b; }

// cliente com a chave secreta (só no servidor)
function admin() {
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw fail(500, 'Configure a variável SUPABASE_SECRET_KEY no Vercel (Settings → Environment Variables).');
  return createClient(SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

// chaves VAPID: geradas no primeiro uso e guardadas no banco (tabela sem acesso público)
let VAPID = null;
async function vapid(db) {
  if (VAPID) return VAPID;
  let r = await db.from('ltc_push_keys').select('public_key,private_key').eq('id', 1).maybeSingle();
  if (r.error) throw fail(500, 'Banco sem a tabela de notificações: rode o supabase_notificacoes.sql. (' + r.error.message + ')');
  if (!r.data) {
    const k = webpush.generateVAPIDKeys();
    const ins = await db.from('ltc_push_keys').insert({ id: 1, public_key: k.publicKey, private_key: k.privateKey });
    if (ins.error && ins.error.code !== '23505') throw fail(500, ins.error.message);
    r = await db.from('ltc_push_keys').select('public_key,private_key').eq('id', 1).maybeSingle();
    if (r.error || !r.data) throw fail(500, 'Não foi possível criar as chaves de notificação.');
  }
  VAPID = r.data;
  return VAPID;
}

// quem está chamando (token de login do site)
async function caller(db, req) {
  const h = req.headers.authorization || req.headers.Authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (!token) return null;
  const u = await db.auth.getUser(token);
  if (u.error || !u.data || !u.data.user) return null;
  const id = u.data.user.id;
  const [a, p] = await Promise.all([
    db.from('ltc_admins').select('user_id').eq('user_id', id).maybeSingle(),
    db.from('ltc_people').select('player_id,cls,name').eq('user_id', id).maybeSingle()
  ]);
  return { id, isAdmin: !!(a.data), playerId: p.data ? p.data.player_id : null, cls: p.data ? p.data.cls : null };
}

// estado do ranking a partir dos documentos (mesma lógica do site)
async function loadState(db) {
  const map = {}; const step = 500;
  for (let from = 0; ; from += step) {
    const r = await db.from('ltc_docs').select('id,data').like('id', 'ltc/%').order('id').range(from, from + step - 1);
    if (r.error) throw fail(500, r.error.message);
    (r.data || []).forEach(row => { map[row.id.slice(4)] = row.data; });
    if (!r.data || r.data.length < step) break;
  }
  return L.fromDocs(map) || L.newState();
}
async function linkedPeople(db) {
  const r = await db.from('ltc_people').select('player_id,cls,name,user_id').not('user_id', 'is', null);
  if (r.error) throw fail(500, r.error.message);
  return r.data || [];
}
async function subsFor(db, userIds) {
  const ids = [...new Set(userIds.filter(Boolean))];
  if (!ids.length) return [];
  const r = await db.from('ltc_push_subs').select('endpoint,user_id,p256dh,auth').in('user_id', ids);
  if (r.error) throw fail(500, r.error.message);
  return r.data || [];
}
async function allSubs(db) {
  const r = await db.from('ltc_push_subs').select('endpoint,user_id,p256dh,auth');
  if (r.error) throw fail(500, r.error.message);
  return r.data || [];
}
// registra um envio; devolve false se já foi feito (evita repetir)
async function once(db, key) {
  const r = await db.from('ltc_push_log').insert({ key });
  if (r.error) { if (r.error.code === '23505') return false; throw fail(500, r.error.message); }
  return true;
}
// envia; remove aparelhos que não aceitam mais (desinstalados ou permissão retirada)
async function send(db, subs, payload) {
  if (!subs.length) return 0;
  const k = await vapid(db);
  webpush.setVapidDetails(SITE, k.public_key, k.private_key);
  const text = JSON.stringify(payload); let ok = 0; const dead = [];
  for (let i = 0; i < subs.length; i += 10) {
    await Promise.all(subs.slice(i, i + 10).map(async s => {
      try { await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, text, { TTL: 86400 }); ok++; }
      catch (e) { if (e && (e.statusCode === 404 || e.statusCode === 410)) dead.push(s.endpoint); else console.error('push', e && e.statusCode, e && e.body); }
    }));
  }
  if (dead.length) await db.from('ltc_push_subs').delete().in('endpoint', dead);
  return ok;
}
const name = (S, id) => { const p = L.playerById(S, id); return p ? p.display : 'Bye'; };
// data de hoje em Porto Alegre (AAAA-MM-DD)
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });

module.exports = { L, SITE, fail, json, body, admin, vapid, caller, loadState, linkedPeople, subsFor, allSubs, once, send, name, today };
