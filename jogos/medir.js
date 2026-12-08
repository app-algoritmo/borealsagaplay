/* Medição de uso (Google Analytics): só marca ações importantes. Respeita o consentimento: o gtag do site
   já decide se envia ou não. Nenhum dado pessoal é enviado. */
(function () {
  'use strict';
  if (window.BTMedir) return; window.BTMedir = 1;
  function ev(nome, p) { try { if (typeof window.gtag === 'function') window.gtag('event', nome, p || {}); } catch (e) {} }
  document.addEventListener('bt:vitoria', function (e) {
    var d = (e && e.detail) || {};
    ev('jogo_vencido', { jogo: d.id, medalha: d.medal, dificuldade: d.dif });
    setTimeout(function () {
      try { var c = window.BTJog && window.BTJog.desafio && window.BTJog.desafio(), o = window.BTJog && window.BTJog.ler && window.BTJog.ler(), h = window.BTJog.hoje();
        if (c && c[0] === d.id && o && o.days && o.days[h] && o.days[h].c) ev('desafio_concluido', { jogo: d.id }); } catch (x) {}
    }, 1500);
  });
  document.addEventListener('bt:oficina', function (e) { ev('oficina_resultado', { ferramenta: (e && e.detail && e.detail.ferramenta) || '' }); });
  window.addEventListener('appinstalled', function () { ev('app_instalado'); });
  var p = location.pathname.replace(/^\/(pt|no|es)\//, '/');
  if (/^\/(album|minha-pagina|my-page|min-side|mi-pagina)\/?$/.test(p) || /album\/?$/.test(location.pathname)) ev('album_aberto');
})();
