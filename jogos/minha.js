/* Minha Página — Boreal Saga Play. Hub depois do login: resumo do álbum e atalhos.
   Usa a mesma conta (sessão em localStorage) do Álbum. Sem bibliotecas. */
(function () {
  'use strict';
  var root = document.getElementById('minha'), CAT = window.BT_CAT || {};
  if (!root) return;
  var L = root.getAttribute('data-lang') || 'pt', API = CAT.api || '', SK = 'bt_alb_conta';
  var TXT = {"pt": {"ola": "Você está conectado como", "colados": "figurinhas coladas de", "brasas": "brasas", "cards": [["Álbum de Figurinhas", "Abra pacotes, cole figurinhas e troque repetidas com outros jogadores.", "Abrir o Álbum"], ["Meu Progresso", "Jogos vencidos e medalhas por dificuldade.", "Ver meu progresso"], ["Clube Boreal Saga Play", "Sem anúncios, pacotes extras, certificado e até 4 jogadores. 7 dias grátis.", "Conhecer o Clube"], ["Seja afiliado", "O programa de afiliados está em preparação, junto com a loja.", "Em breve"]], "conta_t": "Conta", "c_txt": "Entre com seu e-mail para levar o álbum a outros aparelhos. Sem senha: você recebe um link.", "c_email": "Seu e-mail", "c_aceite": "Tenho 13 anos ou mais e aceito que o Boreal Saga Play guarde meu e-mail e o progresso do meu álbum para sincronizar entre aparelhos. Posso sair e apagar tudo quando quiser.", "c_enviar": "Enviar link de acesso", "c_enviado": "Se o e-mail estiver correto, o link chegou. Ele vale por 15 minutos.", "c_sair": "Sair da conta", "c_erro": "Não foi possível falar com o servidor. Tente de novo mais tarde.", "c_link_inv": "Esse link venceu ou já foi usado. Peça outro.", "c_ent": "Você entrou. Seu álbum foi sincronizado.", "c_email_inv": "Confira o e-mail e marque o aceite."}, "en": {"ola": "You are signed in as", "colados": "stickers pasted out of", "brasas": "embers", "cards": [["Sticker Album", "Open packs, paste stickers and trade duplicates with other players.", "Open the Album"], ["My Progress", "Games won and medals by difficulty.", "See my progress"], ["Boreal Saga Play Club", "No ads, extra packs, a certificate and up to 4 players. 7 days free.", "Meet the Club"], ["Become an affiliate", "The affiliate programme is in the works, together with the shop.", "Coming soon"]], "conta_t": "Account", "c_txt": "Sign in with your email to take the album to other devices. No password: you get a link.", "c_email": "Your email", "c_aceite": "I am 13 or older and I agree that Boreal Saga Play stores my email and my album progress to sync between devices. I can sign out and delete everything at any time.", "c_enviar": "Send sign-in link", "c_enviado": "If the email is correct, the link has arrived. It is valid for 15 minutes.", "c_sair": "Sign out", "c_erro": "Could not reach the server. Try again later.", "c_link_inv": "This link has expired or was already used. Ask for another.", "c_ent": "You are signed in. Your album was synced.", "c_email_inv": "Check the email and tick the agreement."}, "no": {"ola": "Du er logget inn som", "colados": "klistremerker limt inn av", "brasas": "glør", "cards": [["Klistremerkealbum", "Åpne pakker, lim inn klistremerker og bytt dubletter med andre spillere.", "Åpne albumet"], ["Min fremgang", "Vunne spill og medaljer etter vanskelighetsgrad.", "Se fremgangen min"], ["Boreal Saga Play-klubben", "Uten annonser, ekstra pakker, sertifikat og opptil 4 spillere. 7 dager gratis.", "Se klubben"], ["Bli affiliate", "Affiliate-programmet er under arbeid, sammen med butikken.", "Kommer snart"]], "conta_t": "Konto", "c_txt": "Logg inn med e-posten din for å ta albumet med til andre enheter. Uten passord: du får en lenke.", "c_email": "E-posten din", "c_aceite": "Jeg er 13 år eller eldre og samtykker til at Boreal Saga Play lagrer e-posten min og albumfremgangen min for synkronisering mellom enheter. Jeg kan logge ut og slette alt når som helst.", "c_enviar": "Send innloggingslenke", "c_enviado": "Hvis e-posten er riktig, er lenken sendt. Den gjelder i 15 minutter.", "c_sair": "Logg ut", "c_erro": "Kunne ikke nå serveren. Prøv igjen senere.", "c_link_inv": "Denne lenken er utløpt eller allerede brukt. Be om en ny.", "c_ent": "Du er logget inn. Albumet ditt er synkronisert.", "c_email_inv": "Sjekk e-posten og kryss av for samtykket."}, "es": {"ola": "Has entrado como", "colados": "cromos pegados de", "brasas": "brasas", "cards": [["Álbum de cromos", "Abre sobres, pega cromos e intercambia repetidos con otros jugadores.", "Abrir el Álbum"], ["Mi progreso", "Juegos ganados y medallas por dificultad.", "Ver mi progreso"], ["Club Boreal Saga Play", "Sin anuncios, sobres extra, certificado y hasta 4 jugadores. 7 días gratis.", "Conocer el Club"], ["Hazte afiliado", "El programa de afiliados está en preparación, junto con la tienda.", "Próximamente"]], "conta_t": "Cuenta", "c_txt": "Entra con tu correo para llevar el álbum a otros dispositivos. Sin contraseña: recibes un enlace.", "c_email": "Tu correo", "c_aceite": "Tengo 13 años o más y acepto que Boreal Saga Play guarde mi correo y el progreso de mi álbum para sincronizar entre dispositivos. Puedo salir y borrar todo cuando quiera.", "c_enviar": "Enviar enlace de acceso", "c_enviado": "Si el correo es correcto, el enlace ya llegó. Vale 15 minutos.", "c_sair": "Cerrar sesión", "c_erro": "No se pudo contactar con el servidor. Inténtalo más tarde.", "c_link_inv": "Ese enlace caducó o ya se usó. Pide otro.", "c_ent": "Has entrado. Tu álbum se sincronizó.", "c_email_inv": "Revisa el correo y marca la aceptación."}};
  var TX = TXT[L] || TXT.en;
  var LINKS = [root.getAttribute('data-album'), root.getAttribute('data-prog'), root.getAttribute('data-clube') || '', ''];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function conta() { try { return JSON.parse(lsGet(SK) || 'null'); } catch (e) { return null; } }
  function post(acao, d) {
    var f = new URLSearchParams(); f.set('acao', acao); Object.keys(d || {}).forEach(function (k) { f.set(k, d[k]); });
    return fetch(API.replace(/\/$/, '') + '/album.php', { method: 'POST', body: f }).then(function (r) { return r.json(); });
  }
  var msg = el('p', 'mp-msg'); msg.setAttribute('role', 'status'); msg.setAttribute('aria-live', 'polite');
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function aviso(t) { msg.textContent = t; }
  var resumo = null; /* {n, brasas} vindo do servidor, quando há conta */

  function localResumo() {
    try {
      var s = JSON.parse(lsGet('bt_alb_v1') || 'null'); if (!s) return null;
      return { n: Object.keys(s.stuck || {}).length, brasas: parseInt(s.ember, 10) || 0 };
    } catch (e) { return null; }
  }
  function desenhar() {
    var c = conta(), r = resumo || localResumo(), total = CAT.total || 0, h = '';
    if (c) {
      h += '<section class="mp-box"><p class="mp-ola">' + esc(TX.ola) + ' <b>' + esc(c.email) + '</b></p><p><button type="button" class="mp-btn mp-sair">' + esc(TX.c_sair) + '</button></p></section>';
    } else if (API) {
      h += '<form class="mp-box mp-form" novalidate><h2>' + esc(TX.conta_t) + '</h2><p>' + esc(TX.c_txt) + '</p>' +
        '<p><input type="email" class="mp-email" autocomplete="email" placeholder="' + esc(TX.c_email) + '" aria-label="' + esc(TX.c_email) + '" maxlength="190"></p>' +
        '<p><label class="mp-aceite"><input type="checkbox" class="mp-ok"> <span>' + esc(TX.c_aceite) + '</span></label></p>' +
        '<p><button type="submit" class="mp-btn mp-btn-p">' + esc(TX.c_enviar) + '</button></p></form>';
    }
    if (r && total) {
      var pc = Math.min(100, Math.round(r.n * 100 / total));
      h += '<section class="mp-box"><p class="mp-prog"><b>' + r.n + '</b> ' + esc(TX.colados) + ' <b>' + total + '</b> · ' + r.brasas + ' ' + esc(TX.brasas) + '</p><div class="mp-barra" aria-hidden="true"><i style="width:' + pc + '%"></i></div></section>';
    }
    h += '<ul class="mp-cards">' + TX.cards.map(function (cd, i) {
      var link = LINKS[i];
      return link ? '<li><a class="mp-card" href="' + esc(link) + '"><h2>' + esc(cd[0]) + '</h2><p>' + esc(cd[1]) + '</p><span class="mp-go">' + esc(cd[2]) + ' →</span></a></li>'
        : '<li><div class="mp-card mp-breve" aria-disabled="true"><h2>' + esc(cd[0]) + '</h2><p>' + esc(cd[1]) + '</p><span class="mp-go">' + esc(cd[2]) + '</span></div></li>';
    }).join('') + '</ul>';
    root.innerHTML = ''; root.appendChild(msg); var corpo = el('div', '', h); root.appendChild(corpo);
    var sair = root.querySelector('.mp-sair');
    if (sair) sair.onclick = function () { var c0 = conta(); lsDel(SK); resumo = null; if (c0) post('sair', { sessao: c0.s }).catch(function () {}); desenhar(); };
    var f = root.querySelector('.mp-form');
    if (f) f.onsubmit = function (e) {
      e.preventDefault();
      var em = f.querySelector('.mp-email').value.trim(), ok = f.querySelector('.mp-ok').checked;
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em) || !ok) { aviso(TX.c_email_inv); return; }
      post('entrar', { email: em, idioma: L, consentimento: '1' }).then(function (r2) { aviso(r2.ok ? TX.c_enviado : TX.c_erro); }).catch(function () { aviso(TX.c_erro); });
    };
  }
  function carregar() {
    var c = conta(); if (!c || !API) return;
    post('obter', { sessao: c.s }).then(function (r) {
      if (!r.ok) { if (r.erro === 'sessao') { lsDel(SK); desenhar(); } return; }
      if (r.dados) {
        var ids = {}; (CAT.itens || []).forEach(function (x) { ids[x.i] = 1; });
        var tem = Object.keys(ids).length > 0, n = 0;
        (r.dados.stuck || []).forEach(function (i) { if (!tem || ids[i]) n++; });
        resumo = { n: n, brasas: parseInt(r.dados.ember, 10) || 0 };
      }
      desenhar();
    }).catch(function () {});
  }
  var m = /#entrar=([a-f0-9]{64})/.exec(location.hash);
  desenhar();
  if (m && API) {
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    post('trocar', { token: m[1] }).then(function (r) {
      if (!r.ok) { aviso(TX.c_link_inv); return; }
      lsSet(SK, JSON.stringify({ s: r.sessao, email: r.email }));
      aviso(TX.c_ent); desenhar(); carregar();
    }).catch(function () { aviso(TX.c_erro); });
  } else carregar();
})();
