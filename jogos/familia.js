/* Painel da familia (Clube Boreal): jogadores da conta, ranking, metas da semana e ultimas partidas. */
(function () {
  'use strict';
  var root = document.getElementById('familia'), BJ = window.BTJogadores;
  if (!root) return;
  var L = root.getAttribute('data-lang') || 'pt', CLUBE = root.getAttribute('data-clube') || '', PLANOS = root.getAttribute('data-planos') || '';
  var TX = {
    pt: { entrar: 'Entre com a sua conta do Clube para ver o painel da família.', entrarb: 'Entrar no Clube', plano: 'O painel da família é do Clube Boreal.', planob: 'Ver os planos', carregando: 'Carregando…', erro: 'Não foi possível carregar agora. Tente de novo mais tarde.',
      jogadores: 'Jogadores', ranking: 'Ranking da família', rankd: 'Ordenado por ouros e vitórias.', mais: 'Mais jogou', ouros: 'Mais ouros', metas: 'Metas da semana', metad: 'Ouro em 3 jogos diferentes rende 1 pacote de figurinhas no Álbum.', ult: 'Últimas partidas', vazio: 'Ainda não há partidas guardadas.',
      part: 'partidas', vit: 'vitórias', der: 'derrotas', seq: 'dias seguidos', duelos: 'Duelos', ven: 'V', dr: 'D', em: 'E', editar: 'Editar nome e avatar', novo: '+ Novo jogador', apagarh: 'Apagar histórico', apagarj: 'Apagar jogador', conf: 'Toque de novo para confirmar', main: 'Principal',
      pago: 'Pacote enviado ao Álbum', sem: 'sem partidas', venceu: 'Vitória', perdeu: 'Derrota', pts: 'pts', dif: ['Fácil', 'Normal', 'Difícil', 'Lendário'], priv: 'Estes dados ficam na conta do Clube e só o titular os vê. Dá para apagar o histórico de cada jogador a qualquer momento.' },
    en: { entrar: 'Sign in to your Club account to see the family panel.', entrarb: 'Sign in to the Club', plano: 'The family panel is part of the Boreal Club.', planob: 'See the plans', carregando: 'Loading…', erro: 'Could not load right now. Please try again later.',
      jogadores: 'Players', ranking: 'Family ranking', rankd: 'Sorted by golds and wins.', mais: 'Played the most', ouros: 'Most golds', metas: 'Weekly goals', metad: 'Gold in 3 different games earns 1 sticker pack in the Album.', ult: 'Latest games', vazio: 'No games saved yet.',
      part: 'games', vit: 'wins', der: 'losses', seq: 'days in a row', duelos: 'Duels', ven: 'W', dr: 'L', em: 'D', editar: 'Edit name and avatar', novo: '+ New player', apagarh: 'Delete history', apagarj: 'Delete player', conf: 'Tap again to confirm', main: 'Main',
      pago: 'Pack sent to the Album', sem: 'no games', venceu: 'Win', perdeu: 'Loss', pts: 'pts', dif: ['Easy', 'Normal', 'Hard', 'Legendary'], priv: 'This data stays in the Club account and only the account holder sees it. You can delete each player\u2019s history at any time.' },
    no: { entrar: 'Logg inn med klubbkontoen din for å se familiepanelet.', entrarb: 'Logg inn i klubben', plano: 'Familiepanelet er en del av Boreal-klubben.', planob: 'Se planene', carregando: 'Laster…', erro: 'Kunne ikke laste nå. Prøv igjen senere.',
      jogadores: 'Spillere', ranking: 'Familierangering', rankd: 'Sortert etter gull og seire.', mais: 'Spilte mest', ouros: 'Mest gull', metas: 'Ukens mål', metad: 'Gull i 3 ulike spill gir 1 klistremerkepakke i albumet.', ult: 'Siste spill', vazio: 'Ingen spill lagret ennå.',
      part: 'spill', vit: 'seire', der: 'tap', seq: 'dager på rad', duelos: 'Dueller', ven: 'S', dr: 'T', em: 'U', editar: 'Endre navn og avatar', novo: '+ Ny spiller', apagarh: 'Slett historikk', apagarj: 'Slett spiller', conf: 'Trykk igjen for å bekrefte', main: 'Hovedspiller',
      pago: 'Pakke sendt til albumet', sem: 'ingen spill', venceu: 'Seier', perdeu: 'Tap', pts: 'p', dif: ['Lett', 'Normal', 'Vanskelig', 'Legendarisk'], priv: 'Disse dataene ligger i klubbkontoen, og bare kontoeieren ser dem. Du kan slette historikken til hver spiller når som helst.' },
    es: { entrar: 'Entra con tu cuenta del Club para ver el panel familiar.', entrarb: 'Entrar al Club', plano: 'El panel familiar es del Club Boreal.', planob: 'Ver los planes', carregando: 'Cargando…', erro: 'No se pudo cargar ahora. Inténtalo más tarde.',
      jogadores: 'Jugadores', ranking: 'Ranking familiar', rankd: 'Ordenado por oros y victorias.', mais: 'Más partidas', ouros: 'Más oros', metas: 'Metas de la semana', metad: 'Oro en 3 juegos distintos da 1 sobre de cromos en el Álbum.', ult: 'Últimas partidas', vazio: 'Aún no hay partidas guardadas.',
      part: 'partidas', vit: 'victorias', der: 'derrotas', seq: 'días seguidos', duelos: 'Duelos', ven: 'V', dr: 'D', em: 'E', editar: 'Editar nombre y avatar', novo: '+ Nuevo jugador', apagarh: 'Borrar historial', apagarj: 'Borrar jugador', conf: 'Toca otra vez para confirmar', main: 'Principal',
      pago: 'Sobre enviado al Álbum', sem: 'sin partidas', venceu: 'Victoria', perdeu: 'Derrota', pts: 'pts', dif: ['Fácil', 'Normal', 'Difícil', 'Legendario'], priv: 'Estos datos se guardan en la cuenta del Club y solo los ve el titular. Puedes borrar el historial de cada jugador cuando quieras.' }
  }[L] || null;
  if (!TX) return;
  var MED = ['', '\uD83E\uDD49', '\uD83E\uDD48', '\uD83E\uDD47'];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function titulos() { var m = {}; ((window.BT_JOGOS || {})[L] || []).forEach(function (g) { m[g[0]] = { t: g[1], u: g[2] }; }); return m; }
  function data(s) { try { return new Date(String(s).replace(' ', 'T') + 'Z').toLocaleString(L === 'no' ? 'nb' : L, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return s; } }
  function nomeDe(j) { return (j.avatar ? j.avatar + ' ' : '') + (j.apelido || (j.slot === 1 ? TX.main : String(j.slot))); }
  var conf = null;

  function msg(h) { root.innerHTML = '<div class="fm-card fm-msg">' + h + '</div>'; }
  function carregarTudo() {
    if (!BJ) { msg('<p>' + esc(TX.erro) + '</p>'); return; }
    if (!BJ.conta()) { msg('<p>' + esc(TX.entrar) + '</p><p><a class="fm-btn" href="' + esc(CLUBE) + '">' + esc(TX.entrarb) + '</a></p>'); return; }
    msg('<p>' + esc(TX.carregando) + '</p>');
    BJ.painel(true).then(desenhar).catch(function (e) {
      BJ.post('jog_perfis').then(function (r) {
        if (r && r.erro === 'clube') msg('<p>' + esc(TX.plano) + '</p><p><a class="fm-btn" href="' + esc(PLANOS) + '">' + esc(TX.planob) + '</a></p>');
        else msg('<p>' + esc(TX.erro) + '</p>');
      }).catch(function () { msg('<p>' + esc(TX.erro) + '</p>'); });
    });
  }

  function desenhar(r) {
    var J = r.jogadores || [], tit = titulos(), h = '';
    var tem = J.filter(function (j) { return j.partidas > 0; });
    h += '<section class="fm-sec"><h2>' + esc(TX.jogadores) + '</h2><div class="fm-grade">';
    J.forEach(function (j) {
      h += '<article class="fm-card fm-j"><h3>' + esc(nomeDe(j)) + '</h3>'
        + '<p class="fm-med"><span title="1">' + MED[3] + ' ' + j.ouro + '</span><span>' + MED[2] + ' ' + j.prata + '</span><span>' + MED[1] + ' ' + j.bronze + '</span></p>'
        + '<p class="fm-n"><b>' + j.partidas + '</b> ' + esc(TX.part) + ' · <b>' + j.vitorias + '</b> ' + esc(TX.vit) + ' · <b>' + j.derrotas + '</b> ' + esc(TX.der) + '</p>'
        + '<p class="fm-n">\uD83D\uDD25 <b>' + j.sequencia + '</b> ' + esc(TX.seq) + '</p>'
        + (j.duelos && (j.duelos.v + j.duelos.d + j.duelos.e) ? '<p class="fm-n">\u2694\uFE0F ' + esc(TX.duelos) + ': ' + j.duelos.v + esc(TX.ven) + ' · ' + j.duelos.d + esc(TX.dr) + ' · ' + j.duelos.e + esc(TX.em) + '</p>' : '')
        + '<div class="fm-acoes"><button type="button" class="fm-b" data-ed="' + j.slot + '">\u270E ' + esc(TX.editar) + '</button>'
        + '<button type="button" class="fm-b' + (conf === 'h' + j.slot ? ' conf' : '') + '" data-ah="' + j.slot + '">' + esc(conf === 'h' + j.slot ? TX.conf : TX.apagarh) + '</button>'
        + (j.slot >= 2 ? '<button type="button" class="fm-b' + (conf === 'j' + j.slot ? ' conf' : '') + '" data-aj="' + j.slot + '">' + esc(conf === 'j' + j.slot ? TX.conf : TX.apagarj) + '</button>' : '') + '</div></article>';
    });
    if (J.length < 4) h += '<article class="fm-card fm-novo"><button type="button" class="fm-b fm-b-p" data-novo="1">' + esc(TX.novo) + '</button></article>';
    h += '</div></section>';

    if (tem.length) {
      var ord = tem.slice().sort(function (a, b) { return b.ouro - a.ouro || b.vitorias - a.vitorias || b.partidas - a.partidas; });
      var mj = tem.slice().sort(function (a, b) { return b.partidas - a.partidas; })[0], mo = ord[0];
      h += '<section class="fm-sec"><h2>' + esc(TX.ranking) + '</h2><p class="fm-d">' + esc(TX.rankd) + '</p><ol class="fm-rank">';
      ord.forEach(function (j, i) { h += '<li><span class="fm-pos">' + (i < 3 ? MED[3 - i] : (i + 1)) + '</span><span class="fm-nm">' + esc(nomeDe(j)) + '</span><span class="fm-pt">' + MED[3] + ' ' + j.ouro + ' · ' + j.vitorias + ' ' + esc(TX.vit) + '</span></li>'; });
      h += '</ol><p class="fm-d">\uD83C\uDFC5 ' + esc(TX.mais) + ': <b>' + esc(nomeDe(mj)) + '</b> (' + mj.partidas + ') · ' + MED[3] + ' ' + esc(TX.ouros) + ': <b>' + esc(nomeDe(mo)) + '</b> (' + mo.ouro + ')</p></section>';
    }

    h += '<section class="fm-sec"><h2>' + esc(TX.metas) + '</h2><p class="fm-d">' + esc(TX.metad) + '</p><div class="fm-metas">';
    J.forEach(function (j) {
      var m = j.meta || { ouros: 0, alvo: 3, pago: false };
      h += '<div class="fm-meta"><span class="fm-nm">' + esc(nomeDe(j)) + '</span><span class="fm-barra"><i style="width:' + Math.round(Math.min(m.ouros, m.alvo) * 100 / m.alvo) + '%"></i></span><span class="fm-pt">' + m.ouros + '/' + m.alvo + (m.pago ? ' \uD83C\uDF81' : '') + '</span></div>';
    });
    h += '</div></section>';

    h += '<section class="fm-sec"><h2>' + esc(TX.ult) + '</h2>';
    var algum = false;
    J.forEach(function (j) {
      if (!j.ultimas || !j.ultimas.length) return; algum = true;
      h += '<details class="fm-det"><summary>' + esc(nomeDe(j)) + '</summary><ul class="fm-ult">';
      j.ultimas.forEach(function (u) {
        var g = tit[u.jogo], nm = g ? '<a href="' + esc(g.u) + '">' + esc(g.t) + '</a>' : esc(u.jogo);
        h += '<li>' + (u.res === 'v' ? (u.medalha ? MED[u.medalha] : '\u2705') : '\u274C') + ' ' + nm + ' <small>' + esc(TX.dif[u.dif] || '') + ' · ' + u.pontos + ' ' + esc(TX.pts) + ' · ' + esc(data(u.em)) + '</small></li>';
      });
      h += '</ul></details>';
    });
    if (!algum) h += '<p class="fm-d">' + esc(TX.vazio) + '</p>';
    h += '</section><p class="fm-d fm-priv">' + esc(TX.priv) + '</p>';
    root.innerHTML = h;
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var rec = function () { conf = null; BJ.painel(true).then(desenhar).catch(carregarTudo); };
    if (b.hasAttribute('data-ed')) { BJ.abrirPainel(document.body, rec, parseInt(b.getAttribute('data-ed'), 10)); return; }
    if (b.hasAttribute('data-novo')) { BJ.abrirPainel(document.body, rec, true); return; }
    var k = b.hasAttribute('data-ah') ? 'h' + b.getAttribute('data-ah') : b.hasAttribute('data-aj') ? 'j' + b.getAttribute('data-aj') : null; if (!k) return;
    if (conf !== k) { conf = k; BJ.painel().then(desenhar); setTimeout(function () { if (conf === k) { conf = null; BJ.painel().then(desenhar); } }, 4000); return; }
    var slot = parseInt(k.slice(1), 10);
    BJ.post(k[0] === 'h' ? 'jog_hist_apagar' : 'jog_perfil_apagar', { slot: slot }).then(function () {
      if (k[0] === 'j') { try { localStorage.removeItem('bt_alb_v1_p' + slot); if (parseInt(localStorage.getItem('bt_alb_perfil'), 10) === slot) localStorage.setItem('bt_alb_perfil', '1'); } catch (x) {} }
      BJ.carregar().then(rec);
    }).catch(rec);
  });

  function iniciar() { if (window.BTJogadores) { BJ = window.BTJogadores; carregarTudo(); } else setTimeout(iniciar, 150); }
  iniciar();
})();
