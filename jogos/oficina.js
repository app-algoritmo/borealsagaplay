/* Oficina Viking: seu nome em runas, nome viking, qual deus nórdico você é, mapa, linha do tempo e placar.
   Tudo roda no aparelho. Só o placar fala com o servidor (e só quando há conta). */
(function () {
  'use strict';
  var P = location.pathname, L = P.indexOf('/pt/') === 0 ? 'pt' : P.indexOf('/no/') === 0 ? 'no' : P.indexOf('/es/') === 0 ? 'es' : 'en';
  var PRE = { pt: '/pt/', en: '/', no: '/no/', es: '/es/' }[L];
  var SLUG = {
    pt: { hub: 'oficina-viking', runas: 'seu-nome-em-runas', nome: 'seu-nome-viking', deus: 'qual-deus-nordico-voce-e', mapa: 'mapa-do-mundo-viking', linha: 'linha-do-tempo-viking', retrato: 'retrato-viking', atelie: 'atelie-de-pintura' },
    en: { hub: 'viking-workshop', runas: 'your-name-in-runes', nome: 'your-viking-name', deus: 'which-norse-god-are-you', mapa: 'viking-world-map', linha: 'viking-timeline', retrato: 'viking-portrait', atelie: 'painting-studio' },
    no: { hub: 'vikingverksted', runas: 'navnet-ditt-i-runer', nome: 'vikingnavnet-ditt', deus: 'hvilken-norron-gud-er-du', mapa: 'vikingverdenens-kart', linha: 'vikingtidens-tidslinje', retrato: 'vikingportrett', atelie: 'malerverksted' },
    es: { hub: 'taller-vikingo', runas: 'tu-nombre-en-runas', nome: 'tu-nombre-vikingo', deus: 'que-dios-nordico-eres', mapa: 'mapa-del-mundo-vikingo', linha: 'linea-del-tiempo-vikinga', retrato: 'retrato-vikingo', atelie: 'taller-de-pintura' }
  }[L];
  function url(k) { return PRE + SLUG[k] + '/'; }
  var TX = {
    pt: { instalar: 'Instalar o app no celular', hub: [['runas', '🪨', 'Seu nome em runas', 'Escreva seu nome no alfabeto dos vikings e baixe a imagem.'], ['nome', '⚔️', 'Seu nome viking', 'Descubra como você seria chamado numa saga.'], ['deus', '⚡', 'Qual deus nórdico é você?', 'Sete perguntas e um resultado entre dez deuses.'], ['mapa', '🗺️', 'Mapa do mundo viking', 'Toque num lugar e veja as histórias que passam por ele.'], ['linha', '⏳', 'Linha do tempo', 'Das primeiras incursões ao fim da Idade Média.'], ['retrato', '🛡️', 'Retrato viking 👑', 'Selfie com capacete, grátis. Retrato grátis para membros, ou com créditos.'], ['atelie', '🎨', 'Ateliê de pintura 👑', 'Pintura livre, por áreas ou pelos números. Para membros do Clube.']],
      seuNome: 'Seu nome', seuNomeDica: 'Digite seu nome…', antigo: 'Futhark Antigo (24 runas)', novo: 'Futhark Recente (16 runas, Era Viking)', fazer: 'Escrever em runas', baixar: 'Baixar imagem', compartilhar: 'Compartilhar', copiado: 'Link copiado',
      aviso: 'Transliteração aproximada: os vikings escreviam como falavam, sem regras fixas de ortografia.', masc: 'Masculino', fem: 'Feminino', gerar: 'Gerar meu nome', outro: 'Outro nome', filho: function (n, f) { return n + (f ? 'dóttir' : 'son'); },
      jogar: 'Fazer de novo', resultado: 'Seu resultado', pergunta: function (i, n) { return 'Pergunta ' + i + ' de ' + n; },
      semHist: 'Nenhuma história com este lugar ainda.', hist: function (n) { return n + (n === 1 ? ' história' : ' histórias'); }, toque: 'Toque num ponto do mapa.', mais: function (n) { return '+ ' + n + ' outras'; },
      sec: function (c) { return 'Século ' + rom(c); }, anos: function (n) { return n + ' histórias com data no título'; }, ir: 'Ir para',
      placar: 'Placar da semana', jogoSem: 'Jogo da semana', semConta: 'Entre na conta do Álbum para aparecer no placar.', semApelido: 'Escolha um apelido nas Trocas do Álbum para aparecer no placar.', vazio: 'Ninguém pontuou ainda. Seja o primeiro!', voce: 'você', pts: 'pts', jogarAgora: 'Jogar agora', erro: 'Placar indisponível agora.', aviso2: 'As pontuações vêm do aparelho de cada jogador: é uma brincadeira, sem prêmio.' },
    en: { instalar: 'Install the app on your phone', hub: [['runas', '🪨', 'Your name in runes', 'Write your name in the Viking alphabet and download the image.'], ['nome', '⚔️', 'Your Viking name', 'Find out what a saga would call you.'], ['deus', '⚡', 'Which Norse god are you?', 'Seven questions and a result among ten gods.'], ['mapa', '🗺️', 'Viking world map', 'Tap a place to see the stories that pass through it.'], ['linha', '⏳', 'Timeline', 'From the first raids to the end of the Middle Ages.'], ['retrato', '🛡️', 'Viking portrait 👑', 'Helmet on your selfie, free. Portrait free for members, or with credits.'], ['atelie', '🎨', 'Painting studio 👑', 'Free painting, by areas or by numbers. For Club members.']],
      seuNome: 'Your name', seuNomeDica: 'Type your name…', antigo: 'Elder Futhark (24 runes)', novo: 'Younger Futhark (16 runes, Viking Age)', fazer: 'Write in runes', baixar: 'Download image', compartilhar: 'Share', copiado: 'Link copied',
      aviso: 'Approximate transliteration: Vikings wrote the way they spoke, with no fixed spelling rules.', masc: 'Male', fem: 'Female', gerar: 'Get my name', outro: 'Another name', filho: function (n, f) { return n + (f ? 'dottir' : 'son'); },
      jogar: 'Do it again', resultado: 'Your result', pergunta: function (i, n) { return 'Question ' + i + ' of ' + n; },
      semHist: 'No stories with this place yet.', hist: function (n) { return n + (n === 1 ? ' story' : ' stories'); }, toque: 'Tap a point on the map.', mais: function (n) { return '+ ' + n + ' more'; },
      sec: function (c) { return ord(c) + ' century'; }, anos: function (n) { return n + ' stories with a date in the title'; }, ir: 'Jump to',
      placar: 'Weekly leaderboard', jogoSem: 'Game of the week', semConta: 'Sign in to your Album account to appear on the leaderboard.', semApelido: 'Pick a nickname in the Album Trades to appear on the leaderboard.', vazio: 'Nobody has scored yet. Be the first!', voce: 'you', pts: 'pts', jogarAgora: 'Play now', erro: 'Leaderboard unavailable right now.', aviso2: 'Scores come from each player’s device: it is just for fun, with no prize.' },
    no: { instalar: 'Installer appen på telefonen', hub: [['runas', '🪨', 'Navnet ditt i runer', 'Skriv navnet ditt med vikingenes alfabet og last ned bildet.'], ['nome', '⚔️', 'Vikingnavnet ditt', 'Finn ut hva en saga ville kalt deg.'], ['deus', '⚡', 'Hvilken norrøn gud er du?', 'Sju spørsmål og et resultat blant ti guder.'], ['mapa', '🗺️', 'Vikingverdenens kart', 'Trykk på et sted og se historiene som går innom.'], ['linha', '⏳', 'Tidslinje', 'Fra de første raidene til slutten av middelalderen.'], ['retrato', '🛡️', 'Vikingportrett 👑', 'Hjelm på selfien, gratis. Portrett gratis for medlemmer, eller med kreditter.'], ['atelie', '🎨', 'Malerverksted 👑', 'Fri maling, etter områder eller etter tall. For klubbmedlemmer.']],
      seuNome: 'Navnet ditt', seuNomeDica: 'Skriv navnet ditt …', antigo: 'Eldre futhark (24 runer)', novo: 'Yngre futhark (16 runer, vikingtid)', fazer: 'Skriv i runer', baixar: 'Last ned bilde', compartilhar: 'Del', copiado: 'Lenken er kopiert',
      aviso: 'Omtrentlig translitterasjon: vikingene skrev slik de snakket, uten faste rettskrivingsregler.', masc: 'Mann', fem: 'Kvinne', gerar: 'Lag navnet mitt', outro: 'Et annet navn', filho: function (n, f) { return n + (f ? 'sdatter' : 'sson'); },
      jogar: 'Gjør det på nytt', resultado: 'Resultatet ditt', pergunta: function (i, n) { return 'Spørsmål ' + i + ' av ' + n; },
      semHist: 'Ingen historier med dette stedet ennå.', hist: function (n) { return n + (n === 1 ? ' historie' : ' historier'); }, toque: 'Trykk på et punkt på kartet.', mais: function (n) { return '+ ' + n + ' til'; },
      sec: function (c) { return (c * 100) + '-tallet'; }, anos: function (n) { return n + ' historier med årstall i tittelen'; }, ir: 'Gå til',
      placar: 'Ukens poengliste', jogoSem: 'Ukens spill', semConta: 'Logg inn på albumkontoen for å være med på listen.', semApelido: 'Velg et kallenavn i albumets bytter for å være med på listen.', vazio: 'Ingen har poeng ennå. Bli den første!', voce: 'deg', pts: 'p', jogarAgora: 'Spill nå', erro: 'Poenglisten er utilgjengelig akkurat nå.', aviso2: 'Poengene kommer fra hver spillers enhet: det er bare for moro skyld, uten premie.' },
    es: { instalar: 'Instalar la app en el móvil', hub: [['runas', '🪨', 'Tu nombre en runas', 'Escribe tu nombre con el alfabeto vikingo y descarga la imagen.'], ['nome', '⚔️', 'Tu nombre vikingo', 'Descubre cómo te llamaría una saga.'], ['deus', '⚡', '¿Qué dios nórdico eres?', 'Siete preguntas y un resultado entre diez dioses.'], ['mapa', '🗺️', 'Mapa del mundo vikingo', 'Toca un lugar y mira las historias que pasan por él.'], ['linha', '⏳', 'Línea del tiempo', 'De las primeras incursiones al fin de la Edad Media.'], ['retrato', '🛡️', 'Retrato vikingo 👑', 'Casco en tu selfie, gratis. Retrato gratis para miembros, o con créditos.'], ['atelie', '🎨', 'Taller de pintura 👑', 'Pintura libre, por áreas o por números. Para miembros del Club.']],
      seuNome: 'Tu nombre', seuNomeDica: 'Escribe tu nombre…', antigo: 'Futhark antiguo (24 runas)', novo: 'Futhark reciente (16 runas, Era Vikinga)', fazer: 'Escribir en runas', baixar: 'Descargar imagen', compartilhar: 'Compartir', copiado: 'Enlace copiado',
      aviso: 'Transliteración aproximada: los vikingos escribían como hablaban, sin reglas fijas de ortografía.', masc: 'Masculino', fem: 'Femenino', gerar: 'Obtener mi nombre', outro: 'Otro nombre', filho: function (n, f) { return n + (f ? 'dóttir' : 'son'); },
      jogar: 'Hacerlo otra vez', resultado: 'Tu resultado', pergunta: function (i, n) { return 'Pregunta ' + i + ' de ' + n; },
      semHist: 'Aún no hay historias con este lugar.', hist: function (n) { return n + (n === 1 ? ' historia' : ' historias'); }, toque: 'Toca un punto del mapa.', mais: function (n) { return '+ ' + n + ' más'; },
      sec: function (c) { return 'Siglo ' + rom(c); }, anos: function (n) { return n + ' historias con fecha en el título'; }, ir: 'Ir a',
      placar: 'Clasificación semanal', jogoSem: 'Juego de la semana', semConta: 'Entra en la cuenta del Álbum para aparecer en la clasificación.', semApelido: 'Elige un apodo en los Intercambios del Álbum para aparecer en la clasificación.', vazio: 'Nadie ha puntuado aún. ¡Sé el primero!', voce: 'tú', pts: 'pts', jogarAgora: 'Jugar ahora', erro: 'Clasificación no disponible ahora.', aviso2: 'Las puntuaciones vienen del dispositivo de cada jugador: es solo por diversión, sin premio.' }
  }[L];
  function rom(n) { return ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'][n] || String(n); }
  function ord(n) { return n + (n % 100 > 10 && n % 100 < 14 ? 'th' : { 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th'); }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function norm(s) { return String(s).toLowerCase().replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/þ/g, 'th').replace(/ð/g, 'd').normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function el(h) { var d = document.createElement('div'); d.innerHTML = h; return d.firstChild; }

  /* ---------- imagem para compartilhar ---------- */
  var RUNEFONT = '"Noto Sans Runic","Segoe UI Historic","Segoe UI Symbol","Apple Symbols","Arial Unicode MS",serif';
  function quebrar(ctx, txt, larg) {
    var pal = txt.split(' '), lin = [], at = '';
    pal.forEach(function (p) { var t = at ? at + ' ' + p : p; if (ctx.measureText(t).width > larg && at) { lin.push(at); at = p; } else at = t; });
    if (at) lin.push(at); return lin;
  }
  function cartao(o, cb) { /* o: {topo, grande, fonteGrande, sub, corpo} */
    var c = document.createElement('canvas'); c.width = 1080; c.height = 1080; var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 1080, 1080); g.addColorStop(0, '#4b2a7b'); g.addColorStop(.55, '#8a2be2'); g.addColorStop(1, '#d4208f'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1080);
    x.strokeStyle = '#f5a800'; x.lineWidth = 10; x.strokeRect(34, 34, 1012, 1012);
    x.textAlign = 'center'; x.fillStyle = '#ffd77a'; x.font = '800 40px system-ui,sans-serif'; x.fillText((o.topo || '').toUpperCase(), 540, 150);
    var y = 330; x.fillStyle = '#fff';
    var fs = 140; x.font = o.fonteGrande ? '700 ' + fs + 'px ' + o.fonteGrande : '800 ' + fs + 'px Georgia,serif';
    var lin = quebrar(x, o.grande, 880);
    while (lin.length > 3 && fs > 56) { fs -= 12; x.font = (o.fonteGrande ? '700 ' : '800 ') + fs + 'px ' + (o.fonteGrande || 'Georgia,serif'); lin = quebrar(x, o.grande, 880); }
    if (!o.fonteGrande) { while (lin.some(function (l) { return x.measureText(l).width > 900; }) && fs > 40) { fs -= 6; x.font = '800 ' + fs + 'px Georgia,serif'; lin = quebrar(x, o.grande, 880); } }
    if (lin.length === 1 && x.measureText(lin[0]).width > 900) { fs = Math.floor(fs * 900 / x.measureText(lin[0]).width); x.font = (o.fonteGrande ? '700 ' : '800 ') + fs + 'px ' + (o.fonteGrande || 'Georgia,serif'); }
    lin.slice(0, 4).forEach(function (l, i) { x.fillText(l, 540, y + i * fs * 1.15); });
    y += Math.min(lin.length, 4) * fs * 1.15 + 20;
    if (o.sub) { x.fillStyle = '#ffd77a'; x.font = '700 50px Georgia,serif'; quebrar(x, o.sub, 860).slice(0, 2).forEach(function (l, i) { x.fillText(l, 540, y + i * 60); }); y += 120; }
    if (o.corpo) { x.fillStyle = '#fff'; x.font = '400 36px system-ui,sans-serif'; quebrar(x, o.corpo, 860).slice(0, 5).forEach(function (l, i) { x.fillText(l, 540, y + i * 48); }); }
    x.fillStyle = '#fff'; x.font = '800 34px system-ui,sans-serif'; x.fillText('borealsagaplay.com', 540, 1010);
    var im = new Image(); im.onload = function () { var w = 90, h = im.height * w / im.width; x.drawImage(im, 540 - w / 2, 880 - h / 2, w, h); cb(c); }; im.onerror = function () { cb(c); }; im.src = '/estatico/img/capacete-branco.png';
  }
  function acoesImagem(box, mk, nome) {
    var cv = box.querySelector('.of-canvas'); if (cv) cv.remove(); var ac = box.querySelector('.of-ac'); if (ac) ac.remove();
    try { document.dispatchEvent(new CustomEvent('bt:oficina', { detail: { ferramenta: nome } })); } catch (e) {}
    mk(function (c) {
      c.className = 'of-canvas'; c.style.width = '100%'; c.style.maxWidth = '420px';
      var a = el('<div class="of-ac"><button type="button" class="of-btn of-bd">' + esc(TX.baixar) + '</button><button type="button" class="of-btn of-b2 of-bs">' + esc(TX.compartilhar) + '</button></div>');
      box.appendChild(c); box.appendChild(a);
      function blob(cb) { c.toBlob(cb, 'image/png'); }
      a.querySelector('.of-bd').onclick = function () { blob(function (b) { var u = URL.createObjectURL(b), l = document.createElement('a'); l.href = u; l.download = nome + '.png'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 3000); }); };
      a.querySelector('.of-bs').onclick = function () {
        blob(function (b) {
          try { var f = new File([b], nome + '.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: document.title, url: location.href }).catch(function () {}); return; } } catch (e) {}
          if (navigator.share) { navigator.share({ title: document.title, url: location.href }).catch(function () {}); return; }
          try { navigator.clipboard.writeText(location.href); var t = a.querySelector('.of-bs'), v = t.textContent; t.textContent = TX.copiado; setTimeout(function () { t.textContent = v; }, 1800); } catch (e) {}
        });
      };
    });
  }

  /* ---------- runas ---------- */
  var ELDER = { a: 'ᚨ', b: 'ᛒ', c: 'ᚲ', d: 'ᛞ', e: 'ᛖ', f: 'ᚠ', g: 'ᚷ', h: 'ᚺ', i: 'ᛁ', j: 'ᛃ', k: 'ᚲ', l: 'ᛚ', m: 'ᛗ', n: 'ᚾ', o: 'ᛟ', p: 'ᛈ', q: 'ᚲ', r: 'ᚱ', s: 'ᛊ', t: 'ᛏ', u: 'ᚢ', v: 'ᚹ', w: 'ᚹ', x: 'ᚲᛊ', y: 'ᛃ', z: 'ᛉ' };
  var YOUNG = { a: 'ᛅ', b: 'ᛒ', c: 'ᚴ', d: 'ᛏ', e: 'ᛁ', f: 'ᚠ', g: 'ᚴ', h: 'ᚼ', i: 'ᛁ', j: 'ᛁ', k: 'ᚴ', l: 'ᛚ', m: 'ᛘ', n: 'ᚾ', o: 'ᚢ', p: 'ᛒ', q: 'ᚴ', r: 'ᚱ', s: 'ᛋ', t: 'ᛏ', u: 'ᚢ', v: 'ᚢ', w: 'ᚢ', x: 'ᚴᛋ', y: 'ᚢ', z: 'ᛋ' };
  function runas(txt, novo) {
    var m = novo ? YOUNG : ELDER, s = String(txt).toLowerCase().replace(/ä|æ|å/g, 'a').replace(/ö|ø/g, 'o').replace(/þ|ð/g, 'th').replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, ''), o = '';
    for (var i = 0; i < s.length; i++) {
      var d = s.substr(i, 2);
      if (d === 'th') { o += 'ᚦ'; i++; continue; }
      if (d === 'ng' && !novo) { o += 'ᛜ'; i++; continue; }
      var ch = s[i];
      if (ch === ' ' || ch === '-') { o += '᛫'; continue; }
      if (m[ch]) { if (i > 0 && s[i - 1] === ch && ch !== 'a') continue; o += m[ch]; }
    }
    return o.replace(/᛫+/g, '᛫').replace(/^᛫|᛫$/g, '');
  }
  function ferramentaRunas(box) {
    box.innerHTML = '<label for="of-n">' + esc(TX.seuNome) + '</label><input type="text" id="of-n" maxlength="40" autocomplete="off" placeholder="' + esc(TX.seuNomeDica) + '">' +
      '<div style="margin-top:10px"><label style="font-weight:600;display:inline-flex;gap:6px;align-items:center;margin-right:16px"><input type="radio" name="of-f" value="a" checked> ' + esc(TX.antigo) + '</label><label style="font-weight:600;display:inline-flex;gap:6px;align-items:center"><input type="radio" name="of-f" value="n"> ' + esc(TX.novo) + '</label></div>' +
      '<div class="of-res"><div class="of-runas" aria-live="polite"></div></div><p class="of-ajuda">' + esc(TX.aviso) + '</p><div class="of-img of-res"></div>';
    var ent = box.querySelector('#of-n'), out = box.querySelector('.of-runas'), img = box.querySelector('.of-img'), t;
    function atual() { return runas(ent.value, box.querySelector('input[name=of-f]:checked').value === 'n'); }
    function ref() { out.textContent = atual(); clearTimeout(t); if (!out.textContent) { img.innerHTML = ''; return; } t = setTimeout(function () { var r = atual(); acoesImagem(img, function (cb) { cartao({ topo: TX.seuNome, grande: r, fonteGrande: RUNEFONT, sub: ent.value.trim().slice(0, 40) }, cb); }, 'runas'); }, 400); }
    ent.addEventListener('input', ref); box.querySelectorAll('input[name=of-f]').forEach(function (r) { r.addEventListener('change', ref); });
  }

  /* ---------- nome viking ---------- */
  var HOM = ['Ragnar', 'Bjorn', 'Ivar', 'Erik', 'Leif', 'Harald', 'Ulf', 'Sigurd', 'Gunnar', 'Olaf', 'Thorstein', 'Halfdan', 'Rurik', 'Sven', 'Knut', 'Egil', 'Floki', 'Hakon', 'Orm', 'Torvald', 'Eyvind', 'Arnor', 'Skuli', 'Valgard'];
  var MUL = ['Astrid', 'Freydis', 'Sigrid', 'Ingrid', 'Gudrun', 'Helga', 'Thora', 'Ragnhild', 'Aslaug', 'Ingunn', 'Gunnhild', 'Torvi', 'Hild', 'Runa', 'Solveig', 'Yrsa', 'Gyda', 'Eir', 'Ragna', 'Hallveig', 'Thyri', 'Ulfhild', 'Jorunn', 'Unn'];
  var EPI = { /* [masculino, feminino] */
    pt: [['o Ousado', 'a Ousada'], ['o Sagaz', 'a Sagaz'], ['Punho de Ferro', 'Punho de Ferro'], ['o Navegador', 'a Navegante'], ['Barba Ruiva', 'Cabelo de Fogo'], ['o Lobo do Mar', 'a Loba do Mar'], ['Cabelo de Linho', 'Cabelo de Linho'], ['o Destemido', 'a Destemida'], ['Quebra-Escudos', 'Quebra-Escudos'], ['o Veloz', 'a Veloz'], ['Voz de Corvo', 'Voz de Corvo'], ['o Forte', 'a Forte'], ['Olho de Águia', 'Olhos de Águia'], ['Pé Ligeiro', 'Pé Ligeiro'], ['Mão de Prata', 'Mão de Prata'], ['o Ruivo', 'a Ruiva']],
    es: [['el Audaz', 'la Audaz'], ['el Sagaz', 'la Sagaz'], ['Puño de Hierro', 'Puño de Hierro'], ['el Navegante', 'la Navegante'], ['Barba Roja', 'Cabello de Fuego'], ['el Lobo de Mar', 'la Loba de Mar'], ['Cabello de Lino', 'Cabello de Lino'], ['el Intrépido', 'la Intrépida'], ['Rompe-Escudos', 'Rompe-Escudos'], ['el Veloz', 'la Veloz'], ['Voz de Cuervo', 'Voz de Cuervo'], ['el Fuerte', 'la Fuerte'], ['Ojo de Águila', 'Ojos de Águila'], ['Pie Ligero', 'Pie Ligero'], ['Mano de Plata', 'Mano de Plata'], ['el Pelirrojo', 'la Pelirroja']],
    en: ['the Bold', 'the Wise', 'Iron-Fist', 'the Voyager', 'Red-Beard', 'the Sea-Wolf', 'Flax-Hair', 'the Fearless', 'Shield-Breaker', 'the Swift', 'Raven-Voice', 'the Strong', 'Eagle-Eye', 'Light-Foot', 'Silver-Hand', 'the Red'],
    no: ['den Dristige', 'den Kloke', 'Jernneve', 'Seilern', 'Rødskjegg', 'Sjøulven', 'Linhår', 'den Fryktløse', 'Skjoldbryter', 'den Raske', 'Ravnerøst', 'den Sterke', 'Ørneøye', 'Lettfot', 'Sølvhånd', 'den Røde']
  }[L];
  function nomeViking(txt, fem) {
    var h = hash(norm(txt) + (fem ? 'f' : 'm')), pri = (fem ? MUL : HOM)[h % (fem ? MUL.length : HOM.length)], pai = HOM[(h >>> 5) % HOM.length], ep = EPI[(h >>> 10) % EPI.length];
    if (ep.pop) ep = ep[fem ? 1 : 0];
    var pat = pai.replace(/[aeiou]$/, '');
    var sob = pat + (L === 'no' ? (fem ? 'sdatter' : 'sson') : L === 'en' ? (fem ? 'sdottir' : 'sson') : (fem ? 'sdóttir' : 'sson'));
    return { nome: pri + ' ' + sob, epiteto: ep };
  }
  function ferramentaNome(box) {
    box.innerHTML = '<label for="of-n">' + esc(TX.seuNome) + '</label><input type="text" id="of-n" maxlength="40" autocomplete="off" placeholder="' + esc(TX.seuNomeDica) + '">' +
      '<div style="margin-top:10px"><label style="font-weight:600;display:inline-flex;gap:6px;align-items:center;margin-right:16px"><input type="radio" name="of-g" value="m" checked> ' + esc(TX.masc) + '</label><label style="font-weight:600;display:inline-flex;gap:6px;align-items:center"><input type="radio" name="of-g" value="f"> ' + esc(TX.fem) + '</label></div>' +
      '<button type="button" class="of-btn of-gerar">' + esc(TX.gerar) + '</button><div class="of-res"><div class="of-nome"></div><p class="of-sub"></p><div class="of-img"></div></div>';
    var ent = box.querySelector('#of-n');
    box.querySelector('.of-gerar').onclick = function () {
      var t = ent.value.trim(); if (!t) { ent.focus(); return; }
      var fem = box.querySelector('input[name=of-g]:checked').value === 'f', r = nomeViking(t, fem);
      box.querySelector('.of-nome').textContent = r.nome; box.querySelector('.of-sub').textContent = r.epiteto;
      acoesImagem(box.querySelector('.of-img'), function (cb) { cartao({ topo: t, grande: r.nome, sub: r.epiteto }, cb); }, 'nome-viking');
    };
  }

  /* ---------- qual deus ---------- */
  var DEUSES = {
    od: ['Odin', { pt: 'Você busca saber mais do que qualquer um. Odin deu um olho para beber da fonte de Mímir e ficou nove noites pendurado na árvore para conquistar as runas. Curioso, estrategista e sempre em busca de uma história a mais.', en: 'You chase knowledge above all. Odin gave an eye to drink from Mímir’s well and hung nine nights on the tree to win the runes. Curious, strategic and always after one more story.', no: 'Du jager kunnskap over alt. Odin ga et øye for å drikke av Mímirs brønn og hang ni netter i treet for å vinne runene. Nysgjerrig, strategisk og alltid på jakt etter en historie til.', es: 'Persigues el conocimiento por encima de todo. Odín dio un ojo para beber del pozo de Mímir y colgó nueve noches del árbol para ganar las runas. Curioso, estratega y siempre tras una historia más.' }],
    th: ['Thor', { pt: 'Você é força e lealdade. Thor protege os humanos e os deuses com o martelo Mjölnir, cruza o céu num carro puxado por bodes e nunca foge de uma briga justa. Direto, generoso e de bom apetite.', en: 'You are strength and loyalty. Thor protects humans and gods with the hammer Mjölnir, crosses the sky in a chariot pulled by goats and never runs from a fair fight. Direct, generous and with a healthy appetite.', no: 'Du er styrke og lojalitet. Thor beskytter mennesker og guder med hammeren Mjølner, krysser himmelen i en vogn trukket av bukker og stikker aldri fra en rettferdig kamp. Rett på sak, raus og med god appetitt.', es: 'Eres fuerza y lealtad. Thor protege a humanos y dioses con el martillo Mjölnir, cruza el cielo en un carro tirado por machos cabríos y nunca huye de una pelea justa. Directo, generoso y de buen apetito.' }],
    fr: ['Freyja', { pt: 'Você une beleza, magia e coragem. Freyja, da família dos vanir, domina o seiðr (a magia nórdica), usa o colar Brísingamen e recebe metade dos guerreiros mortos em seu salão, Fólkvangr. Calorosa, intensa e dona do próprio destino.', en: 'You blend beauty, magic and courage. Freyja, of the Vanir, masters seiðr (Norse magic), wears the necklace Brísingamen and receives half of the slain warriors in her hall, Fólkvangr. Warm, intense and in charge of her own fate.', no: 'Du forener skjønnhet, magi og mot. Freyja, av vanene, behersker seid (norrøn magi), bærer smykket Brisingamen og får halvparten av de falne krigerne i salen sin, Folkvang. Varm, intens og herre over sin egen skjebne.', es: 'Unes belleza, magia y coraje. Freyja, de los vanir, domina el seiðr (la magia nórdica), lleva el collar Brísingamen y recibe a la mitad de los guerreros caídos en su sala, Fólkvangr. Cálida, intensa y dueña de su destino.' }],
    lo: ['Loki', { pt: 'Você é esperto, divertido e imprevisível. Loki muda de forma, mete os deuses em confusão e, quase sempre, também os tira dela com uma ideia improvável. Ninguém se entedia por perto.', en: 'You are clever, fun and unpredictable. Loki changes shape, gets the gods into trouble and, almost always, gets them out again with an unlikely idea. Nobody is bored around you.', no: 'Du er smart, morsom og uforutsigbar. Loke skifter skikkelse, får gudene opp i trøbbel og får dem som regel ut igjen med en usannsynlig idé. Ingen kjeder seg i nærheten.', es: 'Eres astuto, divertido e impredecible. Loki cambia de forma, mete a los dioses en líos y casi siempre los saca de ellos con una idea improbable. Nadie se aburre a tu lado.' }],
    ty: ['Týr', { pt: 'Você é coragem e palavra dada. Týr, deus da justiça, colocou a mão na boca do lobo Fenrir para que os deuses o acorrentassem, e perdeu a mão por isso. Firme quando todos hesitam.', en: 'You are courage and a kept word. Týr, god of justice, put his hand in the mouth of the wolf Fenrir so the gods could bind it, and lost the hand for it. Steady when everyone else hesitates.', no: 'Du er mot og et holdt ord. Tyr, rettens gud, la hånden i munnen på ulven Fenrir slik at gudene kunne binde den, og mistet hånden. Fast når alle andre nøler.', es: 'Eres coraje y palabra dada. Tyr, dios de la justicia, puso la mano en la boca del lobo Fenrir para que los dioses lo encadenaran, y perdió la mano por ello. Firme cuando todos dudan.' }],
    fg: ['Frigg', { pt: 'Você cuida de quem ama e enxerga longe. Frigg, esposa de Odin, conhece o destino de todos, mas guarda para si o que sabe. Faz do lar um lugar seguro e tenta proteger os seus até o fim.', en: 'You look after those you love and see far ahead. Frigg, Odin’s wife, knows everyone’s fate but keeps what she knows to herself. She makes home a safe place and tries to protect her own to the end.', no: 'Du tar vare på dem du er glad i og ser langt fram. Frigg, Odins hustru, kjenner alles skjebne, men holder det hun vet for seg selv. Hun gjør hjemmet til et trygt sted og prøver å verne sine til det siste.', es: 'Cuidas de quienes amas y ves lejos. Frigg, esposa de Odín, conoce el destino de todos, pero se guarda lo que sabe. Hace del hogar un lugar seguro e intenta proteger a los suyos hasta el final.' }],
    he: ['Heimdall', { pt: 'Você é atento e confiável. Heimdall vigia a ponte Bifröst, enxerga a centenas de quilômetros, ouve a grama crescer e dorme menos que um pássaro. Quando ele toca a trombeta, todos prestam atenção.', en: 'You are watchful and dependable. Heimdall guards the Bifröst bridge, sees for hundreds of miles, hears grass grow and sleeps less than a bird. When he sounds his horn, everyone listens.', no: 'Du er årvåken og pålitelig. Heimdall vokter Bifrost, ser hundrevis av mil, hører gresset gro og sover mindre enn en fugl. Når han blåser i hornet, lytter alle.', es: 'Eres atento y confiable. Heimdall vigila el puente Bifröst, ve a cientos de kilómetros, oye crecer la hierba y duerme menos que un pájaro. Cuando toca su cuerno, todos escuchan.' }],
    id: ['Idunn', { pt: 'Você traz renovação por onde passa. Idunn guarda as maçãs que mantêm os deuses jovens, e sem ela eles envelhecem depressa. Gentil, generosa e mais forte do que parece.', en: 'You bring renewal wherever you go. Idunn keeps the apples that keep the gods young, and without her they age fast. Gentle, generous and stronger than she looks.', no: 'Du gir fornyelse der du går. Idun passer på eplene som holder gudene unge, og uten henne eldes de fort. Mild, raus og sterkere enn hun ser ut.', es: 'Traes renovación allá donde vas. Idunn guarda las manzanas que mantienen jóvenes a los dioses, y sin ella envejecen deprisa. Amable, generosa y más fuerte de lo que parece.' }],
    nj: ['Njord', { pt: 'Você pertence ao mar e à liberdade. Njord comanda os ventos e as águas costeiras, protege navegantes e pescadores e traz riqueza aos que respeitam o mar. Calmo, prático e sempre com um horizonte em mente.', en: 'You belong to the sea and to freedom. Njord rules the winds and coastal waters, protects sailors and fishermen and brings wealth to those who respect the sea. Calm, practical and always with a horizon in mind.', no: 'Du hører havet og friheten til. Njord rår over vindene og kystvannet, verner sjøfolk og fiskere og gir rikdom til dem som respekterer havet. Rolig, praktisk og alltid med en horisont i tankene.', es: 'Perteneces al mar y a la libertad. Njord manda sobre los vientos y las aguas costeras, protege a marinos y pescadores y trae riqueza a quienes respetan el mar. Tranquilo, práctico y siempre con un horizonte en mente.' }],
    sk: ['Skadi', { pt: 'Você é independente e resistente ao frio. Skadi, a giganta do inverno, caça de esquis nas montanhas e escolheu o próprio caminho até para se casar. Livre, direta e dona da montanha.', en: 'You are independent and tough in the cold. Skadi, the giantess of winter, hunts on skis in the mountains and even chose her own way of marrying. Free, direct and queen of the mountain.', no: 'Du er selvstendig og tåler kulda. Skade, vinterens jotunkvinne, jakter på ski i fjellet og valgte til og med sin egen vei til ekteskap. Fri, direkte og fjellets herre.', es: 'Eres independiente y resistente al frío. Skadi, la giganta del invierno, caza esquiando en las montañas y hasta eligió su propio camino para casarse. Libre, directa y dueña de la montaña.' }]
  };
  var NOMES_DEUS = { od: 'Odin', th: 'Thor', fr: 'Freyja', lo: 'Loki', ty: 'Týr', fg: 'Frigg', he: 'Heimdall', id: 'Idunn', nj: 'Njord', sk: 'Skadi' };
  if (L === 'no') { NOMES_DEUS.od = 'Odin'; NOMES_DEUS.lo = 'Loke'; NOMES_DEUS.ty = 'Tyr'; NOMES_DEUS.id = 'Idun'; NOMES_DEUS.nj = 'Njord'; NOMES_DEUS.sk = 'Skade'; NOMES_DEUS.fr = 'Frøya'; NOMES_DEUS.th = 'Tor'; }
  if (L === 'es') { NOMES_DEUS.od = 'Odín'; NOMES_DEUS.ty = 'Tyr'; NOMES_DEUS.he = 'Heimdall'; }
  if (L === 'pt') { NOMES_DEUS.od = 'Odin'; NOMES_DEUS.ty = 'Tyr'; NOMES_DEUS.fr = 'Freyja'; }
  var IDX = { pt: 0, en: 1, no: 2, es: 3 }[L];
  var Q = [ /* [pergunta pt,en,no,es] , opções [pt,en,no,es,{pesos}] */
    [['Qual é a sua hora favorita do dia?', 'What is your favorite time of day?', 'Hva er favoritttiden din på døgnet?', '¿Cuál es tu hora favorita del día?'], [
      ['O amanhecer, quando surge a primeira luz', 'Dawn, when the first light appears', 'Daggry, når det første lyset kommer', 'El amanecer, cuando aparece la primera luz', { he: 2, id: 1 }],
      ['A tarde de tempestade', 'A stormy afternoon', 'En stormfull ettermiddag', 'La tarde de tormenta', { th: 2, sk: 1 }],
      ['A noite estrelada, para pensar', 'A starry night, for thinking', 'Stjernenatten, for å tenke', 'La noche estrellada, para pensar', { od: 2, fg: 1 }],
      ['O pôr do sol no porto', 'Sunset at the harbor', 'Solnedgang i havna', 'El atardecer en el puerto', { nj: 2, fr: 1 }]]],
    [['Um amigo está em apuros. O que você faz?', 'A friend is in trouble. What do you do?', 'En venn er i knipe. Hva gjør du?', 'Un amigo está en apuros. ¿Qué haces?'], [
      ['Enfrento o perigo primeiro', 'I face the danger first', 'Jeg møter faren først', 'Enfrento el peligro primero', { th: 2, ty: 2 }],
      ['Invento uma saída esperta', 'I come up with a clever way out', 'Jeg finner en smart utvei', 'Invento una salida astuta', { lo: 2, od: 1 }],
      ['Acolho e reúno a família', 'I comfort them and gather the family', 'Jeg trøster og samler familien', 'Lo acojo y reúno a la familia', { fg: 2, id: 1 }],
      ['Vigio de longe e aviso a tempo', 'I watch from afar and warn in time', 'Jeg våker på avstand og varsler i tide', 'Vigilo de lejos y aviso a tiempo', { he: 2, sk: 1 }]]],
    [['Que tesouro você mais quer?', 'Which treasure do you want most?', 'Hvilken skatt ønsker du deg mest?', '¿Qué tesoro quieres más?'], [
      ['Um segredo que ninguém conhece', 'A secret nobody knows', 'En hemmelighet ingen kjenner', 'Un secreto que nadie conoce', { od: 2, lo: 1 }],
      ['Uma joia de ouro', 'A gold jewel', 'Et gullsmykke', 'Una joya de oro', { fr: 2, nj: 1 }],
      ['Uma arma forte e confiável', 'A strong, reliable weapon', 'Et sterkt og pålitelig våpen', 'Un arma fuerte y fiable', { th: 1, ty: 2 }],
      ['Um jardim que nunca murcha', 'A garden that never withers', 'En hage som aldri visner', 'Un jardín que nunca se marchita', { id: 2, fg: 1 }]]],
    [['Escolha uma paisagem:', 'Pick a landscape:', 'Velg et landskap:', 'Elige un paisaje:'], [
      ['Montanhas cobertas de neve', 'Snow-covered mountains', 'Snødekte fjell', 'Montañas nevadas', { sk: 2, ty: 1 }],
      ['O mar aberto', 'The open sea', 'Åpent hav', 'El mar abierto', { nj: 2, lo: 1 }],
      ['Um pomar em flor', 'An orchard in bloom', 'En frukthage i blomst', 'Un huerto en flor', { id: 2, fr: 2 }],
      ['Uma torre alta com vista para tudo', 'A tall tower overlooking everything', 'Et høyt tårn med utsikt over alt', 'Una torre alta con vista a todo', { he: 2, od: 1 }]]],
    [['Como as pessoas descrevem você?', 'How do people describe you?', 'Hvordan beskriver folk deg?', '¿Cómo te describe la gente?'], [
      ['Leal e corajoso', 'Loyal and brave', 'Lojal og modig', 'Leal y valiente', { ty: 2, th: 1 }],
      ['Curioso e inquieto', 'Curious and restless', 'Nysgjerrig og rastløs', 'Curioso e inquieto', { od: 2, lo: 1 }],
      ['Caloroso e sábio', 'Warm and wise', 'Varm og klok', 'Cálido y sabio', { fg: 2, fr: 1 }],
      ['Divertido e imprevisível', 'Funny and unpredictable', 'Morsom og uforutsigbar', 'Divertido e impredecible', { lo: 2, id: 1 }]]],
    [['Seu fim de semana ideal:', 'Your ideal weekend:', 'Din ideelle helg:', 'Tu fin de semana ideal:'], [
      ['Caçar ou esquiar ao ar livre', 'Hunting or skiing outdoors', 'Jakt eller skitur ute', 'Cazar o esquiar al aire libre', { sk: 2, th: 1 }],
      ['Uma longa viagem de barco', 'A long boat trip', 'En lang båttur', 'Un largo viaje en barco', { nj: 2, od: 1 }],
      ['Um banquete com música e amigos', 'A feast with music and friends', 'En fest med musikk og venner', 'Un banquete con música y amigos', { fr: 2, th: 1 }],
      ['Ler histórias em silêncio', 'Reading stories in silence', 'Lese historier i stillhet', 'Leer historias en silencio', { od: 1, fg: 1, he: 1 }]]],
    [['O que mais importa para você?', 'What matters most to you?', 'Hva betyr mest for deg?', '¿Qué es lo más importante para ti?'], [
      ['Justiça e cumprir a palavra', 'Justice and keeping your word', 'Rettferdighet og å holde ord', 'Justicia y cumplir la palabra', { ty: 3 }],
      ['Liberdade', 'Freedom', 'Frihet', 'Libertad', { sk: 1, lo: 1, nj: 1 }],
      ['Família e lar', 'Family and home', 'Familie og hjem', 'Familia y hogar', { fg: 2, id: 1 }],
      ['Sabedoria', 'Wisdom', 'Visdom', 'Sabiduría', { od: 2, he: 1 }]]]
  ];
  function ferramentaDeus(box) {
    var resp = [], i = 0;
    function pergunta() {
      var q = Q[i];
      box.innerHTML = '<div class="of-prog"><i style="width:' + Math.round(i * 100 / Q.length) + '%"></i></div><div class="of-q"><p class="of-ajuda" style="margin:0 0 6px">' + esc(TX.pergunta(i + 1, Q.length)) + '</p><h3>' + esc(q[0][IDX]) + '</h3>' +
        q[1].map(function (o, k) { return '<button type="button" class="of-op" data-k="' + k + '">' + esc(o[IDX]) + '</button>'; }).join('') + '</div>';
      box.querySelectorAll('.of-op').forEach(function (b) { b.onclick = function () { b.classList.add('on'); resp.push(q[1][+b.getAttribute('data-k')][4]); setTimeout(function () { i++; if (i < Q.length) pergunta(); else fim(); }, 180); }; });
    }
    function fim() {
      var pt = {}; Object.keys(DEUSES).forEach(function (k) { pt[k] = 0; });
      resp.forEach(function (w) { Object.keys(w).forEach(function (k) { pt[k] += w[k]; }); });
      var ks = Object.keys(DEUSES).sort(function (a, b) { return pt[b] - pt[a]; }), k = ks[0], nome = NOMES_DEUS[k], desc = DEUSES[k][1][L];
      box.innerHTML = '<div class="of-res"><p class="of-sub" style="margin:0">' + esc(TX.resultado) + '</p><div class="of-nome">' + esc(nome) + '</div><p style="max-width:560px;margin:12px auto;font-size:17px;line-height:1.5">' + esc(desc) + '</p><div class="of-img"></div><button type="button" class="of-btn of-b2 of-de">' + esc(TX.jogar) + '</button></div>';
      acoesImagem(box.querySelector('.of-img'), function (cb) { cartao({ topo: TX.hub[2][2], grande: nome, corpo: desc.split('. ').slice(0, 2).join('. ').replace(/\.?$/, '.') }, cb); }, 'deus-' + k);
      box.querySelector('.of-de').onclick = function () { resp = []; i = 0; pergunta(); };
    }
    pergunta();
  }

  /* ---------- catálogo ---------- */
  function catalogo(cb) {
    if (window.BT_CAT && window.BT_CAT.itens) return cb(window.BT_CAT.itens);
    var s = document.createElement('script'); s.src = '/g/catalogo-' + L + '.js'; s.onload = function () { cb((window.BT_CAT && window.BT_CAT.itens) || []); }; s.onerror = function () { cb([]); }; document.head.appendChild(s);
  }

  /* ---------- mapa ---------- */
  var VB = { x: 340, y: 205, w: 300, h: 210, k: 2.6 };
  var ISL = { pt: 'islandi[ao]|islandes|althing', en: 'iceland|althing', no: '\\bisland\\b|islandsk|alting', es: 'islandi[ao]|islandes|althing' }[L];
  var PINS = [ /* chave, lon->x,y já projetados, regex sem acentos, nomes pt/en/no/es */
    ['lindisfarne', 495, 313, 'lindisfarne', ['Lindisfarne', 'Lindisfarne', 'Lindisfarne', 'Lindisfarne']],
    ['york', 497, 321, '\\b(york|jorvik|yorvik|stamford)\\b|danelaw', ['York', 'York', 'York', 'York']],
    ['maldon', 502, 332, 'maldon|sandwich|aclea|thames|tamisa|tamesis', ['Maldon', 'Maldon', 'Maldon', 'Maldon']],
    ['hastings', 502, 335, 'hastings|bayeux|guilherme o conquistador|william the conqueror|vilhelm erobreren|guillermo el conquistador|normandos? na inglaterra', ['Hastings', 'Hastings', 'Hastings', 'Hastings']],
    ['dublin', 483, 324, 'dubl[ie]m?|dyflin|clontarf|\\bhibernia', ['Dublin', 'Dublin', 'Dublin', 'Dublín']],
    ['orkney', 492, 296, 'orkney|orcadas|orkneyinga|maeshowe|skara brae', ['Orkney', 'Orkney', 'Orknøyene', 'Orcadas']],
    ['shetland', 496, 289, 'shetland|zetland|hjaltland', ['Shetland', 'Shetland', 'Shetland', 'Shetland']],
    ['faroe', 481, 279, 'faroe|feroe|faeroe|foroya|torshavn|faeroyene', ['Ilhas Faroe', 'Faroe Islands', 'Færøyene', 'Islas Feroe']],
    ['iceland', 447, 261, ISL + '|thingvellir|reykjav|snorri', ['Islândia', 'Iceland', 'Island', 'Islandia']],
    ['greenland', 375, 285, 'groenland|greenland|gronland|brattahlid|erik o vermelho|erik the red|eirik|eirikr|vinland|vinlandia|leif', ['Groenlândia', 'Greenland', 'Grønland', 'Groenlandia']],
    ['normandy', 500, 343, 'normand|rollo|rolon|rolf o caminhante|rollo the', ['Normandia', 'Normandy', 'Normandie', 'Normandía']],
    ['paris', 507, 344, 'par[ií]s|sena\\b|seine|siege of paris', ['Paris', 'Paris', 'Paris', 'París']],
    ['hedeby', 527, 319, 'hedeby|haithabu|danevirke', ['Hedeby', 'Hedeby', 'Hedeby', 'Hedeby']],
    ['jelling', 526, 313, 'jelling|dente azul|bluetooth|blatann|diente azul|harald gormsson|gorm', ['Jelling', 'Jelling', 'Jelling', 'Jelling']],
    ['roskilde', 534, 313, 'roskilde|skuldelev|absalon|copenhag|kobenhavn|copenhague', ['Roskilde', 'Roskilde', 'Roskilde', 'Roskilde']],
    ['lund', 537, 313, '\\blund\\b|lunden|skane|scania|escania|escania', ['Lund', 'Lund', 'Lund', 'Lund']],
    ['oslo', 530, 291, '\\boslo\\b|christiania|akershus|hamar', ['Oslo', 'Oslo', 'Oslo', 'Oslo']],
    ['bergen', 515, 288, '\\bbergen\\b|bryggen|hordaland|stavanger|rogaland|hafrsfjord|avaldsnes', ['Bergen', 'Bergen', 'Bergen', 'Bergen']],
    ['trondheim', 529, 270, 'trondheim|nidaros|trondelag|stiklestad|olaf haraldsson|olav haraldsson|saint olaf|santo olavo|santo olaf', ['Trondheim', 'Trondheim', 'Trondheim', 'Trondheim']],
    ['lofoten', 539, 238, 'lofoten|vesteralen|halogaland|haalogaland|norte da noruega|northern norway|nord-norge|norte de noruega', ['Lofoten', 'Lofoten', 'Lofoten', 'Lofoten']],
    ['uppsala', 549, 291, 'uppsala|upsala|sigtuna|gamla uppsala', ['Uppsala', 'Uppsala', 'Uppsala', 'Uppsala']],
    ['birka', 549, 294, '\\bbirka\\b|bjorko|malaren|lago malar', ['Birka', 'Birka', 'Birka', 'Birka']],
    ['gotland', 552, 304, 'gotland|visby|gutasaga|gutnic|gotlandic|gotlandes', ['Gotland', 'Gotland', 'Gotland', 'Gotland']],
    ['ladoga', 590, 290, 'ladoga', ['Ladoga', 'Ladoga', 'Ladoga', 'Ladoga']],
    ['novgorod', 587, 298, 'novgorod|holmgard|gardariki|rus de kiev|kievan rus|rus.? de kiev|rurik|varegue|varangian|varjag|varang', ['Novgorod', 'Novgorod', 'Novgorod', 'Nóvgorod']],
    ['kiev', 585, 337, '\\b(kiev|kyiv|kief|kijev|kyjiv)\\b|kiev', ['Kiev', 'Kyiv', 'Kyiv', 'Kiev']],
    ['constantinople', 581, 375, 'constantinopl|miklagard|bizanc|byzant|konstantinopel|bisans|istanbul|guarda varegue|varangian guard|vaeringer|varingia', ['Constantinopla', 'Constantinople', 'Konstantinopel', 'Constantinopla']],
    ['sicily', 539, 387, 'sicili|siclia|sicilien|hauteville|guiscard|guiscardo', ['Sicília', 'Sicily', 'Sicilia', 'Sicilia']],
    ['seville', 483, 388, 'sevilh|sevill|seville|al-andalus|andalus|cordoba|cordova', ['Sevilha', 'Seville', 'Sevilla', 'Sevilla']],
    ['saami', 569, 232, '\\bsami|\\bsaami|sapmi|samisk|lapon|laplan|lappland|lapland|noaidi', ['Sápmi', 'Sápmi', 'Sápmi', 'Sápmi']],
    ['finland', 569, 276, 'finl[aâ]nd|finland|suomi|karel|kven|finlandes|finlandesa|finlandesa', ['Finlândia', 'Finland', 'Finland', 'Finlandia']]
  ];
  /* países: lon, lat, nomes pt/en/no/es, tamanho relativo */
  var PAISES = [
    [9.6, 61.6, ['Noruega', 'Norway', 'Norge', 'Noruega'], 1], [15.8, 62.6, ['Suécia', 'Sweden', 'Sverige', 'Suecia'], 1],
    [26.2, 64.6, ['Finlândia', 'Finland', 'Finland', 'Finlandia'], 1], [8.3, 57.7, ['Dinamarca', 'Denmark', 'Danmark', 'Dinamarca'], .75],
    [-19, 67.2, ['Islândia', 'Iceland', 'Island', 'Islandia'], 1], [-41, 69, ['Groenlândia', 'Greenland', 'Grønland', 'Groenlandia'], 1.1],
    [-9.6, 54.6, ['Irlanda', 'Ireland', 'Irland', 'Irlanda'], .7], [-4.4, 57.0, ['Reino Unido', 'United Kingdom', 'Storbritannia', 'Reino Unido'], .8],
    [2.6, 46.8, ['França', 'France', 'Frankrike', 'Francia'], 1], [10.3, 51.2, ['Alemanha', 'Germany', 'Tyskland', 'Alemania'], 1],
    [19.6, 52.1, ['Polônia', 'Poland', 'Polen', 'Polonia'], 1], [-3.2, 40.8, ['Espanha', 'Spain', 'Spania', 'España'], 1],
    [-8.4, 39.4, ['Portugal', 'Portugal', 'Portugal', 'Portugal'], .6], [12.6, 42.6, ['Itália', 'Italy', 'Italia', 'Italia'], .9],
    [31.5, 49.2, ['Ucrânia', 'Ukraine', 'Ukraina', 'Ucrania'], 1], [40, 60.4, ['Rússia', 'Russia', 'Russland', 'Rusia'], 1.1],
    [24.6, 57.2, ['Bálticos', 'Baltics', 'Baltikum', 'Bálticos'], .7], [34, 39.2, ['Turquia', 'Türkiye', 'Tyrkia', 'Turquía'], 1],
    [22, 39.2, ['Grécia', 'Greece', 'Hellas', 'Grecia'], .7], [25, 45.8, ['Romênia', 'Romania', 'Romania', 'Rumanía'], .8]
  ];
  var SHIP = '<path class="mastro" d="M0 -16V2"/><path class="vela" d="M-7 -14.500Q0 -12 7 -14.500L5.500 -2Q0 -0.500 -5.500 -2Z"/><path class="listra" d="M-2.300 -13.600V-1.300M2.300 -13.600V-1.300"/>' +
    '<path class="casco" d="M-13 0.500C-14 -3 -12 -6.500 -9.500 -6.500C-10.500 -3.500 -9.500 -0.800 -8 0.500H8C9.500 -0.800 10.500 -3.500 9.500 -6.500C12 -6.500 14 -3 13 0.500C11 6 6.500 8 0 8C-6.500 8 -11 6 -13 0.500Z"/>' +
    '<circle class="esc" cx="-6" cy="3" r="1.500"/><circle class="esc" cx="-2" cy="3.400" r="1.500"/><circle class="esc" cx="2" cy="3.400" r="1.500"/><circle class="esc" cx="6" cy="3" r="1.500"/>' +
    '<path class="onda" d="M-13 10.500q3.250 -3 6.500 0t6.500 0t6.500 0t6.500 0"/>';
  function projX(lon) { return 500.174 + 2.78157 * lon; }
  function projY(lat) { return 500.4525 - 159.6604 * Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)); }
  function ferramentaMapa(box) {
    var CROP = { y0: 225, h: 180 }, W0 = VB.w * VB.k, H0 = CROP.h * VB.k, Y0 = (CROP.y0 - VB.y) * VB.k;
    var paises = PAISES.map(function (c) { return '<text class="pais" data-t="' + c[3] + '" x="' + ((projX(c[0]) - VB.x) * VB.k) + '" y="' + ((projY(c[1]) - VB.y) * VB.k) + '">' + esc(c[2][IDX]) + '</text>'; }).join('');
    box.innerHTML = '<div class="of-mapa of-cheio"><svg id="of-svg" viewBox="0 ' + Y0 + ' ' + W0 + ' ' + H0 + '" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + esc(TX.hub[3][2]) + '"><g transform="scale(' + VB.k + ') translate(-' + VB.x + ' -' + VB.y + ')"><path class="terra" d=""></path></g><g class="paises">' + paises + '</g><g class="pins"></g></svg></div><div class="of-sel"></div>';
    var mapa = box.querySelector('.of-mapa'), svg = box.querySelector('svg');
    function ajustar() {
      var W = document.documentElement.clientWidth, vh = window.innerHeight, pequeno = W < 700, H;
      mapa.style.marginLeft = '0px'; mapa.style.marginLeft = (-box.getBoundingClientRect().left) + 'px'; mapa.style.width = W + 'px';
      H = pequeno ? W / (W0 / H0) : Math.max(Math.min(W / (W0 / H0), vh * .92), W / 1.9);
      svg.style.height = Math.round(H) + 'px'; svg.setAttribute('preserveAspectRatio', pequeno ? 'xMidYMid meet' : 'xMidYMid slice');
      var u = Math.max(W / W0, H / H0), navio = Math.max(.8, Math.min(38, Math.max(26, W * .023)) / (26 * u)), fonte = Math.max(10, Math.min(16, W * .0115));
      svg.querySelectorAll('.nav').forEach(function (n) { n.setAttribute('transform', 'scale(' + navio + ')'); });
      svg.querySelectorAll('.hit').forEach(function (n) { var r = 17 * navio; n.setAttribute('x', -r); n.setAttribute('y', -r); n.setAttribute('width', 2 * r); n.setAttribute('height', 2 * r); });
      svg.querySelectorAll('.of-pin text').forEach(function (n) { n.style.fontSize = (15 / u) + 'px'; n.style.strokeWidth = (3.500 / u) + 'px'; n.setAttribute('y', 22 * navio); });
      svg.querySelectorAll('.pais').forEach(function (n) { n.style.fontSize = (fonte * (+n.getAttribute('data-t')) / u) + 'px'; n.style.strokeWidth = (3 / u) + 'px'; });
    }
    fetch('/g/mapa-terra.txt').then(function (r) { return r.text(); }).then(function (d) { box.querySelector('.terra').setAttribute('d', d); }).catch(function () {});
    catalogo(function (it) {
      var idx = it.map(function (x) { return { x: x, n: norm(x.t + ' ' + (x.r || '')) }; });
      var g = box.querySelector('.pins'), sel = box.querySelector('.of-sel'), h = '';
      var fx = PINS.map(function (p) { var re = new RegExp(p[3]); return { p: p, lista: idx.filter(function (e) { return re.test(e.n); }).map(function (e) { return e.x; }) }; }).filter(function (o) { return o.lista.length; });
      fx.forEach(function (o, i) { var cx = (o.p[1] - VB.x) * VB.k, cy = (o.p[2] - VB.y) * VB.k; h += '<g class="of-pin" tabindex="0" role="button" data-i="' + i + '" aria-label="' + esc(o.p[4][IDX] + ': ' + TX.hist(o.lista.length)) + '" transform="translate(' + cx + ' ' + cy + ')"><rect class="hit"></rect><g class="barco" style="animation-delay:-' + ((i * 0.7) % 4).toFixed(1) + 's"><g class="nav">' + SHIP + '</g></g><text text-anchor="middle" x="0" y="22">' + esc(o.p[4][IDX]) + '</text></g>'; });
      g.innerHTML = h; ajustar();
      function abrir(i) {
        var o = fx[i]; g.querySelectorAll('.of-pin').forEach(function (n) { n.classList.toggle('on', +n.getAttribute('data-i') === i); });
        sel.innerHTML = '<h2 class="of-h">' + esc(o.p[4][IDX]) + ' · ' + esc(TX.hist(o.lista.length)) + '</h2><ul class="of-lista">' + o.lista.slice(0, 14).map(function (x) { return '<li><a href="' + esc(x.u) + '">' + esc(x.t) + '<small>' + esc(x.r || '') + '</small></a></li>'; }).join('') + '</ul>' + (o.lista.length > 14 ? '<p class="of-ajuda">' + esc(TX.mais(o.lista.length - 14)) + '</p>' : '')
        sel.scrollIntoView && sel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      g.querySelectorAll('.of-pin').forEach(function (n) { n.onclick = function () { abrir(+n.getAttribute('data-i')); }; n.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(+n.getAttribute('data-i')); } }; });
    });
    ajustar(); window.addEventListener('resize', ajustar);
  }

  /* ---------- linha do tempo ---------- */
  function ferramentaLinha(box) {
    catalogo(function (it) {
      var re = /(?:^|[^\d.,])(7[5-9]\d|8\d\d|9\d\d|1[0-4]\d\d)(?!\d)/, ev = [];
      it.forEach(function (x) { var m = re.exec(x.t); if (m) ev.push({ a: +m[1], x: x }); });
      ev.sort(function (a, b) { return a.a - b.a || a.x.n - b.x.n; });
      var sec = {}, ordem = [];
      ev.forEach(function (e) { var c = Math.floor((e.a - 1) / 100) + 1; if (!sec[c]) { sec[c] = []; ordem.push(c); } sec[c].push(e); });
      var h = '<p class="of-ajuda">' + esc(TX.anos(ev.length)) + '</p><p class="of-nav">' + esc(TX.ir) + ': ' + ordem.map(function (c) { return '<a class="of-btn" style="padding:5px 12px;font-size:13px;margin:4px 4px 0 0" href="#of-s' + c + '">' + esc(TX.sec(c)) + '</a>'; }).join('') + '</p><div class="of-tl">';
      ordem.forEach(function (c) { h += '<div class="of-sec" id="of-s' + c + '">' + esc(TX.sec(c)) + '</div>' + sec[c].map(function (e) { return '<div class="of-ev"><a href="' + esc(e.x.u) + '"><b>' + e.a + '</b>' + esc(e.x.t) + '</a></div>'; }).join(''); });
      box.innerHTML = h + '</div>';
    });
  }

  /* ---------- placar ---------- */
  function placar(box) {
    var J = window.BTJog; if (!J || !J.conta) return;
    function lista(jogoId) { return window.BT_JOGOS && (window.BT_JOGOS[L] || []).filter(function (g) { return g[0] === jogoId; })[0]; }
    function desenhar() {
      var js = J.jogoSemana(), sem = J.semana(); if (!js) return;
      var h = '<h2 class="of-h">' + esc(TX.placar) + '</h2><p class="of-ajuda">' + esc(TX.jogoSem) + ': <a href="' + esc(js[2]) + '"><b>' + esc(js[1]) + '</b></a></p><a class="of-btn" href="' + esc(js[2]) + '">' + esc(TX.jogarAgora) + '</a><div class="of-top"></div><p class="of-ajuda">' + esc(TX.aviso2) + '</p>';
      box.innerHTML = h; var top = box.querySelector('.of-top'), c = J.conta();
      if (!c) { top.innerHTML = '<p class="of-ajuda">' + esc(TX.semConta) + '</p>'; return; }
      var api = ((window.BT_CAT && window.BT_CAT.api) || 'https://api.dsnorge.com/boreal').replace(/\/$/, ''), f = new URLSearchParams();
      f.set('acao', 'placar_top'); f.set('sessao', c.s); f.set('semana', sem); f.set('jogo', js[0]);
      fetch(api + '/album.php', { method: 'POST', body: f }).then(function (r) { return r.json(); }).then(function (r) {
        if (!r.ok) { top.innerHTML = '<p class="of-ajuda">' + esc(TX.erro) + '</p>'; return; }
        var t = '';
        if (!r.apelido) t += '<p class="of-ajuda">' + esc(TX.semApelido) + '</p>';
        t += r.top.length ? '<ol class="of-placar">' + r.top.map(function (x) { return '<li' + (x.eu ? ' style="border-color:#d4208f"' : '') + '><span>' + esc(x.apelido) + (x.eu ? ' (' + esc(TX.voce) + ')' : '') + '</span><span>' + x.pontos + ' ' + esc(TX.pts) + '</span></li>'; }).join('') + '</ol>' : '<p class="of-ajuda">' + esc(TX.vazio) + '</p>';
        top.innerHTML = t;
      }).catch(function () { top.innerHTML = '<p class="of-ajuda">' + esc(TX.erro) + '</p>'; });
    }
    var n = 0, t = setInterval(function () { if ((window.BT_JOGOS && J.jogoSemana()) || ++n > 40) { clearInterval(t); if (J.jogoSemana()) desenhar(); } }, 150);
  }

  /* ---------- retrato viking (a foto fica no aparelho: nada é enviado) ---------- */
  var TR = {
    pt: { tirar: '📷 Tirar selfie', escolher: '🖼️ Escolher foto', priv: 'A foto fica no seu aparelho: nada é enviado a nenhum servidor.', dica: 'Arraste o capacete até a sua cabeça. Com dois dedos (ou o controle de tamanho) ajuste o encaixe.', capacete: 'Capacete', capOp: ['Nenhum', 'Ferro', 'Pele', 'Faixa'], barba: 'Barba', barOp: ['Nenhuma', 'Curta', 'Longa', 'Tranças'], cor: 'Cor do cabelo e da barba', corOp: ['Loiro', 'Ruivo', 'Castanho', 'Preto', 'Grisalho'], guerra: 'Pintura de guerra', cic: 'Cicatriz', tat: 'Tatuagem', tatOp: ['Nenhuma', 'Runas', 'Valknut', 'Tribal'], filtro: 'Estilo', filOp: ['Cor', 'Gravura', 'Gelo', 'Ilustração'], fundo: 'Cenário', fundoOp: ['Fiorde', 'Aurora', 'Salão', 'Foto original'], prep: 'Preparando o cenário…', tam: 'Tamanho', giro: 'Girar', hor: 'Esquerda / direita', ver: 'Cima / baixo', nome: 'Seu nome (opcional, vai na faixa de baixo)', gen: 'Nome viking para', trocar: 'Trocar foto', erro: 'Não consegui abrir essa imagem.' },
    en: { tirar: '📷 Take a selfie', escolher: '🖼️ Choose a photo', priv: 'Your photo stays on your device: nothing is uploaded to any server.', dica: 'Drag the helmet onto your head. Use two fingers (or the size slider) to fit it.', capacete: 'Helmet', capOp: ['None', 'Iron', 'Fur', 'Headband'], barba: 'Beard', barOp: ['None', 'Short', 'Long', 'Braided'], cor: 'Hair and beard color', corOp: ['Blond', 'Red', 'Brown', 'Black', 'Grey'], guerra: 'War paint', cic: 'Scar', tat: 'Tattoo', tatOp: ['None', 'Runes', 'Valknut', 'Tribal'], filtro: 'Style', filOp: ['Color', 'Engraving', 'Frost', 'Illustration'], fundo: 'Scene', fundoOp: ['Fjord', 'Aurora', 'Hall', 'Original photo'], prep: 'Preparing the scene…', tam: 'Size', giro: 'Rotate', hor: 'Left / right', ver: 'Up / down', nome: 'Your name (optional, goes on the bottom banner)', gen: 'Viking name for', trocar: 'Change photo', erro: 'I could not open that image.' },
    no: { tirar: '📷 Ta en selfie', escolher: '🖼️ Velg et bilde', priv: 'Bildet blir på enheten din: ingenting lastes opp til noen server.', dica: 'Dra hjelmen på plass over hodet. Bruk to fingre (eller størrelsesglideren) for å justere.', capacete: 'Hjelm', capOp: ['Ingen', 'Jern', 'Pels', 'Pannebånd'], barba: 'Skjegg', barOp: ['Ingen', 'Kort', 'Langt', 'Flettet'], cor: 'Hår- og skjeggfarge', corOp: ['Blond', 'Rød', 'Brun', 'Svart', 'Grå'], guerra: 'Krigsmaling', cic: 'Arr', tat: 'Tatovering', tatOp: ['Ingen', 'Runer', 'Valknut', 'Tribal'], filtro: 'Stil', filOp: ['Farge', 'Gravyr', 'Frost', 'Illustrasjon'], fundo: 'Bakgrunn', fundoOp: ['Fjord', 'Nordlys', 'Hall', 'Originalbilde'], prep: 'Forbereder bakgrunnen…', tam: 'Størrelse', giro: 'Roter', hor: 'Venstre / høyre', ver: 'Opp / ned', nome: 'Navnet ditt (valgfritt, kommer på banneret nederst)', gen: 'Vikingnavn for', trocar: 'Bytt bilde', erro: 'Jeg kunne ikke åpne det bildet.' },
    es: { tirar: '📷 Hacerme un selfie', escolher: '🖼️ Elegir una foto', priv: 'La foto se queda en tu dispositivo: no se sube a ningún servidor.', dica: 'Arrastra el casco hasta tu cabeza. Con dos dedos (o el control de tamaño) ajústalo.', capacete: 'Casco', capOp: ['Ninguno', 'Hierro', 'Piel', 'Cinta'], barba: 'Barba', barOp: ['Ninguna', 'Corta', 'Larga', 'Trenzas'], cor: 'Color del pelo y la barba', corOp: ['Rubio', 'Pelirrojo', 'Castaño', 'Negro', 'Canoso'], guerra: 'Pintura de guerra', cic: 'Cicatriz', tat: 'Tatuaje', tatOp: ['Ninguno', 'Runas', 'Valknut', 'Tribal'], filtro: 'Estilo', filOp: ['Color', 'Grabado', 'Hielo', 'Ilustración'], fundo: 'Escenario', fundoOp: ['Fiordo', 'Aurora', 'Salón', 'Foto original'], prep: 'Preparando el escenario…', tam: 'Tamaño', giro: 'Girar', hor: 'Izquierda / derecha', ver: 'Arriba / abajo', nome: 'Tu nombre (opcional, va en la franja inferior)', gen: 'Nombre vikingo para', trocar: 'Cambiar foto', erro: 'No pude abrir esa imagen.' }
  }[L];
  var RW = 1080, RH = 1350, HAIR = ['#e3bf72', '#b5461f', '#6b4423', '#1f1b1b', '#b9b9b9'];
  function tom(hex, f) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; function c(v) { return Math.max(0, Math.min(255, Math.round(v * f))); } return 'rgb(' + c(r) + ',' + c(g) + ',' + c(b) + ')'; }
  function alea(i) { var t = (i * 1831565813 + 1) | 0; t = Math.imul(t ^ (t >>> 15), 1 | t); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function aco(x) { var g = x.createLinearGradient(-58, 0, 58, 0); g.addColorStop(0, '#5a626e'); g.addColorStop(.3, '#d9dee5'); g.addColorStop(.6, '#8d96a2'); g.addColorStop(1, '#4a525d'); return g; }

  /* tudo é desenhado numa unidade em que o rosto tem 100 de largura; (0,0) é o meio do rosto */
  function rtCabelo(x, cor, topo) {
    x.fillStyle = cor; x.strokeStyle = tom(cor, .6); x.lineWidth = 2;
    [-1, 1].forEach(function (s) {
      x.save(); x.scale(s, 1); x.beginPath(); x.moveTo(50, -40); x.bezierCurveTo(68, -6, 66, 60, 60, 118); x.lineTo(44, 112); x.bezierCurveTo(48, 60, 48, 0, 47, -40); x.closePath(); x.fill(); x.stroke(); x.restore();
    });
    if (topo) { x.beginPath(); x.moveTo(-56, -26); x.bezierCurveTo(-64, -84, -34, -96, 0, -96); x.bezierCurveTo(34, -96, 64, -84, 56, -26); x.bezierCurveTo(44, -50, 20, -58, 0, -58); x.bezierCurveTo(-20, -58, -44, -50, -56, -26); x.closePath(); x.fill(); x.stroke(); }
  }
  function rtFerro(x) {
    x.lineJoin = 'round'; x.lineWidth = 2.4; x.strokeStyle = '#262a31'; x.fillStyle = aco(x);
    x.beginPath(); x.moveTo(-58, -40); x.bezierCurveTo(-60, -74, -32, -94, 0, -94); x.bezierCurveTo(32, -94, 60, -74, 58, -40); x.closePath(); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(0, -94); x.lineTo(0, -41); x.lineWidth = 3; x.stroke(); x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(-3, -90); x.lineTo(-3, -44); x.stroke();
    x.lineWidth = 2.4; x.strokeStyle = '#262a31'; x.fillStyle = aco(x); x.beginPath(); x.rect(-60, -43, 120, 14); x.fill(); x.stroke();
    x.fillStyle = '#f5d98a'; for (var i = -48; i <= 48; i += 16) { x.beginPath(); x.arc(i, -36, 2.6, 0, 7); x.fill(); }
    x.fillStyle = aco(x); x.beginPath(); x.moveTo(-6, -29); x.lineTo(6, -29); x.lineTo(3.6, 12); x.lineTo(-3.6, 12); x.closePath(); x.fill(); x.lineWidth = 2; x.stroke();
  }
  function rtPele(x) {
    var g = x.createLinearGradient(0, -100, 0, -30); g.addColorStop(0, '#9a7b55'); g.addColorStop(1, '#5a432b');
    x.lineJoin = 'round'; x.lineWidth = 2.2; x.strokeStyle = '#3a2a1a'; x.fillStyle = g;
    x.beginPath(); x.moveTo(-62, -34); x.bezierCurveTo(-68, -88, -34, -104, 0, -104); x.bezierCurveTo(34, -104, 68, -88, 62, -34);
    for (var xx = 62; xx > -62; xx -= 12.4) x.quadraticCurveTo(xx - 6.2, -22, xx - 12.4, -34);
    x.closePath(); x.fill(); x.stroke();
    x.save(); x.clip(); for (var i = 0; i < 90; i++) { var px = -64 + alea(i) * 128, py = -108 + alea(i + 200) * 84, a = alea(i + 400) * 1.2 - .6; x.strokeStyle = i % 3 ? 'rgba(230,205,160,.55)' : 'rgba(40,26,14,.5)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.sin(a) * 7, py + Math.cos(a) * 7); x.stroke(); } x.restore();
  }
  function rtFaixa(x) {
    x.lineJoin = 'round'; x.fillStyle = '#a3201f'; x.strokeStyle = '#4a0c0c'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(-58, -44); x.quadraticCurveTo(0, -52, 58, -44); x.lineTo(58, -30); x.quadraticCurveTo(0, -38, -58, -30); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = '#f5c04a'; x.lineWidth = 2; x.beginPath(); for (var i = -50; i <= 50; i += 10) { x.lineTo(i, -39 + (i / 10 % 2 ? -3 : 3) + Math.abs(i) * .02); } x.stroke();
    x.fillStyle = '#a3201f'; x.strokeStyle = '#4a0c0c'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(56, -38); x.lineTo(72, -10); x.lineTo(62, -8); x.lineTo(50, -32); x.closePath(); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(56, -38); x.lineTo(80, -24); x.lineTo(72, -16); x.lineTo(50, -34); x.closePath(); x.fill(); x.stroke();
  }
  function rtBarba(x, tipo, cor) {
    var oy = tipo === 2 ? 152 : tipo === 3 ? 96 : 84, escuro = tom(cor, .6);
    x.lineJoin = 'round'; x.fillStyle = cor; x.strokeStyle = escuro; x.lineWidth = 2;
    x.beginPath(); x.moveTo(-50, -4); x.bezierCurveTo(-56, 40, tipo === 2 ? -48 : -46, tipo === 2 ? 110 : 76, tipo === 2 ? 0 : -18, oy);
    if (tipo !== 2) x.quadraticCurveTo(0, oy + 8, 18, oy);
    x.bezierCurveTo(tipo === 2 ? 48 : 46, tipo === 2 ? 110 : 76, 56, 40, 50, -4);
    x.bezierCurveTo(44, 12, 36, 22, 32, 34); x.quadraticCurveTo(0, 52, -32, 34); x.bezierCurveTo(-36, 22, -44, 12, -50, -4); x.closePath(); x.fill(); x.stroke();
    x.save(); x.clip(); x.lineWidth = 1.4;
    for (var i = 0; i < 110; i++) { var px = -56 + alea(i + 7) * 112, py = 0 + alea(i + 300) * (oy + 6), l = 10 + alea(i + 600) * 16; x.strokeStyle = i % 2 ? tom(cor, .78) : tom(cor, 1.2); x.globalAlpha = .55; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + (px > 0 ? 2 : -2), py + l / 2, px * .94, py + l); x.stroke(); }
    x.restore(); x.globalAlpha = 1;
    [-1, 1].forEach(function (s) { x.save(); x.scale(s, 1); x.fillStyle = cor; x.strokeStyle = escuro; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 19); x.bezierCurveTo(10, 15, 24, 18, 36, 31); x.bezierCurveTo(40, 38, 33, 42, 27, 35); x.bezierCurveTo(19, 28, 9, 28, 0, 28); x.closePath(); x.fill(); x.stroke(); x.restore(); });
    if (tipo === 3) { [-14, 14].forEach(function (bx) { for (var k = 0; k < 6; k++) { x.fillStyle = k % 2 ? tom(cor, .8) : cor; x.strokeStyle = escuro; x.lineWidth = 1.5; x.beginPath(); x.ellipse(bx + (k % 2 ? -1.5 : 1.5), 90 + k * 8, 7, 5.2, 0, 0, 7); x.fill(); x.stroke(); } x.fillStyle = '#f5c04a'; x.strokeStyle = '#8a5a00'; x.beginPath(); x.arc(bx, 141, 5.5, 0, 7); x.fill(); x.stroke(); }); }
  }
  function rtGuerra(x) {
    x.save(); x.lineCap = 'round'; x.strokeStyle = 'rgba(22,72,150,.78)'; x.lineWidth = 6;
    for (var i = 0; i < 3; i++) { x.beginPath(); x.moveTo(14 + i * 9, -6 + i * 1); x.lineTo(26 + i * 9, 26 + i * 1); x.stroke(); }
    x.restore();
  }
  function rtBlur(p, w, h, r) {
    var t = new Uint8ClampedArray(p.length), n = 2 * r + 1, x, y, k, o, s0, s1, s2, a, b;
    for (y = 0; y < h; y++) {
      o = y * w * 4; s0 = s1 = s2 = 0;
      for (k = -r; k <= r; k++) { x = k < 0 ? 0 : k >= w ? w - 1 : k; s0 += p[o + x * 4]; s1 += p[o + x * 4 + 1]; s2 += p[o + x * 4 + 2]; }
      for (x = 0; x < w; x++) { t[o + x * 4] = s0 / n; t[o + x * 4 + 1] = s1 / n; t[o + x * 4 + 2] = s2 / n; a = x - r < 0 ? 0 : x - r; b = x + r + 1 >= w ? w - 1 : x + r + 1; s0 += p[o + b * 4] - p[o + a * 4]; s1 += p[o + b * 4 + 1] - p[o + a * 4 + 1]; s2 += p[o + b * 4 + 2] - p[o + a * 4 + 2]; }
    }
    for (x = 0; x < w; x++) {
      s0 = s1 = s2 = 0;
      for (k = -r; k <= r; k++) { y = k < 0 ? 0 : k >= h ? h - 1 : k; o = (y * w + x) * 4; s0 += t[o]; s1 += t[o + 1]; s2 += t[o + 2]; }
      for (y = 0; y < h; y++) { o = (y * w + x) * 4; p[o] = s0 / n; p[o + 1] = s1 / n; p[o + 2] = s2 / n; a = y - r < 0 ? 0 : y - r; b = y + r + 1 >= h ? h - 1 : y + r + 1; s0 += t[(b * w + x) * 4] - t[(a * w + x) * 4]; s1 += t[(b * w + x) * 4 + 1] - t[(a * w + x) * 4 + 1]; s2 += t[(b * w + x) * 4 + 2] - t[(a * w + x) * 4 + 2]; }
    }
  }
  /* estilo ilustração: suaviza a pele, achata os tons em faixas e desenha contornos, para a foto combinar com o capacete e a barba */
  function rtIlustra(c) {
    var x = c.getContext('2d'), w = c.width, h = c.height, d = x.getImageData(0, 0, w, h), p = d.data, q = new Uint8ClampedArray(p), i, r, g, b, l, lq, f, gx, gy, m, e = new Float32Array(w * h), step = 255 / 6;
    rtBlur(p, w, h, 5); rtBlur(p, w, h, 5); rtBlur(q, w, h, 2);
    for (i = 0; i < e.length; i++) e[i] = .3 * q[i * 4] + .59 * q[i * 4 + 1] + .11 * q[i * 4 + 2];
    for (i = 0; i < w * h; i++) {
      var o = i * 4; r = p[o]; g = p[o + 1]; b = p[o + 2]; l = .3 * r + .59 * g + .11 * b;
      lq = (Math.floor(l / step) + .5) * step; f = lq / Math.max(l, 8); lq = .6 * lq + .4 * l; f = lq / Math.max(l, 8);
      r = l + (r * f - lq) * 1.08; g = l + (g * f - lq) * 1.08; b = l + (b * f - lq) * 1.08;
      r = r * f; g = g * f; b = b * f;
      r = (r - 120) * 1.06 + 124; g = (g - 120) * 1.06 + 119; b = (b - 120) * 1.06 + 110;
      var x1 = i % w, y1 = (i / w) | 0;
      if (x1 > 0 && y1 > 0 && x1 < w - 1 && y1 < h - 1) {
        gx = e[i - w + 1] + 2 * e[i + 1] + e[i + w + 1] - e[i - w - 1] - 2 * e[i - 1] - e[i + w - 1]; gy = e[i + w - 1] + 2 * e[i + w] + e[i + w + 1] - e[i - w - 1] - 2 * e[i - w] - e[i - w + 1];
        m = Math.sqrt(gx * gx + gy * gy);
        if (m > 55) { m = 1 - Math.min(.82, (m - 55) / 160); r *= m; g *= m; b *= m; }
      }
      p[o] = r < 0 ? 0 : r > 255 ? 255 : r; p[o + 1] = g < 0 ? 0 : g > 255 ? 255 : g; p[o + 2] = b < 0 ? 0 : b > 255 ? 255 : b;
    }
    x.putImageData(d, 0, 0);
  }
  function rtTatuagem(x, t) {
    x.save(); x.strokeStyle = 'rgba(18,38,92,.82)'; x.fillStyle = 'rgba(18,38,92,.82)'; x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = 2.2;
    if (t === 1) { x.font = '700 10px ' + RUNEFONT; x.textAlign = 'center'; 'ᛟᚦᛁᚾ'.split('').forEach(function (ch, i) { x.fillText(ch, -26, 1 + i * 9.5); }); 'ᚦᛟᚱ'.split('').forEach(function (ch, i) { x.fillText(ch, 26, 4 + i * 9.5); }); }
    else if (t === 2) { [-26, 26].forEach(function (cx) { for (var k = 0; k < 3; k++) { x.save(); x.translate(cx, 12); x.rotate(k * 2.0944); x.beginPath(); x.moveTo(0, -9); x.lineTo(7.8, 4.5); x.lineTo(-7.8, 4.5); x.closePath(); x.stroke(); x.restore(); } }); }
    else if (t === 3) { [-1, 1].forEach(function (s) { x.beginPath(); x.moveTo(s * 12, 2); x.quadraticCurveTo(s * 26, -5, s * 38, 6); x.stroke(); x.beginPath(); x.moveTo(s * 14, 12); x.quadraticCurveTo(s * 27, 5, s * 39, 18); x.stroke(); x.beginPath(); x.arc(s * 24, 21, 1.8, 0, 7); x.fill(); x.beginPath(); x.arc(s * 31, 24, 1.8, 0, 7); x.fill(); }); }
    x.restore();
  }
  function rtCicatriz(x) {
    x.save(); x.lineCap = 'round'; x.strokeStyle = 'rgba(150,34,48,.9)'; x.lineWidth = 3.2; x.beginPath(); x.moveTo(36, -28); x.quadraticCurveTo(41, -10, 34, 8); x.stroke();
    x.strokeStyle = 'rgba(255,225,215,.8)'; x.lineWidth = 1.2; for (var i = 0; i < 5; i++) { var t = i / 4, px = 36 + (41 - 36) * 2 * t * (1 - t) * 1.0 + (34 - 36) * t * t, py = -28 + 36 * t; x.beginPath(); x.moveTo(px - 4, py - 1.5); x.lineTo(px + 4, py + 1.5); x.stroke(); }
    x.restore();
  }
  function rtFiltro(c, f) {
    var ilus = f === 3; if (ilus) rtIlustra(c);
    var x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height), p = d.data, i, r, g, b, l;
    for (i = 0; !ilus && i < p.length; i += 4) {
      r = p[i]; g = p[i + 1]; b = p[i + 2]; l = .3 * r + .59 * g + .11 * b;
      if (f === 0) { r = l + (r - l) * 1.12; g = l + (g - l) * 1.12; b = l + (b - l) * 1.12; r = (r - 128) * 1.07 + 132; g = (g - 128) * 1.07 + 130; b = (b - 128) * 1.07 + 126; }
      else if (f === 1) { l = (l - 128) * 1.25 + 126; r = l * 1.08 + 10; g = l * .97 + 4; b = l * .78; }
      else { r = l + (r - l) * .45; g = l + (g - l) * .45; b = l + (b - l) * .45; r = ((r - 128) * 1.1 + 128) * .9; g = ((g - 128) * 1.1 + 128) * .99; b = ((b - 128) * 1.1 + 128) * 1.14 + 6; }
      p[i] = r < 0 ? 0 : r > 255 ? 255 : r; p[i + 1] = g < 0 ? 0 : g > 255 ? 255 : g; p[i + 2] = b < 0 ? 0 : b > 255 ? 255 : b;
    }
    x.putImageData(d, 0, 0);
    var v = x.createRadialGradient(RW / 2, RH * .42, RW * .35, RW / 2, RH * .5, RW * .95); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,6,30,.55)'); x.fillStyle = v; x.fillRect(0, 0, RW, RH);
  }
  function rtCobrir(x, src, w, h) { var k = Math.max(RW / w, RH / h); x.drawImage(src, (RW - w * k) / 2, (RH - h * k) / 2, w * k, h * k); }
  function rtBase(im, f, cena, mask) {
    var c = document.createElement('canvas'); c.width = RW; c.height = RH; var x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
    if (cena < 3 && mask) {
      rtCena(x, cena); var pc = document.createElement('canvas'); pc.width = RW; pc.height = RH; var px = pc.getContext('2d'); px.imageSmoothingQuality = 'high';
      rtCobrir(px, im, im.naturalWidth, im.naturalHeight); px.globalCompositeOperation = 'destination-in'; px.drawImage(mask, 0, 0); x.drawImage(pc, 0, 0);
    } else rtCobrir(x, im, im.naturalWidth, im.naturalHeight);
    rtFiltro(c, f); return c;
  }
  /* separa a pessoa do fundo no próprio aparelho (modelo MediaPipe hospedado em /g/seg/); se falhar, usa um recorte oval */
  var rtSegObj = null;
  function rtMascara(im, cb) {
    var feito = false;
    function fim(m) { if (feito) return; feito = true; cb(m); }
    function oval() {
      var c = document.createElement('canvas'); c.width = RW; c.height = RH; var x = c.getContext('2d'); x.filter = 'none'; x.fillStyle = '#000';
      x.beginPath(); x.ellipse(RW / 2, RH * .36, RW * .3, RH * .26, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(RW * .02, RH); x.bezierCurveTo(RW * .02, RH * .66, RW * .2, RH * .6, RW / 2, RH * .6); x.bezierCurveTo(RW * .8, RH * .6, RW * .98, RH * .66, RW * .98, RH); x.closePath(); x.fill(); return c;
    }
    function ir() {
      try {
        if (!rtSegObj) { rtSegObj = new window.SelfieSegmentation({ locateFile: function (f) { return '/g/seg/' + f; } }); rtSegObj.setOptions({ modelSelection: 0 }); }
        rtSegObj.onResults(function (r) {
          try {
            var c = document.createElement('canvas'); c.width = RW; c.height = RH; var x = c.getContext('2d'); rtCobrir(x, r.segmentationMask, im.naturalWidth, im.naturalHeight);
            var d = x.getImageData(0, 0, RW, RH), p = d.data, i, a, n = 0;
            for (i = 0; i < p.length; i += 4) { a = (p[i + 3] - 70) / 110; a = a < 0 ? 0 : a > 1 ? 1 : a; a = a * a * (3 - 2 * a); n += a; p[i] = p[i + 1] = p[i + 2] = 0; p[i + 3] = a * 255; }
            x.putImageData(d, 0, 0); fim(n > RW * RH * .03 ? c : oval());
          } catch (e) { fim(oval()); }
        });
        var pr = rtSegObj.send({ image: im }); if (pr && pr.catch) pr.catch(function () { fim(oval()); });
      } catch (e) { fim(oval()); }
    }
    setTimeout(function () { fim(oval()); }, 25000);
    if (window.SelfieSegmentation) ir(); else { var s = document.createElement('script'); s.src = '/g/seg/selfie_segmentation.js'; s.onload = ir; s.onerror = function () { fim(oval()); }; document.head.appendChild(s); }
  }
  function rtDrakkar(x, cx, by, k) {
    x.save(); x.translate(cx, by); x.scale(k, k); x.fillStyle = '#120a22'; x.strokeStyle = '#120a22';
    x.beginPath(); x.moveTo(-200, -58); x.quadraticCurveTo(0, 10, 205, -78); x.bezierCurveTo(190, 0, 120, 28, 0, 30); x.bezierCurveTo(-120, 28, -190, 0, -200, -58); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(205, -78); x.bezierCurveTo(205, -104, 228, -126, 250, -110); x.bezierCurveTo(244, -102, 236, -100, 229, -104); x.bezierCurveTo(224, -92, 218, -84, 212, -72); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(-200, -58); x.bezierCurveTo(-214, -80, -208, -96, -192, -100); x.bezierCurveTo(-196, -88, -192, -76, -186, -66); x.closePath(); x.fill();
    x.fillRect(-4, -230, 8, 210); x.fillRect(-96, -224, 192, 6);
    x.fillStyle = '#7a1b1b'; x.beginPath(); x.moveTo(-90, -218); x.lineTo(90, -218); x.lineTo(84, -108); x.quadraticCurveTo(0, -96, -84, -108); x.closePath(); x.fill();
    x.fillStyle = '#e8d8b8'; for (var i = -70; i < 80; i += 40) { x.beginPath(); x.moveTo(i, -218); x.lineTo(i + 18, -218); x.lineTo(i + 16, -104); x.lineTo(i - 2, -104); x.closePath(); x.fill(); }
    x.lineWidth = 2; x.beginPath(); x.moveTo(0, -230); x.lineTo(-198, -62); x.moveTo(0, -230); x.lineTo(206, -80); x.stroke();
    for (var t = .1; t < .95; t += .08) { var u = 1 - t, px = u * u * -200 + t * t * 205, py = u * u * -58 + 2 * u * t * 10 + t * t * -78; x.fillStyle = ((t * 12) | 0) % 2 ? '#c9a227' : '#8a1c1c'; x.beginPath(); x.arc(px, py + 12, 9, 0, 7); x.fill(); x.strokeStyle = '#120a22'; x.lineWidth = 1.5; x.stroke(); }
    x.restore();
  }
  function rtEscudo(x, cx, cy, r, cor) {
    x.save(); x.fillStyle = cor; x.strokeStyle = '#1e1208'; x.lineWidth = 4; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(232,216,184,.8)'; x.lineWidth = 6; x.beginPath(); x.moveTo(cx - r, cy); x.lineTo(cx + r, cy); x.moveTo(cx, cy - r); x.lineTo(cx, cy + r); x.stroke();
    var g = x.createRadialGradient(cx - 4, cy - 4, 2, cx, cy, r * .28); g.addColorStop(0, '#e9edf2'); g.addColorStop(1, '#69717c'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r * .24, 0, 7); x.fill(); x.stroke(); x.restore();
  }
  function rtCena(x, n) {
    var W = RW, H = RH, i, g, k;
    if (n === 0) {
      var hz = H * .62; g = x.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, '#2a1a55'); g.addColorStop(.35, '#9c3a7a'); g.addColorStop(.72, '#f58a3a'); g.addColorStop(1, '#ffd77a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      g = x.createRadialGradient(W * .68, hz - 20, 10, W * .68, hz - 20, 460); g.addColorStop(0, 'rgba(255,240,190,.95)'); g.addColorStop(.25, 'rgba(255,200,110,.5)'); g.addColorStop(1, 'rgba(255,160,80,0)'); x.fillStyle = g; x.fillRect(0, 0, W, hz + 40);
      x.fillStyle = '#fff3c8'; x.beginPath(); x.arc(W * .68, hz - 20, 66, 0, 7); x.fill();
      [[hz - 110, '#6a3a7a'], [hz - 60, '#46285f'], [hz - 10, '#2a1840']].forEach(function (m, q) { x.fillStyle = m[1]; x.beginPath(); x.moveTo(0, hz + 2); for (i = 0; i <= W + 40; i += 36) x.lineTo(i, m[0] - Math.abs(Math.sin(i * .006 * (q + 1.4) + q * 2.2)) * (120 - q * 22) - Math.sin(i * .02 + q) * 12); x.lineTo(W, hz + 2); x.closePath(); x.fill(); });
      g = x.createLinearGradient(0, hz, 0, H); g.addColorStop(0, '#d0724a'); g.addColorStop(.25, '#6a3f6e'); g.addColorStop(1, '#170f34'); x.fillStyle = g; x.fillRect(0, hz, W, H - hz);
      for (i = 0; i < 24; i++) { x.fillStyle = 'rgba(255,225,160,' + (.5 - i * .02) + ')'; var rw = 230 - i * 7; x.fillRect(W * .68 - rw / 2 + Math.sin(i * 1.7) * 16, hz + 8 + i * 15, rw, 4); }
      rtDrakkar(x, 190, hz + 34, .72);
      x.fillStyle = '#0b0618'; for (k = 0; k < 2; k++) { var bx = k ? W + 10 : -10, dir = k ? -1 : 1; for (i = 0; i < 7; i++) { var tx = bx + dir * (i % 3) * 36, ty = hz + 30 - i * 70 + 380, tw = 90 - i * 6; x.beginPath(); x.moveTo(tx - tw / 2, ty); x.lineTo(tx, ty - 190); x.lineTo(tx + tw / 2, ty); x.closePath(); x.fill(); } }
    } else if (n === 1) {
      g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#040818'); g.addColorStop(.55, '#0b2a3c'); g.addColorStop(1, '#14485a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      for (i = 0; i < 170; i++) { x.fillStyle = 'rgba(255,255,255,' + (.25 + alea(i + 900) * .7) + ')'; x.beginPath(); x.arc(alea(i) * W, alea(i + 50) * H * .65, .6 + alea(i + 80) * 1.7, 0, 7); x.fill(); }
      [['61,255,176', 260, 0], ['124,92,255', 180, 1.4], ['0,212,255', 330, 2.6]].forEach(function (b) {
        for (var px = 0; px <= W; px += 5) { var yc = b[1] + 150 + Math.sin(px * .006 + b[2]) * 90 + Math.sin(px * .015 + b[2] * 2) * 26, gr = x.createLinearGradient(0, yc - 300, 0, yc + 40); gr.addColorStop(0, 'rgba(' + b[0] + ',0)'); gr.addColorStop(.8, 'rgba(' + b[0] + ',.38)'); gr.addColorStop(1, 'rgba(' + b[0] + ',0)'); x.fillStyle = gr; x.fillRect(px, yc - 300, 5, 340); }
      });
      x.fillStyle = '#0a1a2e'; x.beginPath(); x.moveTo(0, H * .64); for (i = 0; i <= W + 30; i += 30) x.lineTo(i, H * .6 - Math.abs(Math.sin(i * .006 + 1)) * 190 - Math.sin(i * .03) * 16); x.lineTo(W, H * .64); x.closePath(); x.fill();
      x.fillStyle = 'rgba(210,235,255,.55)'; for (i = 60; i < W; i += 30) { var ph = H * .6 - Math.abs(Math.sin(i * .006 + 1)) * 190 - Math.sin(i * .03) * 16; if (ph < H * .5) { x.beginPath(); x.moveTo(i - 24, ph + 40); x.lineTo(i, ph); x.lineTo(i + 24, ph + 40); x.closePath(); x.fill(); } }
      g = x.createLinearGradient(0, H * .62, 0, H); g.addColorStop(0, '#3a6f88'); g.addColorStop(1, '#d9ecf7'); x.fillStyle = g; x.fillRect(0, H * .64, W, H);
      x.fillStyle = '#04101a'; for (i = 0; i < 26; i++) { var fx = alea(i + 300) * W, fy = H * .66 + alea(i + 340) * 90, fh = 120 + alea(i + 370) * 120; for (k = 0; k < 3; k++) { x.beginPath(); x.moveTo(fx - (60 - k * 14), fy - k * fh * .28); x.lineTo(fx, fy - fh * (.5 + k * .25)); x.lineTo(fx + (60 - k * 14), fy - k * fh * .28); x.closePath(); x.fill(); } }
      x.fillStyle = '#7d8590'; x.strokeStyle = '#2d343c'; x.lineWidth = 4; x.beginPath(); x.moveTo(840, 960); x.quadraticCurveTo(830, 700, 900, 650); x.quadraticCurveTo(980, 700, 960, 960); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = '#e8d8b8'; x.font = '700 40px ' + RUNEFONT; x.textAlign = 'center'; 'ᚠᚢᚦᚨᚱᚲ'.split('').forEach(function (ch, q) { x.fillText(ch, 900, 730 + q * 38); });
    } else {
      x.fillStyle = '#3a2314'; x.fillRect(0, 0, W, H);
      for (i = 0; i < W; i += 54) { x.fillStyle = (i / 54) % 2 ? '#40281a' : '#33200f'; x.fillRect(i, 0, 52, H); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(i + 52, 0, 2, H); }
      x.fillStyle = '#1a0f07'; x.fillRect(0, 0, W, 150); x.fillStyle = '#2a190c'; for (i = 0; i < 5; i++) x.fillRect(0, 20 + i * 26, W, 10);
      x.strokeStyle = '#c9a227'; x.lineWidth = 3; x.beginPath(); for (i = 0; i <= W; i += 24) x.lineTo(i, 160 + (i / 24 % 2 ? 0 : 14)); x.stroke();
      [['#8a1c1c', 130], ['#1f3f78', 340], ['#c9a227', 540], ['#2d6a3a', 740], ['#5b2a7a', 950]].forEach(function (e, q) { rtEscudo(x, e[1], 330 + (q % 2 ? 30 : 0), 84, e[0]); });
      x.fillStyle = '#c9a227'; x.font = '700 46px ' + RUNEFONT; x.textAlign = 'center'; x.fillText('ᛒᛟᚱᛖᚨᛚ ᛋᚨᚷᚨ', W / 2, 520);
      [90, W - 90].forEach(function (tx) {
        var gl = x.createRadialGradient(tx, 720, 10, tx, 720, 520); gl.addColorStop(0, 'rgba(255,170,60,.55)'); gl.addColorStop(1, 'rgba(255,120,20,0)'); x.fillStyle = gl; x.fillRect(0, 150, W, H);
        x.fillStyle = '#1e1208'; x.fillRect(tx - 7, 770, 14, 300);
        var fg = x.createRadialGradient(tx, 735, 4, tx, 730, 56); fg.addColorStop(0, '#fff3b0'); fg.addColorStop(.5, '#ffa21f'); fg.addColorStop(1, 'rgba(220,60,0,0)'); x.fillStyle = fg; x.beginPath(); x.moveTo(tx, 640); x.quadraticCurveTo(tx + 50, 720, tx + 24, 770); x.lineTo(tx - 24, 770); x.quadraticCurveTo(tx - 50, 720, tx, 640); x.fill();
      });
      g = x.createLinearGradient(0, H * .8, 0, H); g.addColorStop(0, '#2a180a'); g.addColorStop(1, '#120a04'); x.fillStyle = g; x.fillRect(0, H * .8, W, H);
    }
  }
  function rtFit(x, t, max, px, fam, peso) { var s = px; x.font = peso + ' ' + s + 'px ' + fam; while (x.measureText(t).width > max && s > 20) { s -= 2; x.font = peso + ' ' + s + 'px ' + fam; } }
  function rtDesenhar(c, S, base) {
    var x = c.getContext('2d'); x.clearRect(0, 0, RW, RH); x.drawImage(base, 0, 0);
    x.save(); x.translate(S.x, S.y); x.rotate(S.rot * Math.PI / 180); var k = S.w / 100; x.scale(k, k);
    var cor = HAIR[S.cor];
    if (S.guerra) rtGuerra(x);
    if (S.tat) rtTatuagem(x, S.tat);
    if (S.cic) rtCicatriz(x);
    if (S.cap) rtCabelo(x, cor, S.cap === 3);
    if (S.bar) rtBarba(x, S.bar, cor);
    if (S.cap === 1) rtFerro(x); else if (S.cap === 2) rtPele(x); else if (S.cap === 3) rtFaixa(x);
    x.restore();
    x.strokeStyle = '#f5a800'; x.lineWidth = 10; x.strokeRect(30, 30, RW - 60, RH - 60);
    var g = x.createLinearGradient(0, RH - 260, 0, RH - 30); g.addColorStop(0, 'rgba(42,26,85,.0)'); g.addColorStop(.25, 'rgba(42,26,85,.88)'); g.addColorStop(1, 'rgba(42,26,85,.96)'); x.fillStyle = g; x.fillRect(35, RH - 260, RW - 70, 225);
    x.textAlign = 'center'; var nome = (S.nome || '').trim(), viking = nome ? nomeViking(nome, S.gen === 'f').nome : TX.hub[5][2], rn = runas(nome || 'boreal saga', false);
    x.fillStyle = '#ffd77a'; rtFit(x, rn, 900, 58, RUNEFONT, 700); x.fillText(rn, RW / 2, RH - 168);
    x.fillStyle = '#fff'; rtFit(x, viking, 900, 62, 'Georgia,serif', 800); x.fillText(viking, RW / 2, RH - 98);
    x.fillStyle = 'rgba(255,255,255,.9)'; x.font = '800 30px system-ui,sans-serif'; x.fillText('borealsagaplay.com', RW / 2, RH - 54);
  }
  function ferramentaRetrato(box) {
    var tok = 0, mask = null, S = { x: RW / 2, y: RH * .4, w: RW * .42, rot: 0, cap: 0, bar: 1, cor: 1, guerra: false, fil: 0, cena: 0, cic: false, tat: 0, gen: 'm', nome: '' }, img = null, base = null, cv, pend = false, pts = {}, d0 = 0, w0 = 0;
    function grupo(id, rot, ops, atual, extra) {
      return '<div class="rt-g" role="radiogroup" aria-label="' + esc(rot) + '"><span class="rt-l">' + esc(rot) + '</span>' + ops.map(function (o, i) {
        return '<button type="button" role="radio" class="rt-c' + (extra === 'cor' ? ' rt-sw' : '') + (i === atual ? ' on' : '') + '" aria-checked="' + (i === atual) + '" data-g="' + id + '" data-v="' + i + '"' + (extra === 'cor' ? ' style="background:' + HAIR[i] + '" aria-label="' + esc(o) + '" title="' + esc(o) + '"' : '') + '>' + (extra === 'cor' ? '' : esc(o)) + '</button>';
      }).join('') + '</div>';
    }
    function sld(id, rot, mn, mx, st) { return '<label class="rt-s"><span>' + esc(rot) + '</span><input type="range" data-s="' + id + '" min="' + mn + '" max="' + mx + '" step="' + st + '"></label>'; }
    box.innerHTML = '<div class="rt"><div class="rt-ini"><button type="button" class="of-btn rt-cam">' + esc(TR.tirar) + '</button><button type="button" class="of-btn of-b2 rt-gal">' + esc(TR.escolher) + '</button>' +
      '<input type="file" accept="image/*" capture="user" hidden class="rt-fc"><input type="file" accept="image/*" hidden class="rt-fg"></div><p class="of-ajuda rt-priv">' + esc(TR.priv) + '</p><p class="of-ajuda rt-erro" role="alert" hidden>' + esc(TR.erro) + '</p>' +
      '<div class="rt-ed" hidden><div class="rt-cv"><canvas width="' + RW + '" height="' + RH + '"></canvas></div><p class="of-ajuda">' + esc(TR.dica) + '</p><div class="rt-ctl">' +
      grupo('cena', TR.fundo, TR.fundoOp, S.cena) + '<p class="of-ajuda rt-prep" hidden>' + esc(TR.prep) + '</p>' + grupo('cap', TR.capacete, TR.capOp, S.cap) + grupo('bar', TR.barba, TR.barOp, S.bar) + grupo('cor', TR.cor, TR.corOp, S.cor, 'cor') + grupo('tat', TR.tat, TR.tatOp, S.tat) +
      '<div class="rt-g"><label class="rt-ck"><input type="checkbox" data-g="guerra"> ' + esc(TR.guerra) + '</label> <label class="rt-ck" style="margin-left:16px"><input type="checkbox" data-g="cic"> ' + esc(TR.cic) + '</label></div>' + grupo('fil', TR.filtro, TR.filOp, S.fil) +
      sld('w', TR.tam, 160, 1000, 2) + sld('rot', TR.giro, -35, 35, 1) + sld('x', TR.hor, 0, RW, 2) + sld('y', TR.ver, 0, RH, 2) +
      '<div class="rt-g"><label class="rt-l" for="rt-n">' + esc(TR.nome) + '</label><input type="text" id="rt-n" maxlength="40" autocomplete="off"></div>' + grupo('gen', TR.gen, [TX.masc, TX.fem], 0) +
      '</div><div class="of-ac rt-ac"><button type="button" class="of-btn of-bd">' + esc(TX.baixar) + '</button><button type="button" class="of-btn of-b2 of-bs">' + esc(TX.compartilhar) + '</button><button type="button" class="of-btn rt-tr" style="background:#555">' + esc(TR.trocar) + '</button></div></div></div>';
    cv = box.querySelector('canvas');
    function sync() { box.querySelectorAll('[data-s]').forEach(function (s) { s.value = S[s.getAttribute('data-s')]; }); }
    function pedir() { if (pend || !base) return; pend = true; requestAnimationFrame(function () { pend = false; rtDesenhar(cv, S, base); }); }
    function nova() { if (img) { base = rtBase(img, S.fil, S.cena, mask); pedir(); } }
    function preparar() {
      if (!img || S.cena > 2 || mask) return; var t = ++tok, im = img, pp = box.querySelector('.rt-prep'); pp.hidden = false;
      rtMascara(im, function (m) { if (t !== tok || im !== img) return; mask = m; pp.hidden = true; nova(); });
    }
    function carregar(f) {
      if (!f) return; var u = URL.createObjectURL(f), im = new Image(), er = box.querySelector('.rt-erro'); er.hidden = true;
      im.onload = function () {
        URL.revokeObjectURL(u); img = im; mask = null; tok++; S.x = RW / 2; S.y = RH * .4; S.w = RW * .42; S.rot = 0;
        box.querySelector('.rt-ini').hidden = true; box.querySelector('.rt-ed').hidden = false; box.querySelector('.rt-priv').hidden = false; nova(); sync(); preparar();
        try { if ('FaceDetector' in window) new window.FaceDetector({ maxDetectedFaces: 1, fastMode: true }).detect(im).then(function (r) { var b = r && r[0] && r[0].boundingBox; if (!b) return; var s = Math.max(RW / im.naturalWidth, RH / im.naturalHeight), ox = (RW - im.naturalWidth * s) / 2, oy = (RH - im.naturalHeight * s) / 2; S.x = ox + (b.x + b.width / 2) * s; S.y = oy + (b.y + b.height * .48) * s; S.w = Math.max(160, Math.min(1000, b.width * s)); sync(); pedir(); }).catch(function () {}); } catch (e) {}
      };
      im.onerror = function () { URL.revokeObjectURL(u); er.hidden = false; };
      im.src = u;
    }
    var fc = box.querySelector('.rt-fc'), fg = box.querySelector('.rt-fg');
    box.querySelector('.rt-cam').onclick = function () { fc.value = ''; fc.click(); }; box.querySelector('.rt-gal').onclick = function () { fg.value = ''; fg.click(); };
    fc.onchange = function () { carregar(fc.files && fc.files[0]); }; fg.onchange = function () { carregar(fg.files && fg.files[0]); };
    box.querySelector('.rt-tr').onclick = function () { box.querySelector('.rt-ed').hidden = true; box.querySelector('.rt-ini').hidden = false; img = null; base = null; mask = null; tok++; };
    box.querySelectorAll('.rt-c').forEach(function (b) { b.onclick = function () {
      var g = b.getAttribute('data-g'), v = +b.getAttribute('data-v'); if (g === 'gen') S.gen = v ? 'f' : 'm'; else S[g] = v;
      b.parentNode.querySelectorAll('.rt-c').forEach(function (o) { var on = o === b; o.classList.toggle('on', on); o.setAttribute('aria-checked', on); });
      if (g === 'fil') nova(); else if (g === 'cena') { nova(); preparar(); } else pedir();
    }; });
    box.querySelector('[data-g=guerra]').onchange = function (e) { S.guerra = e.target.checked; pedir(); };
    box.querySelector('[data-g=cic]').onchange = function (e) { S.cic = e.target.checked; pedir(); };
    box.querySelectorAll('[data-s]').forEach(function (s) { s.oninput = function () { S[s.getAttribute('data-s')] = +s.value; pedir(); }; });
    box.querySelector('#rt-n').oninput = function (e) { S.nome = e.target.value; pedir(); };
    function pos(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * RW / r.width, y: (e.clientY - r.top) * RH / r.height }; }
    function dist() { var k = Object.keys(pts); return k.length === 2 ? Math.hypot(pts[k[0]].x - pts[k[1]].x, pts[k[0]].y - pts[k[1]].y) : 0; }
    cv.addEventListener('pointerdown', function (e) { try { cv.setPointerCapture(e.pointerId); } catch (x) {} pts[e.pointerId] = pos(e); if (Object.keys(pts).length === 2) { d0 = dist(); w0 = S.w; } e.preventDefault(); });
    cv.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId]) return; var p = pos(e), o = pts[e.pointerId], n = Object.keys(pts).length;
      if (n === 1) { S.x = Math.max(0, Math.min(RW, S.x + p.x - o.x)); S.y = Math.max(0, Math.min(RH, S.y + p.y - o.y)); }
      pts[e.pointerId] = p; if (n === 2 && d0) S.w = Math.max(160, Math.min(1000, w0 * dist() / d0));
      sync(); pedir();
    });
    function fim(e) { delete pts[e.pointerId]; }
    cv.addEventListener('pointerup', fim); cv.addEventListener('pointercancel', fim);
    cv.addEventListener('wheel', function (e) { e.preventDefault(); S.w = Math.max(160, Math.min(1000, S.w * (e.deltaY < 0 ? 1.05 : .95))); sync(); pedir(); }, { passive: false });
    function blob(cb) { rtDesenhar(cv, S, base); cv.toBlob(cb, 'image/png'); }
    box.querySelector('.of-bd').onclick = function () { try { document.dispatchEvent(new CustomEvent('bt:oficina', { detail: { ferramenta: 'retrato' } })); } catch (e) {} blob(function (b) { var u = URL.createObjectURL(b), l = document.createElement('a'); l.href = u; l.download = 'retrato-viking.png'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 3000); }); };
    box.querySelector('.of-bs').onclick = function () {
      blob(function (b) {
        try { var f = new File([b], 'retrato-viking.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: document.title, url: location.href }).catch(function () {}); return; } } catch (e) {}
        if (navigator.share) { navigator.share({ title: document.title, url: location.href }).catch(function () {}); return; }
        try { navigator.clipboard.writeText(location.href); var t = box.querySelector('.of-bs'), v = t.textContent; t.textContent = TX.copiado; setTimeout(function () { t.textContent = v; }, 1800); } catch (e) {}
      });
    };
  }

  /* ---------- hub ---------- */
  function hub(box) {
    box.innerHTML = '<div class="bj-slot" data-desafio></div><div class="of-hub">' + TX.hub.map(function (x) { return '<a href="' + url(x[0]) + '"><span>' + x[1] + '</span><b>' + esc(x[2]) + '</b><small>' + esc(x[3]) + '</small></a>'; }).join('') + '</div><div class="of-pl"></div>';
    if (window.BTJog) window.BTJog.render(box.querySelector('[data-desafio]'));
    placar(box.querySelector('.of-pl'));
    function inst() { if (!window.__btInstalar || box.querySelector('.of-inst')) return; var b = el('<button type="button" class="of-btn of-inst">📲 ' + esc(TX.instalar) + '</button>'); box.appendChild(b); b.onclick = function () { var e = window.__btInstalar; window.__btInstalar = null; b.remove(); e.prompt(); }; }
    inst(); document.addEventListener('bt:instalar', inst);
  }

  var FERR = { hub: hub, runas: ferramentaRunas, nome: ferramentaNome, deus: ferramentaDeus, mapa: ferramentaMapa, linha: ferramentaLinha, retrato: ferramentaRetrato };
  function iniciar() { document.querySelectorAll('[data-of]').forEach(function (b) { var f = FERR[b.getAttribute('data-of')]; if (f) f(b); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
