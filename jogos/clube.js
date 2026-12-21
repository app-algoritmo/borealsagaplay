/* Clube Boreal: entrar com a conta do Álbum, escolher o plano, pagar no Stripe e gerenciar a assinatura.
   O pagamento acontece no Stripe; este script só pede ao servidor o endereço e leva a pessoa até lá. */
(function () {
  var raiz = document.getElementById('as'); if (!raiz || !raiz.classList.contains('cl')) return;
  var API = (raiz.getAttribute('data-api') || '').replace(/\/$/, ''), L = raiz.getAttribute('data-lang') || 'pt';
  var PEDE_CONVITE = raiz.getAttribute('data-convite') === '1', X = window.CL_TX || {}, SK = 'bt_alb_conta';
  var $ = function (i) { return document.getElementById(i); };
  var telas = ['cl-carregando', 'cl-entrar', 'cl-enviado', 'cl-planos', 'cl-membro', 'cl-ok'];
  /* Planos para instituições: cada plano tem a sua página (data-plano). O plano fica guardado por 24 h só para o link de entrada do e-mail,
     que volta para a página do Clube e daqui segue para a página do plano. */
  var INSTS = ['prof', 'escola', 'centro', 'destino'], INST = '', DP = raiz.getAttribute('data-plano') || '', AS = {};
  try { AS = JSON.parse(raiz.getAttribute('data-assinar') || '{}'); } catch (e) {}
  try {
    var qpl = new URLSearchParams(location.search).get('plano'), sv = JSON.parse(localStorage.getItem('bt_clube_plano') || 'null');
    if (INSTS.indexOf(DP) >= 0) { INST = DP; localStorage.setItem('bt_clube_plano', JSON.stringify({ p: DP, t: Date.now() })); }
    else {
      var alvo = INSTS.indexOf(qpl) >= 0 ? qpl : (/#entrar=/.test(location.hash) && sv && INSTS.indexOf(sv.p) >= 0 && Date.now() - sv.t < 864e5 ? sv.p : '');
      if (alvo && AS[alvo]) { location.replace(AS[alvo] + (/#entrar=/.test(location.hash) ? location.hash : '')); return; }
      localStorage.removeItem('bt_clube_plano');
    }
  } catch (e) {}
  function pintaInst() {
    var tp = $('cl-inst-txt'), M = window.BTMoeda; if (!tp || !INST) return;
    var f = function () { tp.textContent = (X.inst_txt || '').replace('{n}', X['inst_' + INST] || '').replace('{v}', M ? M.fmt(INST) : ''); };
    f(); if (M) M.onChange(f);
  }
  pintaInst();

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
    var c = conta(); lsDel(SK); lsDel('bt_clube');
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
      if (r.membro) lsSet('bt_clube', JSON.stringify({ m: 1, t: Date.now() })); else lsDel('bt_clube');
      if (r.membro) {
        try { localStorage.removeItem('bt_clube_plano'); } catch (e) {}
        var t = (X['inst_' + r.plano] || (r.plano === 'anual' ? X.plano_anual : X.plano_mensal)) + '. ';
        if (r.cancela && r.ate) t += X.cancela_em + ' ' + data(r.ate) + '.';
        else if (r.status === 'trialing' && r.teste_ate) t += X.teste_ate + ' ' + data(r.teste_ate) + '.';
        else if (r.ate) t += X.proxima + ' ' + data(r.ate) + '.';
        $('cl-membro-txt').textContent = t; certificado(); retratoIA(); mostrar('cl-membro');
      } else {
        $('cl-convite-campo').hidden = !PEDE_CONVITE || !!INST; mostrar('cl-planos');
        if (INST) {
          var rg = raiz.querySelector('.cl-planos'), tp = $('cl-inst-txt');
          if (rg) rg.hidden = true;
          if (!tp && rg) { tp = document.createElement('p'); tp.id = 'cl-inst-txt'; tp.className = 'cl-inst-txt'; rg.parentNode.insertBefore(tp, rg); }
          if (tp) { var pintaI = function () { var M = window.BTMoeda; tp.textContent = (X.inst_txt || '').replace('{n}', X['inst_' + INST] || '').replace('{v}', M ? M.fmt(INST) : ''); }; pintaI(); if (window.BTMoeda) window.BTMoeda.onChange(pintaI); }
        }
        try { var pl = new URLSearchParams(location.search).get('plano'), rd = pl && document.querySelector('input[name=cl-plano][value=' + pl + ']'); if (rd) rd.checked = true; } catch (e) {}
      }
      return r;
    }).catch(function () { aviso(X.erro_geral); mostrar('cl-planos'); return null; });
  }


  /* Certificado para imprimir (só para membros): abre uma folha A4 com o nome escolhido */
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function certificado() {
    if ($('cl-cert') || !X.cert_botao) return;
    var d = document.createElement('div'); d.id = 'cl-cert'; d.className = 'cl-cert';
    d.innerHTML = '<label for="cl-cert-nome" class="cl-cert-r"></label><div class="cl-cert-l"><input type="text" id="cl-cert-nome" maxlength="40" autocomplete="off"><button type="button" class="as-botao cl-cert-b"></button></div><p class="as-erro" id="cl-cert-erro" hidden></p>';
    d.querySelector('label').textContent = X.cert_rotulo;
    var inp = d.querySelector('input'), bt = d.querySelector('button');
    var BJ = window.BTJogadores, medStr = '', raizF = $('as') && $('as').getAttribute('data-familia'), FAMT = { pt: 'Painel da fam\u00edlia', en: 'Family panel', no: 'Familiepanel', es: 'Panel familiar' }[L];
    if (BJ) BJ.carregar().then(function (lj) {
      if (!lj.some(function (p) { return p.apelido; })) return;
      var sj = document.createElement('select'); sj.className = 'cl-cert-sel'; sj.setAttribute('aria-label', X.cert_rotulo);
      lj.forEach(function (p) { var o = document.createElement('option'); o.value = p.slot; o.textContent = BJ.rotulo(p.slot); sj.appendChild(o); });
      var ls0 = d.querySelector('.cl-cert-l'); ls0.insertBefore(sj, ls0.firstChild);
      function med() { medStr = ''; var s = parseInt(sj.value, 10); BJ.painel().then(function (r) { (r.jogadores || []).forEach(function (j) { if (j.slot === s) medStr = '\uD83E\uDD47 ' + j.ouro + '   \uD83E\uDD48 ' + j.prata + '   \uD83E\uDD49 ' + j.bronze; }); }).catch(function () {}); }
      sj.onchange = function () { var p = lj.filter(function (x) { return String(x.slot) === sj.value; })[0]; if (p && p.apelido) inp.value = p.apelido; med(); };
      sj.value = String(BJ.ativo()); sj.onchange();
    });
    if (raizF && !$('cl-fam')) { var pf = document.createElement('a'); pf.id = 'cl-fam'; pf.className = 'cl-fam'; pf.href = raizF; pf.textContent = FAMT; d.appendChild(pf); }
    bt.textContent = X.cert_botao; inp.value = lsGet('bt_cert_nome') || '';
    var g = $('cl-gerenciar'); g.parentNode.insertBefore(d, g);
    bt.onclick = function () {
      var nome = inp.value.trim().replace(/\s+/g, ' '), er = $('cl-cert-erro'); er.hidden = true;
      if (!nome) { inp.focus(); return; }
      lsSet('bt_cert_nome', nome);
      var w = window.open('', '_blank');
      if (!w) { er.textContent = X.cert_popup; er.hidden = false; return; }
      var dt = new Date().toLocaleDateString(L === 'no' ? 'nb' : L, { day: 'numeric', month: 'long', year: 'numeric' });
      w.document.open();
      w.document.write('<!doctype html><html lang="' + esc(L) + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>' + esc(X.cert_tit) + '</title><style>'
        + '@page{size:A4 landscape;margin:0}*{box-sizing:border-box}html,body{margin:0;background:#efe9dc;-webkit-print-color-adjust:exact;print-color-adjust:exact}'
        + 'body{font-family:Georgia,"Times New Roman",serif;color:#2a1a47}'
        + '.p{width:297mm;height:210mm;margin:0 auto;padding:12mm;background:#fffaf0}'
        + '.m{height:100%;border:2.4mm double #b8862f;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:10mm}'
        + '.r{color:#b8862f;font-size:11mm;letter-spacing:5mm;margin:0 0 4mm 5mm}'
        + 'h1{font-size:15mm;margin:0 0 5mm;letter-spacing:.5mm;font-weight:700}.t{font-size:5.2mm;margin:2mm 0}'
        + '.n{font-size:17mm;font-style:italic;border-bottom:.5mm solid #b8862f;padding:0 14mm 1mm;margin:7mm 0 7mm;max-width:230mm;word-break:break-word}'
        + '.s{font-size:4.6mm;color:#6b5a85;margin-top:9mm}.b{position:fixed;top:10px;right:10px;font:600 15px system-ui,sans-serif}'
        + '.b button{font:inherit;padding:10px 18px;border-radius:999px;border:0;background:#4B2A7B;color:#fff;cursor:pointer}'
        + '@media print{.b{display:none}html,body{background:#fffaf0}.p{margin:0}}'
        + '</style></head><body><div class="b"><button onclick="window.print()">' + esc(X.cert_imprimir) + '</button></div>'
        + '<div class="p"><div class="m"><div class="r" aria-hidden="true">ᚠ ᚢ ᚦ ᚨ ᚱ ᚲ</div><h1>' + esc(X.cert_tit) + '</h1>'
        + '<div class="t">' + esc(X.cert_t1) + '</div><div class="n" id="n"></div><div class="t">' + esc(X.cert_t2) + '</div>'
        + (medStr ? '<div class="t">' + esc(medStr) + '</div>' : '') + '<div class="s">' + esc(X.cert_em) + ' ' + esc(dt) + ' · Boreal Saga Play · borealsagaplay.com</div></div></div></body></html>');
      w.document.close(); w.document.getElementById('n').textContent = nome;
    };
  }

  /* Retrato Viking (só membros): a foto é reduzida aqui, vai ao servidor, e o retrato pronto fica guardado na conta */
  function reduzir(arq) {
    return new Promise(function (ok, no) {
      function pronto(src, w, h) {
        var f = Math.min(1, 1024 / Math.max(w, h)), cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(w * f)); cv.height = Math.max(1, Math.round(h * f));
        var cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(src, 0, 0, cv.width, cv.height);
        ok(cv.toDataURL('image/jpeg', 0.88));
      }
      if (window.createImageBitmap) {
        createImageBitmap(arq, { imageOrientation: 'from-image' }).then(function (b) { pronto(b, b.width, b.height); }, function () { no(); });
      } else {
        var u = URL.createObjectURL(arq), im = new Image();
        im.onload = function () { pronto(im, im.naturalWidth, im.naturalHeight); URL.revokeObjectURL(u); }; im.onerror = function () { no(); }; im.src = u;
      }
    });
  }
  function retratoIA() {
    var u = raiz.getAttribute('data-retrato');
    if ($('cl-ia') || !X.ia_titulo || !u) return;
    var d = document.createElement('div'); d.id = 'cl-ia'; d.className = 'cl-ia';
    d.innerHTML = '<h3 class="cl-ia-t"></h3><p class="cl-ia-p"></p><p class="as-acoes"><a class="ax-btn ax-btn-sorteio"></a></p>';
    d.querySelector('.cl-ia-t').textContent = X.ia_titulo; d.querySelector('.cl-ia-p').textContent = X.ia_txt;
    var a = d.querySelector('a'); a.href = u; a.textContent = X.ia_abrir;
    var g = $('cl-gerenciar'); g.parentNode.insertBefore(d, g);
  }

  /* 3. Ir para o pagamento */
  $('cl-comecar').onclick = function () {
    var c = conta(); if (!c) { mostrar('cl-entrar'); return; }
    erro('cl-erro-planos', '');
    var plano = INST || (document.querySelector('input[name="cl-plano"]:checked') || {}).value || 'anual';
    var conv = PEDE_CONVITE && !INST ? $('cl-convite').value.trim() : '';
    if (PEDE_CONVITE && !INST && !conv) { erro('cl-erro-planos', X.erro_convite); $('cl-convite').focus(); return; }
    var b = $('cl-comecar'), rot = b.textContent; b.disabled = true; b.textContent = X.aguarde;
    var ref = ''; try { ref = new URLSearchParams(location.search).get('ref') || ''; } catch (e) {}
    post('clube_checkout', { sessao: c.s, plano: plano, idioma: L, convite: conv, ref: ref, moeda: window.BTMoeda ? window.BTMoeda.get() : 'nok' }).then(function (r) {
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
