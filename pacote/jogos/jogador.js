/* Boreal Saga Play: desafio do dia, sequência de dias e meta da semana.
   Tudo fica neste aparelho (localStorage, chave bt_jog_v1). O desafio é o mesmo para todos:
   o dia muda à meia-noite da Noruega. Os pacotes ganhos ficam em "pend" e o álbum os recolhe
   quando abre (album.js, creditar). */
(function () {
  'use strict';
  if (window.BTJog) return;
  var KEY = 'bt_jog_v1', META = 5, P = location.pathname;
  var L = P.indexOf('/pt/') === 0 ? 'pt' : P.indexOf('/no/') === 0 ? 'no' : P.indexOf('/es/') === 0 ? 'es' : 'en';
  var TX = {
    pt: { desafio: 'Desafio do dia', jogar: 'Jogar agora', feito: 'Concluído hoje', seq: 'Sequência', dias: function (n) { return n + (n === 1 ? ' dia' : ' dias'); },
      semana: 'Meta da semana', vencer: function (n, m) { return 'Vença ' + m + ' jogos diferentes (' + n + '/' + m + ')'; }, semOk: 'Meta cumprida',
      bonus: 'Pacote de bônus a cada 7 dias seguidos', muda: 'Muda à meia-noite da Noruega.', cont: 'Continuar', album: 'Abrir o álbum',
      tDesafio: 'Desafio do dia cumprido: +1 pacote!', tSeq: function (n) { return n + ' dias seguidos: +2 pacotes de bônus!'; }, tSem: 'Meta da semana cumprida: +1 pacote!', pacotes: 'pacote(s) esperando no álbum' },
    en: { desafio: 'Daily challenge', jogar: 'Play now', feito: 'Done today', seq: 'Streak', dias: function (n) { return n + (n === 1 ? ' day' : ' days'); },
      semana: 'Weekly goal', vencer: function (n, m) { return 'Win ' + m + ' different games (' + n + '/' + m + ')'; }, semOk: 'Goal reached',
      bonus: 'Bonus pack every 7 days in a row', muda: 'Changes at midnight in Norway.', cont: 'Continue', album: 'Open the album',
      tDesafio: 'Daily challenge done: +1 pack!', tSeq: function (n) { return n + ' days in a row: +2 bonus packs!'; }, tSem: 'Weekly goal reached: +1 pack!', pacotes: 'pack(s) waiting in the album' },
    no: { desafio: 'Dagens utfordring', jogar: 'Spill nå', feito: 'Fullført i dag', seq: 'Rekke', dias: function (n) { return n + (n === 1 ? ' dag' : ' dager'); },
      semana: 'Ukens mål', vencer: function (n, m) { return 'Vinn ' + m + ' ulike spill (' + n + '/' + m + ')'; }, semOk: 'Målet er nådd',
      bonus: 'Bonuspakke for hver 7. dag på rad', muda: 'Skifter ved midnatt i Norge.', cont: 'Fortsett', album: 'Åpne albumet',
      tDesafio: 'Dagens utfordring fullført: +1 pakke!', tSeq: function (n) { return n + ' dager på rad: +2 bonuspakker!'; }, tSem: 'Ukens mål nådd: +1 pakke!', pacotes: 'pakke(r) venter i albumet' },
    es: { desafio: 'Reto del día', jogar: 'Jugar ahora', feito: 'Hecho hoy', seq: 'Racha', dias: function (n) { return n + (n === 1 ? ' día' : ' días'); },
      semana: 'Meta de la semana', vencer: function (n, m) { return 'Supera ' + m + ' juegos distintos (' + n + '/' + m + ')'; }, semOk: 'Meta cumplida',
      bonus: 'Sobre de bonificación cada 7 días seguidos', muda: 'Cambia a medianoche en Noruega.', cont: 'Continuar', album: 'Abrir el álbum',
      tDesafio: '¡Reto del día cumplido: +1 sobre!', tSeq: function (n) { return '¡' + n + ' días seguidos: +2 sobres de bonificación!'; }, tSem: '¡Meta de la semana cumplida: +1 sobre!', pacotes: 'sobre(s) esperando en el álbum' }
  }[L];
  var ALB = { pt: '/pt/album/', en: '/album/', no: '/no/album/', es: '/es/album/' }[L];

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function hoje() {
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Oslo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
    catch (e) { return new Date().toISOString().slice(0, 10); }
  }
  function dn(s) { var p = s.split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000); }
  function semana(s) { /* ISO: ano-Wnn */
    var n = dn(s), dow = (n + 3) % 7, qui = n - dow + 3, ano = new Date(qui * 86400000).getUTCFullYear(), j1 = dn(ano + '-01-01');
    return ano + '-W' + String(Math.floor((qui - j1) / 7) + 1).padStart(2, '0');
  }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  function vazio() { return { v: 1, days: {}, weeks: {}, pend: 0 }; }
  function ler() {
    var o; try { o = JSON.parse(lsGet(KEY) || 'null'); } catch (e) { o = null; }
    if (!o || o.v !== 1) o = vazio();
    o.days = o.days || {}; o.weeks = o.weeks || {}; o.pend = parseInt(o.pend, 10) > 0 ? parseInt(o.pend, 10) : 0;
    return o;
  }
  function gravar(o) {
    var corte = dn(hoje()) - 120;
    Object.keys(o.days).forEach(function (d) { if (dn(d) < corte) delete o.days[d]; });
    lsSet(KEY, JSON.stringify(o));
  }

  function lista() { return (window.BT_JOGOS || {})[L] || []; }
  function carregar(cb) {
    if (lista().length) return cb();
    var s = document.createElement('script'); s.src = '/g/progresso-dados.js?v=1'; s.onload = cb; s.onerror = function () {}; document.head.appendChild(s);
  }
  function desafioDe(d) { var l = lista(); if (!l.length) return null; return l[hash('boreal-saga-' + d) % l.length]; }
  function sequencia(o) {
    var d = hoje(), n = dn(d), c = 0;
    if (!(o.days[d] && o.days[d].c)) n--;
    for (;;) {
      var k = new Date(n * 86400000).toISOString().slice(0, 10);
      if (o.days[k] && o.days[k].c) { c++; n--; } else break;
    }
    return c;
  }
  function vencidosSemana(o) {
    var wk = semana(hoje()), ids = {};
    Object.keys(o.days).forEach(function (d) { if (semana(d) === wk) (o.days[d].w || []).forEach(function (i) { ids[i] = 1; }); });
    return Object.keys(ids).length;
  }

  function aviso(msg) {
    var e = document.createElement('div'); e.setAttribute('role', 'status');
    e.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:2147483000;background:#2a1a55;color:#fff;border:2px solid #f5a800;border-radius:14px;padding:12px 18px;font:700 15px/1.3 system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.45);max-width:92vw;text-align:center';
    e.textContent = '🎁 ' + msg; document.body.appendChild(e); setTimeout(function () { e.remove(); }, 5200);
  }

  function jogoSemana() { var l = lista(); if (!l.length) return null; return l[hash('boreal-semana-' + semana(hoje())) % l.length]; }
  function conta() { try { return JSON.parse(lsGet('bt_alb_conta') || 'null'); } catch (e) { return null; } }
  function enviarPlacar(id, pts) {
    var c = conta(), js = jogoSemana(); if (!c || !js || js[0] !== id || !(pts > 0)) return;
    var api = ((window.BT_CAT && window.BT_CAT.api) || 'https://api.dsnorge.com/boreal').replace(/\/$/, '');
    var f = new URLSearchParams(); f.set('acao', 'placar_enviar'); f.set('sessao', c.s); f.set('semana', semana(hoje())); f.set('jogo', id); f.set('pontos', String(Math.round(pts)));
    try { fetch(api + '/album.php', { method: 'POST', body: f }).catch(function () {}); } catch (e) {}
  }
  function vitoria(id, pts) {
    carregar(function () {
      enviarPlacar(id, pts);
      var o = ler(), d = hoje(), dia = o.days[d] || (o.days[d] = { w: [], c: 0 }), msgs = [];
      if (dia.w.indexOf(id) < 0) dia.w.push(id);
      var ch = desafioDe(d);
      if (ch && ch[0] === id && !dia.c) {
        dia.c = 1; o.pend += 1; msgs.push(TX.tDesafio);
        var s = sequencia(o); if (s > 0 && s % 7 === 0) { o.pend += 2; msgs.push(TX.tSeq(s)); }
      }
      var wk = semana(d);
      if (!(o.weeks[wk] && o.weeks[wk].p) && vencidosSemana(o) >= META) { o.weeks[wk] = { p: 1 }; o.pend += 1; msgs.push(TX.tSem); }
      gravar(o);
      msgs.forEach(function (m, i) { setTimeout(function () { aviso(m); }, 900 + i * 5400); });
    });
  }
  document.addEventListener('bt:vitoria', function (e) { if (e && e.detail && e.detail.id) vitoria(e.detail.id, e.detail.score); });

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function render(el) {
    if (!el) return;
    carregar(function () {
      var o = ler(), d = hoje(), ch = desafioDe(d), feito = !!(o.days[d] && o.days[d].c), seq = sequencia(o), n = Math.min(META, vencidosSemana(o)), wk = semana(d);
      var semOk = !!(o.weeks[wk] && o.weeks[wk].p) || n >= META;
      var ult = null; try { ult = JSON.parse(lsGet('bt_ult') || 'null'); } catch (e) {}
      var h = '<div class="bj-card">';
      h += '<div class="bj-topo"><span class="bj-sel">' + esc(TX.desafio) + '</span><span class="bj-seq" title="' + esc(TX.seq) + '">🔥 ' + esc(TX.dias(seq)) + '</span></div>';
      if (ch) h += '<a class="bj-jogo' + (feito ? ' bj-ok' : '') + '" href="' + esc(ch[2]) + '"><b>' + esc(ch[1]) + '</b><span>' + esc(feito ? '✓ ' + TX.feito : TX.jogar + ' →') + '</span></a>';
      h += '<div class="bj-semana"><div class="bj-barra"><i style="width:' + Math.round(n * 100 / META) + '%"></i></div><p>' + esc(TX.semana) + ': ' + esc(semOk ? TX.semOk : TX.vencer(n, META)) + '</p></div>';
      h += '<p class="bj-nota">' + esc(TX.bonus) + ' · ' + esc(TX.muda) + '</p>';
      if (o.pend > 0) h += '<a class="bj-pend" href="' + ALB + '">🎁 ' + o.pend + ' ' + esc(TX.pacotes) + ' — ' + esc(TX.album) + '</a>';
      if (ult && ult.u && ult.u !== (ch && ch[2])) h += '<a class="bj-cont" href="' + esc(ult.u) + '">↩ ' + esc(TX.cont) + '</a>';
      h += '</div>';
      el.innerHTML = h;
    });
  }
  window.BTJog = { jogoSemana: function () { return jogoSemana(); }, semana: function () { return semana(hoje()); }, conta: conta, render: render, vitoria: vitoria, desafio: function () { return desafioDe(hoje()); }, sequencia: function () { return sequencia(ler()); }, hoje: hoje, ler: ler };
  document.querySelectorAll('[data-desafio]').forEach(render);
})();
