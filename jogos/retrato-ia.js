/* Retrato Viking: qualquer pessoa com conta do Álbum pode gerar retratos com créditos avulsos;
   membros do Clube ganham retratos grátis. A foto é reduzida aqui, vai ao servidor e não é guardada. */
(function () {
  var raiz = document.getElementById('as'); if (!raiz || !raiz.classList.contains('rt')) return;
  var API = (raiz.getAttribute('data-api') || '').replace(/\/$/, ''), L = raiz.getAttribute('data-lang') || 'pt', PLANOS = raiz.getAttribute('data-planos') || '';
  var X = window.RT_TX || {}, SK = 'bt_alb_conta';
  var $ = function (i) { return document.getElementById(i); };
  var telas = ['rt-carregando', 'rt-entrar', 'rt-enviado', 'rt-app'];

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function conta() { try { return JSON.parse(lsGet(SK) || 'null'); } catch (e) { return null; } }
  function mostrar(id) { telas.forEach(function (t) { var el = $(t); if (el) el.hidden = t !== id; }); }
  function aviso(msg) { var a = $('rt-aviso'); if (!msg) { a.hidden = true; return; } a.textContent = msg; a.hidden = false; }
  function erro(id, msg) { var e = $(id); if (!msg) { e.hidden = true; return; } e.textContent = msg; e.hidden = false; }
  function post(acao, d) {
    var f = new URLSearchParams(); f.set('acao', acao);
    Object.keys(d || {}).forEach(function (k) { f.set(k, d[k]); });
    return fetch(API + '/album.php', { method: 'POST', body: f }).then(function (r) { return r.json(); });
  }
  function sair() { var c = conta(); lsDel(SK); lsDel('bt_clube'); if (c) post('sair', { sessao: c.s }).catch(function () {}); aviso(''); mostrar('rt-entrar'); }
  $('rt-sair').onclick = sair;

  /* Entrar (link por e-mail, a mesma conta do Álbum, sem senha) */
  $('rt-entrar').addEventListener('submit', function (ev) {
    ev.preventDefault(); erro('rt-erro-entrar', '');
    var em = $('rt-email').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { erro('rt-erro-entrar', X.erro_email); return; }
    if (!$('rt-aceite').checked) { erro('rt-erro-entrar', X.erro_aceite); return; }
    var b = $('rt-entrar-botao'), rot = b.textContent; b.disabled = true; b.textContent = X.enviando;
    post('entrar', { email: em, idioma: L, consentimento: '1', volta: 'clube', destino: 'retrato' }).then(function (r) {
      b.disabled = false; b.textContent = rot;
      if (r.ok) mostrar('rt-enviado'); else erro('rt-erro-entrar', r.erro === 'email' ? X.erro_email : X.erro_geral);
    }).catch(function () { b.disabled = false; b.textContent = rot; erro('rt-erro-entrar', X.erro_geral); });
  });
  function entrarPorLink() {
    var m = /#entrar=([a-f0-9]{64})/.exec(location.hash); if (!m) return Promise.resolve();
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    return post('trocar', { token: m[1] }).then(function (r) {
      if (r.ok) lsSet(SK, JSON.stringify({ s: r.sessao, email: r.email })); else aviso(X.link_invalido);
    }).catch(function () { aviso(X.erro_geral); });
  }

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

  /* A ferramenta */
  var est = { membro: false, restante: 0, creditos: 0, disponivel: true }, ui = null;

  function montar() {
    var d = $('rt-ferramenta'); if (d.firstChild) return;
    d.innerHTML = '<div class="rt-saldo" id="rt-saldo"></div><div class="cl-ia" id="cl-ia"><h3 class="cl-ia-t"></h3><p class="cl-ia-p"></p><input type="file" accept="image/*" id="cl-ia-foto" class="cl-ia-arq">'
      + '<div class="cl-ia-o"><label><span class="cl-ia-ol"></span><select id="cl-ia-genero"></select></label><label><span class="cl-ia-ol"></span><select id="cl-ia-estilo"></select></label><label><span class="cl-ia-ol"></span><select id="cl-ia-reino"></select></label><label><span class="cl-ia-ol"></span><select id="cl-ia-capacete"></select></label><label><span class="cl-ia-ol"></span><select id="cl-ia-arma"></select></label></div>'
      + '<label class="cl-ia-c"><input type="checkbox" id="cl-ia-ok"> <span></span></label>'
      + '<button type="button" class="as-botao cl-ia-b"></button><p class="cl-ia-s" aria-live="polite"></p><div class="cl-ia-r"></div><div class="cl-ia-g"></div></div>';
    var ia = d.querySelector('#cl-ia');
    ia.querySelector('.cl-ia-t').textContent = X.ia_titulo; ia.querySelector('.cl-ia-p').textContent = X.ia_txt;
    ia.querySelector('.cl-ia-c span').textContent = X.ia_aceite;
    var ol = ia.querySelectorAll('.cl-ia-ol'); ol[0].textContent = X.ia_genero; ol[1].textContent = X.ia_estilo; ol[2].textContent = X.ia_reino; ol[3].textContent = X.ia_capacete; ol[4].textContent = X.ia_arma;
    function opcoes(id, chaves, pref) { var sel = ia.querySelector('#' + id); chaves.forEach(function (k) { var o = document.createElement('option'); o.value = k; o.textContent = X[pref + k]; sel.appendChild(o); }); }
    opcoes('cl-ia-genero', ['auto', 'mulher', 'homem'], 'ia_g_'); opcoes('cl-ia-estilo', ['classico', 'guerreiro', 'jarl', 'volva'], 'ia_e_'); opcoes('cl-ia-reino', ['nenhum', 'asgard', 'jotunheim', 'muspelheim', 'niflheim'], 'ia_r_');
    opcoes('cl-ia-capacete', ['nenhum', 'ferro', 'gjermundbu', 'couro'], 'ia_c_'); opcoes('cl-ia-arma', ['nenhuma', 'machado', 'espada', 'escudo', 'lanca'], 'ia_a_');
    ui = { bt: ia.querySelector('.cl-ia-b'), st: ia.querySelector('.cl-ia-s'), res: ia.querySelector('.cl-ia-r'), gal: ia.querySelector('.cl-ia-g'), saldo: d.querySelector('#rt-saldo') };
    ui.bt.textContent = X.ia_gerar;
    ui.bt.onclick = gerar;
  }
  function msg(t) { ui.st.textContent = t || ''; }

  function saldo() {
    var s = ui.saldo, h = '';
    h += '<span>' + (est.membro ? (est.restante > 0 ? String(X.saldo_gratis_sim).replace('{n}', est.restante) : X.saldo_gratis_nao) : X.saldo_nao_membro) + '</span>';
    h += '<span>' + X.saldo_creditos + ' <b>' + est.creditos + '</b></span>';
    s.innerHTML = h;
    if (!est.membro && PLANOS) { var a = document.createElement('a'); a.href = PLANOS; a.className = 'cl-link'; a.textContent = X.ver_planos; s.appendChild(a); }
    var pode = est.disponivel && (est.restante > 0 || est.creditos > 0);
    ui.bt.hidden = !est.disponivel; ui.bt.disabled = !pode;
    if (!est.disponivel) msg(X.ia_indisp);
    else if (!pode && !ui.st.getAttribute('data-fixo')) msg(est.membro ? X.ia_limite_membro : X.ia_sem_creditos);
    else if (pode && (ui.st.textContent === X.ia_limite_membro || ui.st.textContent === X.ia_sem_creditos || ui.st.textContent === X.ia_indisp)) msg('');
  }

  function figura(mime, b64, id) {
    var url = 'data:' + (mime || 'image/jpeg') + ';base64,' + b64, w = document.createElement('div'); w.className = 'cl-ia-i';
    var im = document.createElement('img'); im.src = url; im.alt = X.ia_titulo; im.loading = 'lazy';
    var a = document.createElement('a'); a.href = url; a.download = 'retrato-viking.jpg'; a.textContent = X.ia_baixar; a.className = 'cl-link';
    var x = document.createElement('button'); x.type = 'button'; x.className = 'cl-link'; x.textContent = X.ia_apagar;
    x.onclick = function () {
      if (!x.getAttribute('data-c')) { x.setAttribute('data-c', '1'); x.textContent = X.ia_apagar_conf; setTimeout(function () { x.removeAttribute('data-c'); x.textContent = X.ia_apagar; }, 4000); return; }
      var c = conta(); if (!c) return; post('clube_retrato_apagar', { sessao: c.s, id: id }).then(function () { carregar(); }).catch(function () {});
    };
    w.appendChild(im); w.appendChild(a); if (id) w.appendChild(x); return w;
  }

  function carregar() {
    var c = conta(); if (!c) return Promise.resolve(null);
    return post('clube_retratos', { sessao: c.s }).then(function (r) {
      if (!r.ok) { if (r.erro === 'sessao') { lsDel(SK); mostrar('rt-entrar'); } return null; }
      est = { membro: !!r.membro, restante: r.restante || 0, creditos: r.creditos || 0, disponivel: !!r.disponivel };
      montar(); saldo(); creditos();
      ui.gal.innerHTML = '';
      (r.retratos || []).forEach(function (it) {
        post('clube_retrato_obter', { sessao: c.s, id: it.id }).then(function (o) { if (o.ok) ui.gal.appendChild(figura(o.mime, o.imagem, it.id)); }).catch(function () {});
      });
      return r;
    }).catch(function () { return null; });
  }

  function gerar() {
    var arq = $('cl-ia-foto').files[0], c = conta();
    if (!arq) { msg(X.ia_sem_foto); return; }
    if (!$('cl-ia-ok').checked) { msg(X.ia_sem_aceite); return; }
    if (!c) return;
    ui.bt.disabled = true; ui.res.innerHTML = ''; ui.st.setAttribute('data-fixo', '1'); msg(X.ia_gerando);
    reduzir(arq).then(function (url) {
      return post('clube_retrato_gerar', { sessao: c.s, foto: url, genero: $('cl-ia-genero').value, estilo: $('cl-ia-estilo').value, reino: $('cl-ia-reino').value, capacete: $('cl-ia-capacete').value, arma: $('cl-ia-arma').value });
    }).then(function (r) {
      if (r.ok) { ui.res.appendChild(figura(r.mime, r.imagem, 0)); return carregar().then(function () { msg(X.ia_pronto); ui.st.removeAttribute('data-fixo'); }); }
      ui.st.removeAttribute('data-fixo');
      msg({ limite: X.ia_limite_membro, sem_creditos: X.ia_sem_creditos, global: X.ia_global, foto: X.ia_foto_inv, bloqueado: X.ia_bloqueado, indisponivel: X.ia_indisp }[r.erro] || X.erro_geral);
      return carregar();
    }).catch(function () { ui.st.removeAttribute('data-fixo'); msg(X.ia_foto_inv); ui.bt.disabled = false; });
  }

  /* Créditos avulsos */
  function creditos() {
    var d = $('rt-creditos'); if (d.firstChild) return;
    var h = '<div class="rt-cred"><h3></h3><p class="rt-txt"></p><div class="rt-pacs"></div>'
      + '<p class="as-erro" id="rt-erro-pag" role="alert" hidden></p><p class="rt-nota"></p></div>';
    d.innerHTML = h;
    d.querySelector('h3').textContent = X.cred_titulo; d.querySelector('.rt-txt').textContent = X.cred_txt;
    if (X.cred_nota) d.querySelector('.rt-nota').textContent = X.cred_nota; else d.querySelector('.rt-nota').hidden = true;
    var box = d.querySelector('.rt-pacs');
    (X.pacotes || []).forEach(function (p) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'rt-pac';
      b.innerHTML = '<b></b><span></span>'; b.querySelector('b').textContent = p.n + ' ' + X.cred_retratos; b.querySelector('span').setAttribute('data-n', p.n); b.querySelector('span').textContent = precoDe(p);
      b.onclick = function () { comprar(p.n, b); };
      box.appendChild(b);
    });
    if (window.BTMoeda) window.BTMoeda.onChange(function () {
      (X.pacotes || []).forEach(function (p) { var s = box.querySelector('span[data-n="' + p.n + '"]'); if (s && !s.parentNode.disabled) s.textContent = precoDe(p); });
    });
  }
  function precoDe(p) { var v = window.BTMoeda ? window.BTMoeda.fmt('cr' + p.n) : ''; return v || p.preco; }
  function comprar(n, b) {
    var c = conta(); if (!c) { mostrar('rt-entrar'); return; }
    erro('rt-erro-pag', '');
    var rot = b.querySelector('span').textContent; b.disabled = true; b.querySelector('span').textContent = X.aguarde;
    try { sessionStorage.setItem('rt_antes', String(est.creditos)); } catch (e) {}
    post('clube_creditos_checkout', { sessao: c.s, pacote: String(n), aceite: '1', idioma: L, moeda: window.BTMoeda ? window.BTMoeda.get() : 'nok' }).then(function (r) {
      if (r.ok && r.url) { location.href = r.url; return; }
      b.disabled = false; b.querySelector('span').textContent = rot;
      erro('rt-erro-pag', r.erro === 'sessao' ? X.erro_geral : X.erro_geral);
    }).catch(function () { b.disabled = false; b.querySelector('span').textContent = rot; erro('rt-erro-pag', X.erro_geral); });
  }

  function iniciar() {
    var c = conta(); if (!c) { mostrar('rt-entrar'); return Promise.resolve(); }
    $('rt-conta-email').textContent = c.email;
    return carregar().then(function (r) { if (r) mostrar('rt-app'); else if (!conta()) mostrar('rt-entrar'); else { aviso(X.erro_geral); mostrar('rt-entrar'); } return r; });
  }

  var q = new URLSearchParams(location.search), ret = q.get('creditos');
  entrarPorLink().then(function () {
    if (ret === 'ok' && conta()) {
      // o aviso do Stripe pode levar alguns segundos para somar os créditos
      var antes = null, n = 0; aviso(X.cred_ok_espera);
      try { var sv = sessionStorage.getItem('rt_antes'); if (sv !== null) antes = parseInt(sv, 10) || 0; } catch (e) {}
      (function volta() {
        iniciar().then(function (r) {
          if (r && antes === null) antes = r.creditos || 0;
          if (r && (r.creditos || 0) > antes) { aviso(X.cred_ok); try { history.replaceState(null, '', location.pathname); } catch (e) {} return; }
          if (++n < 10) setTimeout(volta, 2500); else aviso(X.cred_ok_demora);
        });
      })();
    } else { if (ret === 'cancelado') aviso(X.cred_cancelado); iniciar(); }
  });
  window.addEventListener('hashchange', function () { if (/#entrar=/.test(location.hash)) { mostrar('rt-carregando'); entrarPorLink().then(iniciar); } });
})();
