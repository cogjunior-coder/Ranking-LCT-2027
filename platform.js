// Adaptador de plataforma: substitui os recursos do artefato do Claude
// (banco de dados, usuário e downloads) por Supabase + navegador.
// O restante do app (logic.js, app.js etc.) não precisa saber da diferença.
(function () {
  'use strict';
  var cfg = window.LTC_CONFIG || {};
  var configured = !!(cfg.supabaseUrl && cfg.supabaseAnonKey &&
    cfg.supabaseUrl.indexOf('SEU-PROJETO') < 0 && cfg.supabaseAnonKey.indexOf('COLE-AQUI') < 0);
  var sb = null;
  if (configured && window.supabase && typeof window.supabase.createClient === 'function') {
    sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
  } else if (!configured) {
    console.warn('[LTC] Supabase não configurado (config.js). O app roda sem persistência.');
  } else {
    console.error('[LTC] Biblioteca do Supabase não carregou.');
  }
  window.LTC_SB = sb;

  var TABLE = 'ltc_docs', ADMINS = 'ltc_admins';

  // converte erros do Supabase nos códigos que o app já trata
  function fail(e) {
    var x = new Error((e && e.message) || String(e));
    var c = e && e.code, st = e && e.status;
    if (c === '42501' || st === 401 || st === 403 || /row-level security|permission denied/i.test(x.message)) x.code = 'invalid_argument';
    else if (!c || e.name === 'TypeError' || /fetch|network|Failed to/i.test(x.message)) x.code = 'unavailable';
    else x.code = String(c);
    return x;
  }

  var db = {
    collection: function (name) {
      return {
        get: async function () {
          var rows = [], step = 1000;
          for (var from = 0; ; from += step) {
            var r = await sb.from(TABLE).select('id,data').like('id', name + '/%').order('id').range(from, from + step - 1);
            if (r.error) throw fail(r.error);
            rows = rows.concat(r.data || []);
            if (!r.data || r.data.length < step) break;
          }
          return { docs: rows.map(function (row) {
            return { id: row.id.slice(name.length + 1), data: function () { return row.data; } };
          }) };
        }
      };
    },
    doc: function (path) {
      return {
        set: async function (body) {
          var r = await sb.from(TABLE).upsert({ id: path, data: body, updated_at: new Date().toISOString() });
          if (r.error) throw fail(r.error);
        },
        delete: async function () {
          var r = await sb.from(TABLE).delete().eq('id', path);
          if (r.error) throw fail(r.error);
        }
      };
    }
  };

  async function session() {
    if (!sb) return null;
    try { var r = await sb.auth.getSession(); return (r.data && r.data.session) || null; } catch (e) { return null; }
  }
  var adminCache = null;
  async function isAdmin() {
    if (adminCache !== null) return adminCache;
    var s = await session();
    if (!s) return (adminCache = false);
    var r = await sb.from(ADMINS).select('user_id').eq('user_id', s.user.id).maybeSingle();
    adminCache = !r.error && !!r.data;
    return adminCache;
  }
  var user = { isOwner: isAdmin };

  var MIME = { json: 'application/json', pdf: 'application/pdf', csv: 'text/csv',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };
  var downloads = {
    save: async function (o) {
      var ext = String(o.filename).split('.').pop().toLowerCase();
      var blob = o.data instanceof Blob ? o.data : new Blob([o.data], { type: MIME[ext] || 'application/octet-stream' });
      var url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = o.filename; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    }
  };

  window.claude = {
    use: async function (n) {
      if (n === 'downloads') return downloads;
      if (!sb) return null;
      if (n === 'db') return db;
      if (n === 'user') return user;
      return null;
    }
  };

  // ───────── botão Entrar / Sair (administrador) ─────────
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function loginModal() {
    var ov = document.createElement('div'); ov.className = 'ov';
    ov.innerHTML = '<div class="dlg" role="dialog" aria-modal="true" aria-label="Entrar"><header><h3>Entrar como administrador</h3></header>' +
      '<div class="bd"><form id="lgF"><label class="f"><span>E-mail</span><input type="email" id="lgE" autocomplete="username" required></label>' +
      '<label class="f"><span>Senha</span><input type="password" id="lgP" autocomplete="current-password" required></label><div id="lgErr"></div></form>' +
      '<p style="font-size:13px;margin-top:8px;opacity:.75">Visitantes não precisam entrar: a consulta é livre, em modo somente leitura.</p></div>' +
      '<footer><button class="btn" type="button" id="lgX">Cancelar</button><button class="btn pri" type="submit" form="lgF" id="lgOk">Entrar</button></footer></div>';
    document.getElementById('modals').appendChild(ov);
    var close = function () { ov.remove(); };
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    ov.querySelector('#lgX').onclick = close;
    ov.querySelector('#lgF').onsubmit = async function (e) {
      e.preventDefault();
      var btn = ov.querySelector('#lgOk'); btn.disabled = true; btn.textContent = 'Entrando…';
      var r = await sb.auth.signInWithPassword({ email: ov.querySelector('#lgE').value.trim(), password: ov.querySelector('#lgP').value });
      if (r.error) {
        ov.querySelector('#lgErr').innerHTML = '<div class="err">' + esc(/invalid/i.test(r.error.message) ? 'E-mail ou senha incorretos.' : r.error.message) + '</div>';
        btn.disabled = false; btn.textContent = 'Entrar'; return;
      }
      location.reload();
    };
    setTimeout(function () { ov.querySelector('#lgE').focus(); }, 30);
  }
  async function setupAuthButton() {
    var b = document.getElementById('authBtn'); if (!b) return;
    if (!sb) { b.textContent = 'Sem banco'; b.title = 'Preencha o config.js com os dados do Supabase'; b.disabled = true; return; }
    var s = await session();
    if (s) {
      var adm = await isAdmin();
      b.textContent = 'Sair';
      b.title = 'Conectado como ' + s.user.email + (adm ? ' (administrador)' : ' — sem permissão de administrador');
      b.onclick = async function () { await sb.auth.signOut(); location.reload(); };
    } else {
      b.textContent = 'Entrar'; b.title = 'Entrar como administrador';
      b.onclick = loginModal;
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setupAuthButton); else setupAuthButton();
})();
