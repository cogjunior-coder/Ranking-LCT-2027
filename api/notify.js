// POST /api/notify — chamado pelo site (com o login da pessoa)
//   {type:'result', cls, n}  → avisa os jogadores da partida (menos quem lançou)
//   {type:'aviso', title, text, to:'todos'|'A'|'B'} → aviso do administrador
//   {type:'teste'} → notificação de teste para os aparelhos de quem chamou
const { L, json, body, admin, caller, loadState, linkedPeople, subsFor, allSubs, once, send, name } = require('./_lib');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return json(res, 405, { error: 'Use POST.' });
  try {
    const db = admin(); const me = await caller(db, req);
    if (!me) return json(res, 401, { error: 'Faça login para continuar.' });
    const b = body(req);

    if (b.type === 'teste') {
      const n = await send(db, await subsFor(db, [me.id]), { title: 'Notificações ativadas', body: 'Você vai receber neste aparelho os avisos do Ranking de Tênis LTC 2027.', url: '/#dashboard', tag: 'teste' });
      return json(res, 200, { sent: n });
    }

    if (b.type === 'aviso') {
      if (!me.isAdmin) return json(res, 403, { error: 'Somente o administrador envia avisos.' });
      const title = String(b.title || 'Aviso do Ranking LTC').trim().slice(0, 60) || 'Aviso do Ranking LTC';
      const text = String(b.text || '').trim().slice(0, 240);
      if (!text) return json(res, 400, { error: 'Escreva a mensagem do aviso.' });
      let subs;
      if (b.to === 'A' || b.to === 'B') {
        const ppl = (await linkedPeople(db)).filter(p => p.cls === b.to);
        subs = await subsFor(db, ppl.map(p => p.user_id));
      } else subs = await allSubs(db);
      const n = await send(db, subs, { title, body: text, url: '/#dashboard', tag: 'aviso-' + Date.now() });
      return json(res, 200, { sent: n, devices: subs.length });
    }

    if (b.type === 'result') {
      const cls = b.cls === 'A' || b.cls === 'B' ? b.cls : null, n = Math.floor(+b.n);
      if (!cls || !(n >= 1 && n <= 378)) return json(res, 400, { error: 'Partida inválida.' });
      const S = await loadState(db); const m = L.match(S, cls, n);
      if (!m || m.vacant || !m.result) return json(res, 404, { error: 'Partida sem resultado.' });
      const pids = [m.hId, m.aId];
      if (!me.isAdmin && !pids.includes(me.playerId)) return json(res, 403, { error: 'Sem permissão.' });
      const r = m.result;
      if (!(await once(db, 'resultado:' + cls + ':' + n + ':' + (r.updatedAt || r.createdAt)))) return json(res, 200, { sent: 0, repeated: true });
      const edited = !!(r.createdAt && r.updatedAt && Math.abs(Date.parse(r.updatedAt) - Date.parse(r.createdAt)) > 2000);
      const byHome = !edited && r.by && r.by.role === 'mandante';
      const targets = pids.filter(pid => pid && pid !== me.playerId);
      const ppl = (await linkedPeople(db)).filter(p => targets.includes(p.player_id));
      const H = name(S, m.hId), A = name(S, m.aId), W = name(S, r.winnerId);
      const title = (edited ? 'Resultado corrigido · ' : 'Resultado lançado · ') + m.code;
      const dot = t => /\.$/.test(t) ? t : t + '.';
      const text = (r.type === 'wo' ? 'W.O. — vitória de ' + dot(W) + ' ' + H + ' × ' + dot(A) : H + ' × ' + A + ': ' + L.scoreText(r) + ' — vitória de ' + dot(W)) +
        (byHome ? ' Lançado pelo mandante; se houver erro, avise o administrador.' : edited ? ' Correção feita pelo administrador.' : '');
      const sent = await send(db, await subsFor(db, ppl.map(p => p.user_id)), { title, body: text, url: '/#calendario', tag: 'res-' + m.code });
      return json(res, 200, { sent });
    }

    return json(res, 400, { error: 'Tipo de notificação desconhecido.' });
  } catch (e) { json(res, e.status || 500, { error: e.message }); }
};
