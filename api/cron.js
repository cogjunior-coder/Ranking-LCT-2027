// GET /api/cron — chamado pelo Vercel todo dia por volta das 8h (horário de Brasília).
//   Dia 1:  classificação ao fim do mês anterior + jogos do novo mês (para cada jogador com notificações ativadas)
//   Dia 20: lembrete dos jogos do mês que ainda estão sem placar
const { L, json, admin, loadState, linkedPeople, subsFor, once, send, name, today } = require('./_lib');

function monthIdx(d) { const y = +d.slice(0, 4), mo = +d.slice(5, 7); return y === 2027 && mo >= 3 && mo <= 11 ? mo - 3 : null; }
const jogos = n => n === 1 ? '1 jogo' : n + ' jogos';
const mes = i => L.MONTHS[i].name.toLowerCase();
const list = (S, ms, pid) => ms.map(m => m.code + ' × ' + name(S, m.hId === pid ? m.aId : m.hId) + (m.hId === pid ? ' (casa)' : ' (fora)')).join(' · ');

module.exports = async (req, res) => {
  const secret = process.env.CRON_SECRET;
  if (secret && (req.headers.authorization || '') !== 'Bearer ' + secret) return json(res, 401, { error: 'Não autorizado.' });
  try {
    const d = (req.query && /^2027-\d\d-\d\d$/.test(req.query.data || '') && secret) ? req.query.data : today(); // ?data= só para teste manual
    const day = +d.slice(8, 10), ym = d.slice(0, 7), mi = monthIdx(d);
    const prev = mi !== null ? mi - 1 : (ym === '2027-12' ? 8 : -1);
    if (day !== 1 && day !== 20) return json(res, 200, { data: d, nada: 'Hoje não é dia 1 nem dia 20.' });

    const db = admin(); const S = await loadState(db);
    const ppl = await linkedPeople(db); const subs = await subsFor(db, ppl.map(p => p.user_id));
    const byUser = {}; subs.forEach(s => { (byUser[s.user_id] = byUser[s.user_id] || []).push(s); });
    const st = {};
    ['A', 'B'].forEach(c => { if (prev >= 0 && ['publicado', 'encerrada'].includes(S.classes[c].status)) st[c] = L.standings(S, c, { mode: 'upto', m: prev }); });
    const out = { data: d, classificacao: 0, jogos: 0, lembretes: 0 };

    for (const p of ppl) {
      const mine = byUser[p.user_id]; if (!mine) continue;
      const pl = L.playerById(S, p.player_id); if (!pl || pl.status !== 'ativo') continue;
      const c = pl.cls; const pub = S.classes[c].status === 'publicado' || S.classes[c].status === 'encerrada';
      if (!pub) continue;
      const all = L.allMatches(S, c).filter(m => !m.vacant && (m.hId === pl.id || m.aId === pl.id));

      if (day === 1) {
        const s = st[c];
        const played = s && s.rows.some(r => r.j > 0);
        if (s && played && await once(db, 'classif:' + ym + ':' + p.user_id)) {
          const rows = s.rows, me = rows.find(r => r.player && r.player.id === pl.id), lead = rows[0];
          if (me) {
            const n = rows.length, mp = mes(prev);
            let t = me.pos === 1 ? 'Você lidera a Classe ' + c + ' ao fim de ' + mp + ', com ' + me.pts + ' pts.'
              : 'Você fechou ' + mp + ' em ' + me.pos + 'º na Classe ' + c + ', com ' + me.pts + ' pts. Líder: ' + lead.name + ' (' + lead.pts + ').';
            if (c === 'B' && me.pos <= 4) t += ' Zona de subida para a A.';
            if (c === 'A' && me.pos > n - 4) t += ' Zona de queda.';
            out.classificacao += await send(db, mine, { title: (prev === 8 ? 'Classificação final de 2027' : 'Classificação de ' + mes(prev)), body: t, url: '/#classificacao', tag: 'classif-' + ym });
          }
        }
        if (mi !== null && await once(db, 'jogos:' + ym + ':' + p.user_id)) {
          const now = all.filter(m => m.month === mi), late = all.filter(m => m.month < mi && !m.result).length;
          const t = (now.length ? list(S, now, pl.id) : 'Você não tem jogos neste mês (folga).') + (late ? ' · ' + (late === 1 ? 'Ainda falta 1 jogo' : 'Ainda faltam ' + late + ' jogos') + ' de meses anteriores.' : '');
          out.jogos += await send(db, mine, { title: 'Seus jogos de ' + mes(mi), body: t, url: '/#resultados', tag: 'jogos-' + ym });
        }
      }

      if (day === 20 && mi !== null) {
        const pend = all.filter(m => m.month === mi && !m.result);
        if (pend.length && await once(db, 'lembrete:' + ym + ':' + p.user_id)) {
          const fim = L.MONTHS[mi].end.slice(8, 10);
          out.lembretes += await send(db, mine, { title: (pend.length === 1 ? 'Falta ' : 'Faltam ') + jogos(pend.length) + ' de ' + mes(mi), body: list(S, pend, pl.id) + '. O mês termina dia ' + fim + '.', url: '/#resultados', tag: 'lembrete-' + ym });
        }
      }
    }
    json(res, 200, out);
  } catch (e) { json(res, e.status || 500, { error: e.message }); }
};
