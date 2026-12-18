/* Boreal Saga Play: jogadores do Clube (apelido, avatar, historico, duelos, meta da semana).
   So para membros. Os dados ficam na conta do Album (jogadores.php). Sem bibliotecas. */
(function () {
  'use strict';
  if (window.BTJogadores) return;
  var P = location.pathname, SK = 'bt_alb_conta', CK = 'bt_jog_perfis', PK = 'bt_jog_part';
  var L = P.indexOf('/pt/') === 0 ? 'pt' : P.indexOf('/no/') === 0 ? 'no' : P.indexOf('/es/') === 0 ? 'es' : 'en';
  var AV = ['\uD83D\uDC3F\uFE0F', '\uD83E\uDD8A', '\uD83D\uDC3A', '\uD83D\uDC3B', '\uD83E\uDD85', '\uD83E\uDD8C', '\uD83D\uDC09', '\uD83E\uDD89', '\uD83D\uDEE1\uFE0F', '\u2694\uFE0F', '\uD83E\uDE93', '\uD83C\uDFF9', '\u26F5', '\uD83D\uDD25', '\u2744\uFE0F', '\uD83C\uDF32', '\uD83D\uDC51', '\uD83C\uDF19', '\u2B50', '\uD83C\uDF44'];
  var T = {
    pt: { quem: 'Quem joga?', quemd: 'Toque em quem vai jogar, na ordem das vezes.', novo: '+ Novo jogador', editar: 'Editar', nome: 'Apelido', salvar: 'Salvar', cancelar: 'Cancelar', ok: 'OK', main: 'Principal', teclado: 'Teclado na tela', av: 'Escolha um avatar', erro: 'Não foi possível salvar. Tente de novo.', esp: 'espaço',
      premio: function (n) { return 'Meta da semana de ' + n + ': +1 pacote no Álbum!'; }, link: 'Painel da família' },
    en: { quem: 'Who is playing?', quemd: 'Tap the players, in the order of their turns.', novo: '+ New player', editar: 'Edit', nome: 'Nickname', salvar: 'Save', cancelar: 'Cancel', ok: 'OK', main: 'Main', teclado: 'On-screen keyboard', av: 'Pick an avatar', erro: 'Could not save. Please try again.', esp: 'space',
      premio: function (n) { return n + '\u2019s weekly goal: +1 pack in the Album!'; }, link: 'Family panel' },
    no: { quem: 'Hvem spiller?', quemd: 'Trykk på spillerne, i den rekkefølgen de skal spille.', novo: '+ Ny spiller', editar: 'Endre', nome: 'Kallenavn', salvar: 'Lagre', cancelar: 'Avbryt', ok: 'OK', main: 'Hovedspiller', teclado: 'Tastatur på skjermen', av: 'Velg en avatar', erro: 'Kunne ikke lagre. Prøv igjen.', esp: 'mellomrom',
      premio: function (n) { return 'Ukens mål for ' + n + ': +1 pakke i albumet!'; }, link: 'Familiepanel' },
    es: { quem: '¿Quién juega?', quemd: 'Toca a quienes van a jugar, en el orden de los turnos.', novo: '+ Nuevo jugador', editar: 'Editar', nome: 'Apodo', salvar: 'Guardar', cancelar: 'Cancelar', ok: 'OK', main: 'Principal', teclado: 'Teclado en pantalla', av: 'Elige un avatar', erro: 'No se pudo guardar. Inténtalo de nuevo.', esp: 'espacio',
      premio: function (n) { return 'Meta semanal de ' + n + ': +1 sobre en el Álbum.'; }, link: 'Panel familiar' }
  }[L];

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function conta() { try { return JSON.parse(lsGet(SK) || 'null'); } catch (e) { return null; } }
  function membro() {
    if (!conta()) return false;
    try { var f = JSON.parse(lsGet('bt_clube') || 'null'); return !!(f && f.m && Date.now() - f.t < 6048e5); } catch (e) { return false; }
  }
  function api() { return ((window.BT_CAT && window.BT_CAT.api) || 'https://api.dsnorge.com/boreal').replace(/\/$/, ''); }
  function post(acao, d) {
    var c = conta(); if (!c) return Promise.reject(new Error('sessao'));
    var f = new URLSearchParams(); f.set('acao', acao); f.set('sessao', c.s);
    Object.keys(d || {}).forEach(function (k) { f.set(k, d[k]); });
    return fetch(api() + '/jogadores.php', { method: 'POST', body: f }).then(function (r) { return r.json(); });
  }

  /* ---- jogadores da conta (cache no aparelho) ---- */
  function cache() { try { var o = JSON.parse(lsGet(CK) || 'null'); return o && o.p ? o : { t: 0, p: [] }; } catch (e) { return { t: 0, p: [] }; } }
  function lista() {
    var m = {}; cache().p.forEach(function (p) { m[p.slot] = p; });
    if (!m[1]) m[1] = { slot: 1, apelido: '', avatar: '' };
    return Object.keys(m).map(Number).sort().map(function (s) { return m[s]; });
  }
  function achar(slot) { var l = lista(); for (var i = 0; i < l.length; i++) if (l[i].slot === slot) return l[i]; return null; }
  function nome(slot) { var p = achar(slot); return p && p.apelido ? p.apelido : (slot === 1 ? T.main : String(slot)); }
  function avatar(slot) { var p = achar(slot); return p && p.avatar ? p.avatar : ''; }
  function rotulo(slot) { var a = avatar(slot); return (a ? a + ' ' : '') + nome(slot); }
  function ativoSlot() { var n = parseInt(lsGet('bt_alb_perfil'), 10); return n >= 1 && n <= 4 && achar(n) ? n : 1; }
  function carregar() {
    if (!membro()) return Promise.resolve(lista());
    return post('jog_perfis').then(function (r) {
      if (r && r.ok) { lsSet(CK, JSON.stringify({ t: Date.now(), p: r.perfis })); if (r.avatares && r.avatares.length) AV = r.avatares; }
      return lista();
    }).catch(function () { return lista(); });
  }
  function participantes() {
    var s = [], v; try { v = JSON.parse(lsGet(PK) || '[]'); } catch (e) { v = []; }
    (v || []).forEach(function (n) { if (achar(n) && s.indexOf(n) < 0 && s.length < 4) s.push(n); });
    return s.length ? s : [ativoSlot()];
  }
  function guardarPart(a) { lsSet(PK, JSON.stringify(a)); }

  /* ---- registro de partidas e duelos ---- */
  function aviso(msg) {
    var e = document.createElement('div'); e.setAttribute('role', 'status');
    e.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:2147483000;background:#2a1a55;color:#fff;border:2px solid #f5a800;border-radius:14px;padding:12px 18px;font:700 15px/1.3 system-ui,sans-serif;max-width:90vw;text-align:center';
    e.textContent = '\uD83C\uDF81 ' + msg;
    var host = document.fullscreenElement || document.body; host.appendChild(e); setTimeout(function () { e.remove(); }, 5600);
  }
  function idJogo(id) { return String(id || '').toLowerCase().replace(/[^a-z0-9\-]/g, '-').slice(0, 100); }
  document.addEventListener('bt:partida', function (e) {
    var d = e && e.detail; if (!d || !membro()) return;
    post('jog_registrar', { slot: d.slot || ativoSlot(), jogo: idJogo(d.id), dif: d.dif, res: d.res, pontos: Math.round(d.score || 0), medalha: d.medal || 0 }).then(function (r) {
      if (r && r.ok && r.premio) aviso(T.premio(nome(d.slot || ativoSlot())));
    }).catch(function () {});
    try { lsSet('bt_jog_painel_t', '0'); } catch (x) {}
  });
  document.addEventListener('bt:duelo', function (e) {
    var d = e && e.detail; if (!d || !membro()) return;
    post('jog_duelo', { jogo: idJogo(d.id), dif: d.dif, placar: JSON.stringify(d.placar || []) }).catch(function () {});
  });

  /* ---- estilos do painel ---- */
  function css() {
    if (document.getElementById('bj-pn-css')) return;
    var s = document.createElement('style'); s.id = 'bj-pn-css';
    s.textContent = '.bj-pn{position:absolute;inset:0;z-index:60;background:rgba(30,16,66,.94);display:flex;align-items:center;justify-content:center;overflow:auto;padding:12px;font-family:system-ui,sans-serif;color:#fff}'
      + '.bj-pn-c{width:min(560px,100%);max-height:100%;overflow:auto}.bj-pn h3{margin:0 0 4px;font:700 22px Georgia,serif;text-align:center}.bj-pn-d{margin:0 0 10px;text-align:center;color:#d9ccf5;font-size:14px}'
      + '.bj-pn button,.bj-pn input{font:inherit}.bj-pn-l{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-bottom:10px}'
      + '.bj-b{border:2px solid rgba(255,255,255,.25);background:rgba(255,255,255,.1);color:#fff;border-radius:14px;padding:10px 14px;font-size:16px;cursor:pointer;display:inline-flex;gap:6px;align-items:center;min-height:44px}'
      + '.bj-b.sel{background:#f5a800;border-color:#ffd88a;color:#2a1c0a;font-weight:700}.bj-b .bj-n{background:#2a1a55;color:#ffd88a;border-radius:999px;font-size:12px;min-width:20px;padding:1px 6px;text-align:center}'
      + '.bj-b:focus,.bj-b.bj-f,.bj-in:focus{outline:3px solid #8dffc9;outline-offset:2px}.bj-b.pri{background:#7a3fe0;border-color:#b79bff;font-weight:700}'
      + '.bj-acoes{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:8px}'
      + '.bj-in{width:100%;box-sizing:border-box;border:2px solid #b79bff;background:#fff;color:#2a1a47;border-radius:12px;padding:10px 12px;font-size:20px;text-align:center;margin:6px 0}'
      + '.bj-avs{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:6px 0}.bj-avs .bj-b{padding:4px 8px;font-size:22px;min-height:40px}'
      + '.bj-kb{display:flex;flex-direction:column;gap:5px;align-items:center;margin-top:6px}.bj-kr{display:flex;gap:4px;justify-content:center;flex-wrap:nowrap}'
      + '.bj-k{min-width:34px;min-height:38px;padding:4px 6px;font-size:17px;justify-content:center}.bj-k.l{min-width:64px}.bj-k.sp{min-width:150px}';
    document.head.appendChild(s);
  }

  /* ---- painel "Quem joga?" (com formulario de nome, avatar e teclado na tela) ---- */
  var aberto = null;
  function abrirPainel(host, fechou, abrirForm) {
    if (aberto) return;
    css(); host = host || document.body;
    var soForm = !!abrirForm, sel = participantes().slice(), pn = document.createElement('div'), form = null, tecladoOn = !window.matchMedia || !matchMedia('(pointer:coarse)').matches;
    pn.className = 'bj-pn'; pn.style.position = host === document.body ? 'fixed' : 'absolute'; pn.setAttribute('role', 'dialog'); pn.setAttribute('aria-modal', 'true');
    host.appendChild(pn); aberto = { fechar: fechar };
    var raf = 0, pad = {};

    function focaveis() { return Array.prototype.slice.call(pn.querySelectorAll('button,input')).filter(function (e) { return e.offsetParent !== null && !e.disabled; }); }
    function foco(el) { if (el) { try { el.focus({ preventScroll: false }); } catch (e) { el.focus(); } } }
    function mover(dir) {
      var fs = focaveis(), at = document.activeElement; if (fs.indexOf(at) < 0) { foco(fs[0]); return; }
      var r0 = at.getBoundingClientRect(), cx = r0.left + r0.width / 2, cy = r0.top + r0.height / 2, melhor = null, bs = 1e9;
      fs.forEach(function (e) {
        if (e === at) return; var r = e.getBoundingClientRect(), x = r.left + r.width / 2 - cx, y = r.top + r.height / 2 - cy, a, p;
        if (dir === 'l') { a = -x; p = Math.abs(y); } else if (dir === 'r') { a = x; p = Math.abs(y); } else if (dir === 'u') { a = -y; p = Math.abs(x); } else { a = y; p = Math.abs(x); }
        if (a <= 2) return; var sc = a + p * 2.2; if (sc < bs) { bs = sc; melhor = e; }
      });
      if (melhor) foco(melhor);
    }
    function ler() {
      var l = null; try { l = navigator.getGamepads ? navigator.getGamepads() : null; } catch (e) {}
      var p = null; if (l) for (var i = 0; i < l.length; i++) if (l[i] && l[i].connected !== false) { p = l[i]; break; }
      if (p) {
        var b = p.buttons || [], ax = p.axes || [], now = { a: !!(b[0] && b[0].pressed), b: !!(b[1] && b[1].pressed), u: !!(b[12] && b[12].pressed) || (ax[1] || 0) < -0.6, d: !!(b[13] && b[13].pressed) || (ax[1] || 0) > 0.6, l: !!(b[14] && b[14].pressed) || (ax[0] || 0) < -0.6, r: !!(b[15] && b[15].pressed) || (ax[0] || 0) > 0.6 };
        if (!pad.ok) { pad = { ok: 1, v: now }; } else {
          ['u', 'd', 'l', 'r'].forEach(function (k) { if (now[k] && !pad.v[k]) mover(k); });
          if (now.a && !pad.v.a && document.activeElement && pn.contains(document.activeElement)) document.activeElement.click();
          if (now.b && !pad.v.b) voltar();
          pad.v = now;
        }
        if (!tecladoOn) { tecladoOn = true; if (form) desenharForm(); }
      }
      raf = requestAnimationFrame(ler);
    }
    raf = requestAnimationFrame(ler);
    function onKey(e) { if (e.code === 'Escape') { e.stopPropagation(); voltar(); } }
    pn.addEventListener('keydown', onKey);

    function fechar() { cancelAnimationFrame(raf); pn.remove(); aberto = null; if (fechou) fechou(participantes()); }
    function voltar() { if (form && !soForm) { form = null; desenhar(); } else if (form) fechar(); else { guardarPart(sel); fechar(); } }

    function desenhar() {
      var l = lista(), h = '<div class="bj-pn-c"><h3>' + esc(T.quem) + '</h3><p class="bj-pn-d">' + esc(T.quemd) + '</p><div class="bj-pn-l">';
      l.forEach(function (p) {
        var i = sel.indexOf(p.slot);
        h += '<button type="button" class="bj-b' + (i >= 0 ? ' sel' : '') + '" data-s="' + p.slot + '">' + (p.avatar ? esc(p.avatar) + ' ' : '') + esc(p.apelido || (p.slot === 1 ? T.main : String(p.slot))) + (i >= 0 && sel.length > 1 ? '<span class="bj-n">' + (i + 1) + '</span>' : '') + '</button>'
          + '<button type="button" class="bj-b" data-e="' + p.slot + '" aria-label="' + esc(T.editar) + '">\u270E</button>';
      });
      h += '</div><div class="bj-acoes">';
      if (l.length < 4) h += '<button type="button" class="bj-b" data-novo="1">' + esc(T.novo) + '</button>';
      h += '<button type="button" class="bj-b pri" data-ok="1">' + esc(T.ok) + '</button></div></div>';
      pn.innerHTML = h;
      foco(pn.querySelector('[data-ok]'));
    }
    function livre() { var l = lista(), u = {}; l.forEach(function (p) { u[p.slot] = 1; }); for (var s = 2; s <= 4; s++) if (!u[s]) return s; return 0; }
    function abrirFormulario(slot) {
      var p = slot ? achar(slot) : null;
      form = { slot: slot || livre(), nome: p ? p.apelido : '', av: p ? p.avatar : '', shift: true }; if (!form.slot) { form = null; return; }
      desenharForm();
    }
    var LINHAS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM', '\u00C5\u00C4\u00D6\u00D8\u00C6\u00C9\u00C1\u00C3\u00C7\u00D1'];
    function desenharForm() {
      var h = '<div class="bj-pn-c"><h3>' + esc(T.nome) + '</h3><input class="bj-in" id="bj-nome" maxlength="24" autocomplete="off" value="' + esc(form.nome) + '" aria-label="' + esc(T.nome) + '"' + (tecladoOn ? ' inputmode="none"' : '') + '>'
        + '<p class="bj-pn-d">' + esc(T.av) + '</p><div class="bj-avs">';
      AV.forEach(function (a) { h += '<button type="button" class="bj-b' + (form.av === a ? ' sel' : '') + '" data-a="' + esc(a) + '">' + esc(a) + '</button>'; });
      h += '</div>';
      if (tecladoOn) {
        h += '<div class="bj-kb">';
        LINHAS.forEach(function (r) { h += '<div class="bj-kr">'; r.split('').forEach(function (c) { var ch = form.shift ? c : c.toLowerCase(); h += '<button type="button" class="bj-b bj-k" data-k="' + esc(ch) + '">' + esc(ch) + '</button>'; }); h += '</div>'; });
        h += '<div class="bj-kr"><button type="button" class="bj-b bj-k l" data-sh="1">\u21E7</button><button type="button" class="bj-b bj-k sp" data-k=" ">' + esc(T.esp) + '</button><button type="button" class="bj-b bj-k l" data-bs="1">\u232B</button></div></div>';
      }
      h += '<div class="bj-acoes"><button type="button" class="bj-b" data-cancel="1">' + esc(T.cancelar) + '</button><button type="button" class="bj-b pri" data-salvar="1">' + esc(T.salvar) + '</button></div><p class="bj-pn-d" id="bj-erro" hidden>' + esc(T.erro) + '</p></div>';
      pn.innerHTML = h;
      var inp = pn.querySelector('#bj-nome'); inp.addEventListener('input', function () { form.nome = inp.value; form.shift = !inp.value; });
      if (!tecladoOn) foco(inp); else foco(pn.querySelector('[data-k]'));
    }
    pn.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-s')) {
        var s = parseInt(b.getAttribute('data-s'), 10), i = sel.indexOf(s);
        if (i >= 0) { if (sel.length > 1) sel.splice(i, 1); } else if (sel.length < 4) sel.push(s);
        desenhar(); var nb = pn.querySelector('[data-s="' + s + '"]'); foco(nb); return;
      }
      if (b.hasAttribute('data-e')) { abrirFormulario(parseInt(b.getAttribute('data-e'), 10)); return; }
      if (b.hasAttribute('data-novo')) { abrirFormulario(0); return; }
      if (b.hasAttribute('data-ok')) { guardarPart(sel); fechar(); return; }
      if (!form) return;
      var inp = pn.querySelector('#bj-nome');
      if (b.hasAttribute('data-a')) { form.av = b.getAttribute('data-a'); pn.querySelectorAll('[data-a]').forEach(function (x) { x.classList.toggle('sel', x === b); }); return; }
      if (b.hasAttribute('data-k')) { if (inp.value.length < 24) inp.value += b.getAttribute('data-k'); form.nome = inp.value; if (form.shift) { form.shift = false; var k = pn.querySelectorAll('[data-k]'); k.forEach(function (x) { var v = x.getAttribute('data-k'); if (v !== ' ') { x.setAttribute('data-k', v.toLowerCase()); x.textContent = v.toLowerCase(); } }); } return; }
      if (b.hasAttribute('data-bs')) { inp.value = inp.value.slice(0, -1); form.nome = inp.value; return; }
      if (b.hasAttribute('data-sh')) { form.shift = !form.shift; pn.querySelectorAll('.bj-k[data-k]').forEach(function (x) { var v = x.getAttribute('data-k'); if (v !== ' ') { v = form.shift ? v.toUpperCase() : v.toLowerCase(); x.setAttribute('data-k', v); x.textContent = v; } }); return; }
      if (b.hasAttribute('data-cancel')) { if (soForm) { fechar(); return; } form = null; desenhar(); return; }
      if (b.hasAttribute('data-salvar')) {
        var n = inp.value.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, 24); if (!n) { foco(inp); return; }
        b.disabled = true;
        salvarPerfil(form.slot, n, form.av).then(function (ok) {
          if (!ok) { b.disabled = false; var er = pn.querySelector('#bj-erro'); if (er) er.hidden = false; return; }
          if (soForm) { fechar(); return; }
          if (sel.indexOf(form.slot) < 0 && sel.length < 4) sel.push(form.slot);
          form = null; desenhar();
        });
      }
    });
    if (abrirForm) abrirFormulario(abrirForm === true ? 0 : abrirForm); else desenhar();
  }
  function salvarPerfil(slot, ap, av) {
    return post('jog_perfil_salvar', { slot: slot, apelido: ap, avatar: av || '' }).then(function (r) {
      if (!r || !r.ok) return false;
      var c = cache(), p = c.p.filter(function (x) { return x.slot !== slot; }); p.push({ slot: slot, apelido: r.apelido, avatar: r.avatar }); p.sort(function (a, b) { return a.slot - b.slot; });
      lsSet(CK, JSON.stringify({ t: Date.now(), p: p })); return true;
    }).catch(function () { return false; });
  }

  var pCache = null, pT = 0;
  function painel(forcar) {
    if (!forcar && pCache && Date.now() - pT < 30000) return pCache;
    pT = Date.now();
    return (pCache = post('jog_painel').then(function (r) { if (!r || !r.ok) throw new Error('x'); return r; }).catch(function (e) { pCache = null; throw e; }));
  }

  window.BTJogadores = {
    L: L, T: T, membro: membro, conta: conta, post: post, carregar: carregar, lista: lista, nome: nome, avatar: avatar, rotulo: rotulo,
    ativo: ativoSlot, participantes: participantes, abrirPainel: abrirPainel, painelAberto: function () { return !!aberto; },
    salvarPerfil: salvarPerfil, painel: painel, avatares: function () { return AV.slice(); }, aviso: aviso, esc: esc
  };
  if (membro()) carregar();
})();
