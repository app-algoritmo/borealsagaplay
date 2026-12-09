/* Clube Boreal: entrar com a conta do Álbum, escolher o plano, pagar no Stripe e gerenciar a assinatura.
   O pagamento acontece no Stripe; este script só pede ao servidor o endereço e leva a pessoa até lá. */
(function () {
  var raiz = document.getElementById('as'); if (!raiz || !raiz.classList.contains('cl')) return;
  var API = (raiz.getAttribute('data-api') || '').replace(/\/$/, ''), L = raiz.getAttribute('data-lang') || 'pt';
  var PEDE_CONVITE = raiz.getAttribute('data-convite') === '1', X = window.CL_TX || {}, SK = 'bt_alb_conta';
  var $ = function (i) { return document.getElementById(i); };
  var telas = ['cl-carregando', 'cl-entrar', 'cl-enviado', 'cl-planos', 'cl-membro', 'cl-ok'];

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function conta() { try { return JSON.parse(lsGet(SK) || 'null'); } catch (e) { return null; } }
  function mostrar(id) { telas.forEach(function (t) { var el = $(t); if (el) el.hidden = t !== id; }); }
  function aviso(msg) { var a = $('cl-aviso'); if (!msg) { a.hidden = true; return; } a.textContent = msg; a.hidden = false; }
  function erro(id, msg) { var e = $(id); if (!msg) { e.hidden = true; return; } e.textContent = msg; e.hidden = false; }
  function data(txt) { try { return new Date(String(txt).replace(' ', 'T') + 'Z').toLocaleDateString(L === 'no' ? 'nb' : L, { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return String(txt).slice(0, 10); } }

  function post(acao, d) {
    var f = new URLSearchParams(); f.set('acao', acao);
    Object.keys(d || {}).forEach(function (k) { f.set(k, d[k]); });
    return fetch(API + '/album.php', { method: 'POST', body: f }).then(function (r) { return r.json(); });
  }

  function sair() {
    var c = conta(); lsDel(SK);
    if (c) post('sair', { sessao: c.s }).catch(function () {});
    aviso(''); mostrar('cl-entrar');
  }
  $('cl-sair').onclick = sair; $('cl-sair2').onclick = sair;

  /* 1. Entrar (link por e-mail, o mesmo do Álbum, sem senha) */
  $('cl-entrar').addEventListener('submit', function (ev) {
    ev.preventDefault(); erro('cl-erro-entrar', '');
    var em = $('cl-email').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { erro('cl-erro-entrar', X.erro_email); return; }
    if (!$('cl-aceite').checked) { erro('cl-erro-entrar', X.erro_aceite); return; }
    var b = $('cl-entrar-botao'), rot = b.textContent; b.disabled = true; b.textContent = X.enviando;
    post('entrar', { email: em, idioma: L, consentimento: '1', volta: 'clube' }).then(function (r) {
      b.disabled = false; b.textContent = rot;
      if (r.ok) mostrar('cl-enviado'); else erro('cl-erro-entrar', r.erro === 'email' ? X.erro_email : X.erro_geral);
    }).catch(function () { b.disabled = false; b.textContent = rot; erro('cl-erro-entrar', X.erro_geral); });
  });

  function entrarPorLink() {
    var m = /#entrar=([a-f0-9]{64})/.exec(location.hash); if (!m) return Promise.resolve();
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    return post('trocar', { token: m[1] }).then(function (r) {
      if (r.ok) lsSet(SK, JSON.stringify({ s: r.sessao, email: r.email })); else aviso(X.link_invalido);
    }).catch(function () { aviso(X.erro_geral); });
  }

  /* 2. Mostrar o estado da assinatura */
  function estado() {
    var c = conta(); if (!c) { mostrar('cl-entrar'); return Promise.resolve(null); }
    return post('clube_estado', { sessao: c.s }).then(function (r) {
      if (!r.ok) { if (r.erro === 'sessao') { lsDel(SK); mostrar('cl-entrar'); } else { mostrar('cl-planos'); aviso(X.erro_geral); } return null; }
      $('cl-conta-email').textContent = c.email; $('cl-membro-email').textContent = c.email;
      if (r.membro) {
        var t = (r.plano === 'anual' ? X.plano_anual : X.plano_mensal) + '. ';
        if (r.status === 'trialing' && r.teste_ate) t += X.teste_ate + ' ' + data(r.teste_ate) + '.';
        else if (r.cancela && r.ate) t += X.cancela_em + ' ' + data(r.ate) + '.';
        else if (r.ate) t += X.proxima + ' ' + data(r.ate) + '.';
        $('cl-membro-txt').textContent = t; mostrar('cl-membro');
      } else {
        $('cl-convite-campo').hidden = !PEDE_CONVITE; mostrar('cl-planos');
      }
      return r;
    }).catch(function () { aviso(X.erro_geral); mostrar('cl-planos'); return null; });
  }

  /* 3. Ir para o pagamento */
  $('cl-comecar').onclick = function () {
    var c = conta(); if (!c) { mostrar('cl-entrar'); return; }
    erro('cl-erro-planos', '');
    var plano = (document.querySelector('input[name="cl-plano"]:checked') || {}).value || 'anual';
    var conv = PEDE_CONVITE ? $('cl-convite').value.trim() : '';
    if (PEDE_CONVITE && !conv) { erro('cl-erro-planos', X.erro_convite); $('cl-convite').focus(); return; }
    var b = $('cl-comecar'), rot = b.textContent; b.disabled = true; b.textContent = X.aguarde;
    var ref = ''; try { ref = new URLSearchParams(location.search).get('ref') || ''; } catch (e) {}
    post('clube_checkout', { sessao: c.s, plano: plano, idioma: L, convite: conv, ref: ref }).then(function (r) {
      if (r.ok && r.url) { location.href = r.url; return; }
      b.disabled = false; b.textContent = rot;
      if (r.erro === 'convite') erro('cl-erro-planos', X.erro_convite);
      else if (r.erro === 'ja_membro') estado();
      else if (r.erro === 'sessao') { lsDel(SK); mostrar('cl-entrar'); }
      else erro('cl-erro-planos', X.erro_geral);
    }).catch(function () { b.disabled = false; b.textContent = rot; erro('cl-erro-planos', X.erro_geral); });
  };

  /* 4. Gerenciar (portal do Stripe) */
  $('cl-gerenciar').onclick = function () {
    var c = conta(); if (!c) { mostrar('cl-entrar'); return; }
    erro('cl-erro-membro', '');
    var b = $('cl-gerenciar'), rot = b.textContent; b.disabled = true; b.textContent = X.aguarde;
    post('clube_portal', { sessao: c.s, idioma: L }).then(function (r) {
      if (r.ok && r.url) { location.href = r.url; return; }
      b.disabled = false; b.textContent = rot; erro('cl-erro-membro', X.erro_geral);
    }).catch(function () { b.disabled = false; b.textContent = rot; erro('cl-erro-membro', X.erro_geral); });
  };

  /* 5. Volta do pagamento: o aviso do Stripe pode levar alguns segundos */
  function aposPagamento() {
    mostrar('cl-ok'); var n = 0;
    (function volta() {
      estado().then(function (r) {
        if (r && r.membro) { try { history.replaceState(null, '', location.pathname); } catch (e) {} return; }
        if (++n < 10) { mostrar('cl-ok'); setTimeout(volta, 2500); } else { $('cl-ok-txt').textContent = X.ok_demora; }
      });
    })();
  }

  var q = new URLSearchParams(location.search), retorno = q.get('clube');
  entrarPorLink().then(function () {
    if (retorno === 'ok' && conta()) aposPagamento();
    else { if (retorno === 'cancelado') aviso(X.cancelado); estado(); }
  });

  /* Se o link do e-mail abrir nesta mesma aba (só muda o #), entra sem recarregar */
  window.addEventListener('hashchange', function () { if (/#entrar=/.test(location.hash)) { mostrar('cl-carregando'); entrarPorLink().then(estado); } });

  /* Neve */
  var cv = $('as-neve'), hero = raiz.querySelector('.as-hero');
  if (!cv || !cv.getContext) return;
  var cx = cv.getContext('2d'), W = 0, H = 0, fl = [], dpr = Math.min(2, window.devicePixelRatio || 1), rod = false, ult = 0;
  var calmo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function medir() {
    var r = hero.getBoundingClientRect(); W = r.width; H = r.height;
    cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fl = []; for (var i = 0, n = Math.round(Math.min(100, W / 11)); i < n; i++)
      fl.push({ x: Math.random() * W, y: Math.random() * H, r: .7 + Math.random() * 1.9, v: 18 + Math.random() * 40, d: Math.random() * 6.28, s: .4 + Math.random() * .9 });
  }
  function quadro(t) {
    if (!rod) return;
    var dt = Math.min(.05, (t - ult) / 1000 || .016); ult = t; cx.clearRect(0, 0, W, H);
    fl.forEach(function (f) {
      f.y += f.v * dt; f.d += dt * f.s; f.x += Math.sin(f.d) * 14 * dt;
      if (f.y > H + 6) { f.y = -6; f.x = Math.random() * W; }
      cx.globalAlpha = .35 + f.r / 5; cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.29); cx.fill();
    });
    requestAnimationFrame(quadro);
  }
  medir();
  if (calmo) { cx.fillStyle = '#fff'; fl.forEach(function (f) { cx.globalAlpha = .5; cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.29); cx.fill(); }); }
  else if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { if (es[0].isIntersecting && !rod) { rod = true; ult = performance.now(); requestAnimationFrame(quadro); } else if (!es[0].isIntersecting) rod = false; }).observe(hero);
  } else { rod = true; requestAnimationFrame(quadro); }
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(medir, 150); });
})();
