/* Moeda do visitante: NOK (Noruega), BRL (Brasil), EUR (resto da Europa), USD (resto do mundo).
   O país vem do próprio Cloudflare (/cdn-cgi/trace, sem serviço de terceiros); antes disso vale o idioma do navegador.
   O visitante pode trocar à mão e a escolha fica neste navegador. */
(function () {
  var EUR = 'AD AL AT AX BA BE BG BY CH CY CZ DE DK EE ES FI FO FR GB GG GI GR HR HU IE IM IS IT JE LI LT LU LV MC MD ME MK MT NL PL PT RO RS SE SI SK SM UA VA XK'.split(' ');
  var MOEDAS = ['nok', 'eur', 'usd', 'brl'];
  var P = { prof: { nok: 690, eur: 65, usd: 69, brl: 390 }, escola: { nok: 3490, eur: 329, usd: 349, brl: 1980 },
            centro: { nok: 2990, eur: 279, usd: 299, brl: 1690 }, destino: { nok: 9900, eur: 929, usd: 990, brl: 5610 } };
  P.mensal = { nok: 59, eur: 5.5, usd: 5.99, brl: 32 }; P.anual = { nok: 590, eur: 55, usd: 59, brl: 320 };
  P.eco = { nok: 118, eur: 11, usd: 12.88, brl: 64 }; /* 12 x mensal - anual */
  P.cr5 = { nok: 19, eur: 1.99, usd: 1.99, brl: 10.9 }; P.cr15 = { nok: 49, eur: 4.99, usd: 4.99, brl: 27.9 }; P.cr40 = { nok: 99, eur: 9.99, usd: 9.99, brl: 56.9 };
  var cbs = [];
  function porPais(c) { c = (c || '').toUpperCase(); if (c === 'NO' || c === 'SJ') return 'nok'; if (c === 'BR') return 'brl'; return EUR.indexOf(c) >= 0 ? 'eur' : 'usd'; }
  function guardada() { try { localStorage.removeItem('bt_moeda'); } catch (e) {} return null; } /* sem troca manual: vale sempre o pais */
  function porLocale() {
    var m = String(navigator.language || 'en').toLowerCase().replace('_', '-').split('-');
    if (m[1]) return porPais(m[1]);
    return m[0] === 'nb' || m[0] === 'nn' || m[0] === 'no' ? 'nok' : (m[0] === 'pt' ? 'brl' : 'usd');
  }
  var atual = guardada() || porLocale();
  function avisar() { cbs.forEach(function (f) { try { f(atual); } catch (e) {} }); }
  function fmt(v, m) {
    var l = document.documentElement.lang || 'en';
    try {
      var f = v % 1 ? 2 : 0;
      if (m === 'nok') return v.toLocaleString(l, { minimumFractionDigits: f, maximumFractionDigits: 2 }) + ' kr';
      return new Intl.NumberFormat(l, { style: 'currency', currency: m.toUpperCase(), minimumFractionDigits: f, maximumFractionDigits: 2 }).format(v);
    } catch (e) { return v + ' ' + m.toUpperCase(); }
  }
  var API = {
    get: function () { return atual; }, lista: MOEDAS,
    set: function (m) { if (MOEDAS.indexOf(m) < 0) return; atual = m; avisar(); },
    preco: function (plano) { return P[plano] ? P[plano][atual] : null; },
    fmt: function (plano) { var v = API.preco(plano); return v == null ? '' : fmt(v, atual); },
    onChange: function (f) { cbs.push(f); try { f(atual); } catch (e) {} }
  };
  window.BTMoeda = API;
  if (!guardada() && window.fetch) {
    var ctl = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ctl) ctl.abort(); }, 2500);
    fetch('/cdn-cgi/trace', ctl ? { signal: ctl.signal } : {}).then(function (r) { return r.text(); }).then(function (x) {
      clearTimeout(t); var m = /^loc=([A-Z]{2})$/m.exec(x);
      if (m && !guardada()) { var n = porPais(m[1]); if (n !== atual) { atual = n; avisar(); } }
    }).catch(function () {});
  }
  /* página de planos: troca os preços dos cartões e marca a moeda ativa */
  function pintar(m) {
    var a = document.querySelectorAll('[data-pl]'), i;
    for (i = 0; i < a.length; i++) a[i].textContent = API.fmt(a[i].getAttribute('data-pl'));
    var b = document.querySelectorAll('.pl-moeda button');
    for (i = 0; i < b.length; i++) b[i].setAttribute('aria-pressed', b[i].getAttribute('data-m') === m ? 'true' : 'false');
  }
  function iniciar() {
    if (!document.querySelector('[data-pl]')) return;
    document.addEventListener('click', function (e) { var t = e.target.closest ? e.target.closest('.pl-moeda button') : null; if (t) API.set(t.getAttribute('data-m')); });
    API.onChange(pintar);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
