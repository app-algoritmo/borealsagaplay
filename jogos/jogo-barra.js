/* Barra de ferramentas da página do jogo: o botão do controle abre o jogo em tela cheia. */
(function () {
  'use strict';
  var b = document.querySelector('.btn-jogar-cheia'); if (!b) return;
  b.addEventListener('click', function () {
    var j = document.querySelector('.jogo-jogar'), c = document.querySelector('.jogo');
    if (c && c.scrollIntoView) c.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(function () { if (j) j.click(); }, 250);
  });
})();
