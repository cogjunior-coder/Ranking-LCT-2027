// Adaptador de plataforma: liga o app ao Supabase (banco, login, contas de jogadores e downloads).
// O restante do app (logic.js, app.js etc.) usa a mesma interface do artefato original.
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

  var TABLE = 'ltc_docs', ADMINS = 'ltc_admins', PEOPLE = 'ltc_people';

  // converte erros do Supabase nos códigos que o app já trata
  function fail(e) {
    var x = new Error((e && e.message) || String(e));
    var c = e && e.code, st = e && e.status;
    if (c === '42501' || st === 401 || st === 403 || /row-level security|permission denied/i.test(x.message)) x.code = 'invalid_argument';
    else if (c === '23505') x.code = 'conflict';
    else if (!c || e.name === 'TypeError' || /fetch|network|Failed to/i.test(x.message)) x.code = 'unavailable';
    else x.code = String(c);
    x.detail = e && (e.details || e.hint || '');
    console.error('[LTC]', c || '', x.message, x.detail || '');
    return x;
  }
  function conflict() { var x = new Error('Documento alterado por outro usuário.'); x.code = 'conflict'; return x; }

  // ───────── documentos com controle de versão (rev) ─────────
  var REV = {}; // id completo (ltc/xxx) → versão conhecida
  var db = {
    collection: function (name) {
      return {
        // ids: lista opcional de ids curtos (sem "ltc/") para buscar só alguns documentos
        get: async function (ids) {
          var rows = [], step = 500;
          for (var from = 0; ; from += step) {
            var q = sb.from(TABLE).select('id,data,rev');
            q = ids ? q.in('id', ids.map(function (k) { return name + '/' + k; })) : q.like('id', name + '/%');
            var r = await q.order('id').range(from, from + step - 1);
            if (r.error) throw fail(r.error);
            rows = rows.concat(r.data || []);
            if (!r.data || r.data.length < step) break;
          }
          rows.forEach(function (row) { REV[row.id] = row.rev || 0; });
          return { docs: rows.map(function (row) {
            return { id: row.id.slice(name.length + 1), data: function () { return row.data; } };
          }) };
        }
      };
    },
    doc: function (path) {
      return {
        set: async function (body) {
          var now = new Date().toISOString();
          if (REV[path] === undefined) {
            var ins = await sb.from(TABLE).insert({ id: path, data: body, rev: 1, updated_at: now });
            if (ins.error) { if (ins.error.code === '23505') throw conflict(); throw fail(ins.error); }
            REV[path] = 1; return;
          }
          var cur = REV[path];
          var up = await sb.from(TABLE).update({ data: body, rev: cur + 1, updated_at: now }).eq('id', path).eq('rev', cur).select('rev');
          if (up.error) throw fail(up.error);
          if (!up.data || !up.data.length) throw conflict();
          REV[path] = up.data[0].rev;
        },
        delete: async function () {
          var r = await sb.from(TABLE).delete().eq('id', path);
          if (r.error) throw fail(r.error);
          delete REV[path];
        }
      };
    },
    // versões atuais no banco (leve: só id e rev) — usado para atualizar a tela quando outro usuário grava
    revs: async function (name) {
      var r = await sb.from(TABLE).select('id,rev').like('id', name + '/%');
      if (r.error) throw fail(r.error);
      var o = {}; (r.data || []).forEach(function (row) { o[row.id.slice(name.length + 1)] = row.rev || 0; });
      return o;
    },
    known: function (name) {
      var o = {}; Object.keys(REV).forEach(function (k) { if (k.indexOf(name + '/') === 0) o[k.slice(name.length + 1)] = REV[k]; });
      return o;
    }
  };

  async function session() {
    if (!sb) return null;
    try { var r = await sb.auth.getSession(); return (r.data && r.data.session) || null; } catch (e) { return null; }
  }
  // papel do usuário: admin | player | unlinked | visitor (vínculo da conta feito no banco, conferindo e-mail + CPF)
  var profileCache = null;
  async function profile() {
    if (profileCache) return profileCache;
    var s = await session();
    if (!s) return (profileCache = { role: 'visitor' });
    var r = await sb.rpc('ltc_whoami');
    if (r.error) {
      // banco ainda sem a atualização de jogadores: cai para a checagem simples de administrador
      var a = await sb.from(ADMINS).select('user_id').eq('user_id', s.user.id).maybeSingle();
      return (profileCache = { role: !a.error && a.data ? 'admin' : 'unlinked', email: s.user.email, legacy: true });
    }
    profileCache = Object.assign({ email: s.user.email }, r.data || { role: 'unlinked' });
    return profileCache;
  }
  var user = {
    isOwner: async function () { return (await profile()).role === 'admin'; },
    profile: profile
  };

  // ───────── dados pessoais (tabela privada; só o administrador) ─────────
  var people = {
    list: async function () {
      var r = await sb.from(PEOPLE).select('player_id,cls,name,email,cpf,phone,user_id,linked_at');
      if (r.error) throw fail(r.error);
      return r.data || [];
    },
    upsert: async function (rows) {
      if (!rows.length) return;
      var r = await sb.from(PEOPLE).upsert(rows.map(function (x) { return Object.assign({}, x, { updated_at: new Date().toISOString() }); }), { onConflict: 'player_id' });
      if (r.error) throw fail(r.error);
    },
    remove: async function (ids) {
      if (!ids.length) return;
      var r = await sb.from(PEOPLE).delete().in('player_id', ids);
      if (r.error) throw fail(r.error);
    }
  };
  async function submitResult(cls, n, result) {
    var r = await sb.rpc('ltc_submit_result', { p_cls: cls, p_n: n, p_result: result });
    if (r.error) { var x = fail(r.error); x.userMessage = r.error.message; throw x; }
    return r.data;
  }

  // ───────── notificações no celular (Web Push) ─────────
  var PUSH = { reg: null, key: null, ready: null };
  function b64u(str) { var pad = '='.repeat((4 - str.length % 4) % 4); var b = (str + pad).replace(/-/g, '+').replace(/_/g, '/'); var raw = atob(b); var out = new Uint8Array(raw.length); for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i); return out; }
  var pushSupported = function () { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; };
  var isIOS = function () { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); };
  var isStandalone = function () { return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; };
  // registra o service worker e busca a chave antes do toque (no iPhone a inscrição precisa sair direto do toque)
  PUSH.ready = (async function () {
    if (!sb || !('serviceWorker' in navigator)) return;
    try { PUSH.reg = await navigator.serviceWorker.register('/sw.js'); } catch (e) { console.warn('[LTC] service worker', e); }
    try { var r = await fetch('/api/push-key', { cache: 'no-store' }); if (r.ok) PUSH.key = (await r.json()).publicKey || null; } catch (e) { /* sem servidor de notificações */ }
  })();
  async function pushStatus() {
    if (!sb) return 'unavailable';
    if (isIOS() && !isStandalone()) return 'needs-home';
    if (!pushSupported()) return 'unsupported';
    await PUSH.ready;
    if (!PUSH.key || !PUSH.reg) return 'unavailable';
    if (Notification.permission === 'denied') return 'denied';
    var sub = await PUSH.reg.pushManager.getSubscription();
    return sub && Notification.permission === 'granted' ? 'on' : 'off';
  }
  async function callNotify(payload) {
    var s = await session(); if (!s) return { error: 'Faça login.' };
    try {
      var r = await fetch('/api/notify', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + s.access_token }, body: JSON.stringify(payload) });
      var j = {}; try { j = await r.json(); } catch (e) { /* vazio */ }
      if (!r.ok) j.error = j.error || ('Erro ' + r.status);
      return j;
    } catch (e) { return { error: 'Sem conexão com o servidor de notificações.' }; }
  }
  async function pushEnable() {
    // nada de "await" antes do subscribe: o iPhone exige que ele venha direto do toque
    if (!PUSH.reg || !PUSH.key) throw new Error('Notificações indisponíveis no momento.');
    var sub = await PUSH.reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(PUSH.key) });
    var j = sub.toJSON(), s = await session();
    if (!s) throw new Error('Faça login.');
    var r = await sb.from('ltc_push_subs').upsert({ endpoint: j.endpoint, user_id: s.user.id, p256dh: j.keys.p256dh, auth: j.keys.auth, ua: navigator.userAgent.slice(0, 200) }, { onConflict: 'endpoint' });
    if (r.error) throw fail(r.error);
    callNotify({ type: 'teste' });
    return true;
  }
  async function pushDisable() {
    await PUSH.ready; if (!PUSH.reg) return;
    var sub = await PUSH.reg.pushManager.getSubscription();
    if (sub) { await sb.from('ltc_push_subs').delete().eq('endpoint', sub.endpoint); try { await sub.unsubscribe(); } catch (e) { /* já removida */ } }
  }
  window.LTC_PUSH = { status: pushStatus, enable: pushEnable, disable: pushDisable, notify: callNotify, ios: isIOS };
  window.LTC_API = { people: people, submitResult: submitResult, profile: profile, enabled: !!sb };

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

  // ───────── Entrar / Criar conta / Sair ─────────
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function digits(s) { return String(s || '').replace(/\D/g, ''); }
  function maskCPF(v) { var d = digits(v).slice(0, 11); return d.replace(/^(\d{3})(\d)/, '$1.$2').replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d)/, '.$1-$2'); }
  function authModal(startMode) {
    var mode = startMode || 'login';
    var ov = document.createElement('div'); ov.className = 'ov';
    document.getElementById('modals').appendChild(ov);
    var close = function () { ov.remove(); };
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    function draw() {
      var signup = mode === 'signup';
      ov.innerHTML = '<div class="dlg" role="dialog" aria-modal="true" aria-label="' + (signup ? 'Criar conta' : 'Entrar') + '"><header><h3>' + (signup ? 'Criar minha conta' : 'Entrar') + '</h3></header>' +
        '<div class="bd"><div class="tabs" role="tablist" style="margin-bottom:12px"><button type="button" role="tab" aria-selected="' + !signup + '" data-m="login">Entrar</button><button type="button" role="tab" aria-selected="' + signup + '" data-m="signup">Criar conta</button></div>' +
        '<form id="lgF">' +
        (signup ? '<p style="font-size:14px;margin:0 0 10px">Para criar a conta, use o <b>mesmo e-mail e CPF</b> informados na sua inscrição no ranking.</p>' : '') +
        '<label class="f"><span>E-mail</span><input type="email" id="lgE" autocomplete="username" required></label>' +
        (signup ? '<label class="f"><span>CPF</span><input id="lgC" inputmode="numeric" autocomplete="off" placeholder="000.000.000-00" required></label>' : '') +
        '<label class="f"><span>' + (signup ? 'Crie uma senha (mín. 8 caracteres)' : 'Senha') + '</span><input type="password" id="lgP" autocomplete="' + (signup ? 'new-password' : 'current-password') + '" minlength="' + (signup ? 8 : 1) + '" required></label>' +
        (signup ? '<label class="f"><span>Repita a senha</span><input type="password" id="lgP2" autocomplete="new-password" required></label>' : '') +
        '<div id="lgErr"></div></form>' +
        '<p style="font-size:13px;margin-top:8px;opacity:.75">' + (signup ? 'Esqueceu a senha depois? Fale com o administrador do ranking.' : 'Visitantes não precisam entrar: a consulta é livre. Jogadores inscritos entram para lançar os resultados dos seus jogos como mandante.') + '</p></div>' +
        '<footer><button class="btn" type="button" id="lgX">Cancelar</button><button class="btn pri" type="submit" form="lgF" id="lgOk">' + (signup ? 'Criar conta' : 'Entrar') + '</button></footer></div>';
      ov.querySelector('#lgX').onclick = close;
      Array.prototype.forEach.call(ov.querySelectorAll('[data-m]'), function (b) { b.onclick = function () { mode = b.getAttribute('data-m'); draw(); }; });
      var cpf = ov.querySelector('#lgC'); if (cpf) cpf.addEventListener('input', function () { cpf.value = maskCPF(cpf.value); });
      var err = function (m) { ov.querySelector('#lgErr').innerHTML = '<div class="err">' + esc(m) + '</div>'; };
      ov.querySelector('#lgF').onsubmit = async function (e) {
        e.preventDefault();
        var btn = ov.querySelector('#lgOk'), email = ov.querySelector('#lgE').value.trim().toLowerCase(), pw = ov.querySelector('#lgP').value;
        var busy = function (on, txt) { btn.disabled = on; btn.textContent = txt; };
        if (!signup) {
          busy(true, 'Entrando…');
          var r = await sb.auth.signInWithPassword({ email: email, password: pw });
          if (r.error) { err(/invalid/i.test(r.error.message) ? 'E-mail ou senha incorretos.' : r.error.message); busy(false, 'Entrar'); return; }
          location.reload(); return;
        }
        var c = digits(ov.querySelector('#lgC').value);
        if (c.length !== 11) { err('Informe o CPF completo (11 dígitos).'); return; }
        if (pw.length < 8) { err('A senha deve ter pelo menos 8 caracteres.'); return; }
        if (pw !== ov.querySelector('#lgP2').value) { err('As senhas não conferem.'); return; }
        busy(true, 'Conferindo inscrição…');
        var chk = await sb.rpc('ltc_signup_check', { p_email: email, p_cpf: c });
        if (chk.error) { err('Não foi possível conferir a inscrição agora. Tente novamente em instantes.'); busy(false, 'Criar conta'); return; }
        if (chk.data === 'nao_encontrado') { err('Não encontramos inscrição com este e-mail e CPF. Confira os dados ou fale com o administrador do ranking.'); busy(false, 'Criar conta'); return; }
        if (chk.data === 'ja_cadastrado') { err('Já existe uma conta para esta inscrição. Use “Entrar”. Se esqueceu a senha, fale com o administrador.'); busy(false, 'Criar conta'); return; }
        busy(true, 'Criando conta…');
        var su = await sb.auth.signUp({ email: email, password: pw, options: { data: { cpf: c } } });
        if (su.error) { err(/registered|exists/i.test(su.error.message) ? 'Este e-mail já tem conta. Use “Entrar”.' : /password/i.test(su.error.message) ? 'Senha fraca: use pelo menos 8 caracteres, misturando letras e números.' : su.error.message); busy(false, 'Criar conta'); return; }
        if (!su.data || !su.data.session) {
          ov.querySelector('.bd').innerHTML = '<div class="note">Conta criada. Enviamos um e-mail de confirmação para <b>' + esc(email) + '</b>: confirme e depois use “Entrar”.</div>';
          busy(true, 'Aguardando confirmação'); return;
        }
        location.reload();
      };
      setTimeout(function () { var f = ov.querySelector('#lgE'); if (f) f.focus(); }, 30);
    }
    draw();
  }
  async function setupAuthButton() {
    var b = document.getElementById('authBtn'); if (!b) return;
    if (!sb) { b.textContent = 'Sem banco'; b.title = 'Preencha o config.js com os dados do Supabase'; b.disabled = true; return; }
    var s = await session();
    if (s) {
      var p = await profile();
      b.textContent = 'Sair';
      b.title = 'Conectado como ' + s.user.email + (p.role === 'admin' ? ' (administrador)' : p.role === 'player' ? ' (' + (p.name || 'jogador') + ')' : ' — conta não vinculada a uma inscrição');
      b.onclick = async function () { await sb.auth.signOut(); location.reload(); };
    } else {
      b.textContent = 'Entrar'; b.title = 'Entrar ou criar conta de jogador';
      b.onclick = function () { authModal('login'); };
    }
  }
  window.LTC_AUTH = { open: authModal };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setupAuthButton); else setupAuthButton();
})();
