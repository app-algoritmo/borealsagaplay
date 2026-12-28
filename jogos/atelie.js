/* Atelie de pintura (Clube): pintar livre, colorir por areas e pintar pelos numeros.
   Tudo roda no aparelho; nada e enviado. So a checagem de membro fala com o servidor. */
(function () {
  'use strict';
  var raiz = document.getElementById('atelie'); if (!raiz) return;
  var API = (raiz.getAttribute('data-api') || '').replace(/\/$/, ''), L = raiz.getAttribute('data-lang') || 'en', CLUBE = raiz.getAttribute('data-clube') || '/club/';
  var TXL = {
    pt: { carregando: 'Carregando...', gt: 'Recurso do Clube Boreal', gp: 'Pintar pelos n\u00fameros: aten\u00e7\u00e3o e concentra\u00e7\u00e3o.\nColorir por \u00e1reas: escolha de cores e planejamento.\nPintura livre: criatividade e express\u00e3o.\nCrie a sua conta para acessar o clube Boreal Saga Play!', gb: 'Conhecer o Clube',
      modos: ['Pintar livre', 'Colorir por \u00e1reas', 'Pintar pelos n\u00fameros'], dicas: ['Escolha a cor e o pincel e pinte com o dedo, a caneta ou o mouse.', 'Escolha uma cor e toque numa \u00e1rea para preench\u00ea-la.', 'Escolha um n\u00famero e toque nas \u00e1reas com o mesmo n\u00famero.'],
      desenho: 'Desenho', cores: 'Cores', pincel: ['Fino', 'M\u00e9dio', 'Grosso'], borracha: 'Borracha', desfazer: 'Desfazer', limpar: 'Limpar', certeza: 'Limpar tudo?', salvar: 'Salvar imagem',
      errou: 'Essa \u00e1rea \u00e9 o n\u00famero {n}.', pronto: 'Pronto! Que obra de arte!', progresso: '{a} de {b} \u00e1reas',
      des: { navio: 'Navio viking', sierpinski: 'Tri\u00e2ngulo de Sierpinski', koch: 'Floco de neve de Koch', arvorefractal: '\u00c1rvore fractal', girassol: 'Girassol de Fibonacci', corvo: 'Corvo de Odin', runa: 'Pedra de runa', capacete: 'Capacete viking', arvore: '\u00c1rvore Yggdrasil', casa: 'Casa comprida na aurora' },
      cor: ['Vermelho', 'Laranja', 'Amarelo', 'Verde', 'Azul', 'Azul-claro', 'Roxo', 'Rosa', 'Marrom', 'Cinza', 'Creme', 'Azul-noite'], area: '\u00c1rea' },
    en: { carregando: 'Loading...', gt: 'Boreal Club feature', gp: 'Paint by numbers: attention and concentration.\nColor by areas: choosing colors and planning.\nFree painting: creativity and expression.\nCreate your account to access the Boreal Saga Play Club!', gb: 'See the Club',
      modos: ['Free painting', 'Color by areas', 'Paint by numbers'], dicas: ['Pick a color and a brush, then paint with your finger, a pencil or a mouse.', 'Pick a color and tap an area to fill it.', 'Pick a number and tap the areas with the same number.'],
      desenho: 'Picture', cores: 'Colors', pincel: ['Thin', 'Medium', 'Thick'], borracha: 'Eraser', desfazer: 'Undo', limpar: 'Clear', certeza: 'Clear all?', salvar: 'Save image',
      errou: 'That area is number {n}.', pronto: 'Done! What a masterpiece!', progresso: '{a} of {b} areas',
      des: { navio: 'Viking ship', sierpinski: 'Sierpinski triangle', koch: 'Koch snowflake', arvorefractal: 'Fractal tree', girassol: 'Fibonacci sunflower', corvo: "Odin's raven", runa: 'Rune stone', capacete: 'Viking helmet', arvore: 'Yggdrasil tree', casa: 'Longhouse under the aurora' },
      cor: ['Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Light blue', 'Purple', 'Pink', 'Brown', 'Gray', 'Cream', 'Night blue'], area: 'Area' },
    no: { carregando: 'Laster...', gt: 'Funksjon i Boreal-klubben', gp: 'Male etter tall: oppmerksomhet og konsentrasjon.\nFargelegge omr\u00e5der: valg av farger og planlegging.\nFri maling: kreativitet og uttrykk.\nOpprett kontoen din for \u00e5 f\u00e5 tilgang til Boreal Saga Play-klubben!', gb: 'Se klubben',
      modos: ['Fri maling', 'Farg omr\u00e5der', 'Mal etter tall'], dicas: ['Velg farge og pensel, og mal med fingeren, en penn eller musen.', 'Velg en farge og trykk p\u00e5 et omr\u00e5de for \u00e5 fylle det.', 'Velg et tall og trykk p\u00e5 omr\u00e5dene med samme tall.'],
      desenho: 'Bilde', cores: 'Farger', pincel: ['Tynn', 'Middels', 'Tykk'], borracha: 'Viskel\u00e6r', desfazer: 'Angre', limpar: 'T\u00f8m', certeza: 'T\u00f8mme alt?', salvar: 'Lagre bilde',
      errou: 'Dette omr\u00e5det er tall {n}.', pronto: 'Ferdig! For et kunstverk!', progresso: '{a} av {b} omr\u00e5der',
      des: { navio: 'Vikingskip', sierpinski: 'Sierpinski-trekant', koch: 'Koch-sn\u00f8krystall', arvorefractal: 'Fraktaltre', girassol: 'Fibonacci-solsikke', corvo: 'Odins ravn', runa: 'Runestein', capacete: 'Vikinghjelm', arvore: 'Yggdrasil-treet', casa: 'Langhus under nordlyset' },
      cor: ['R\u00f8d', 'Oransje', 'Gul', 'Gr\u00f8nn', 'Bl\u00e5', 'Lyseblå', 'Lilla', 'Rosa', 'Brun', 'Gr\u00e5', 'Krem', 'Nattbl\u00e5'], area: 'Omr\u00e5de' },
    es: { carregando: 'Cargando...', gt: 'Funci\u00f3n del Club Boreal', gp: 'Pintar por n\u00fameros: atenci\u00f3n y concentraci\u00f3n.\nColorear por \u00e1reas: elecci\u00f3n de colores y planificaci\u00f3n.\nPintura libre: creatividad y expresi\u00f3n.\n\u00a1Crea tu cuenta para acceder al Club Boreal Saga Play!', gb: 'Conocer el Club',
      modos: ['Pintar libre', 'Colorear por \u00e1reas', 'Pintar por n\u00fameros'], dicas: ['Elija el color y el pincel y pinte con el dedo, un l\u00e1piz o el rat\u00f3n.', 'Elija un color y toque un \u00e1rea para rellenarla.', 'Elija un n\u00famero y toque las \u00e1reas con el mismo n\u00famero.'],
      desenho: 'Dibujo', cores: 'Colores', pincel: ['Fino', 'Medio', 'Grueso'], borracha: 'Goma', desfazer: 'Deshacer', limpar: 'Borrar', certeza: '\u00bfBorrar todo?', salvar: 'Guardar imagen',
      errou: 'Esa \u00e1rea es el n\u00famero {n}.', pronto: '\u00a1Listo! \u00a1Qu\u00e9 obra de arte!', progresso: '{a} de {b} \u00e1reas',
      des: { navio: 'Barco vikingo', sierpinski: 'Tri\u00e1ngulo de Sierpinski', koch: 'Copo de nieve de Koch', arvorefractal: '\u00c1rbol fractal', girassol: 'Girasol de Fibonacci', corvo: 'Cuervo de Od\u00edn', runa: 'Piedra de runas', capacete: 'Casco vikingo', arvore: '\u00c1rbol Yggdrasil', casa: 'Casa larga bajo la aurora' },
      cor: ['Rojo', 'Naranja', 'Amarillo', 'Verde', 'Azul', 'Celeste', 'Morado', 'Rosa', 'Marr\u00f3n', 'Gris', 'Crema', 'Azul noche'], area: '\u00c1rea' }
  };
  var T = TXL[L] || TXL.en;

  var TXF = {
    pt: { foto: 'Esta hist\u00f3ria', niveis: ['Calmo', 'F\u00e1cil', 'M\u00e9dio', 'Dif\u00edcil'], nivel: 'N\u00edvel', preparando: 'Preparando o desenho...', fotoerro: 'N\u00e3o consegui abrir a imagem desta hist\u00f3ria.', cn: 'Cor', resp: 'Respirar', rt: ['Inspire devagar','Segure','Solte o ar devagar'], volt: 'Voltar a pintar', pals: ['Vivas','Aurora','Fiorde','Entardecer'], hq: 'Como voc\u00ea se sente agora?', hs: 'Opcional. Fica s\u00f3 neste aparelho.', hd: 'E agora, como voc\u00ea se sente?', ho: 'Obrigado por contar.', ha: 'Apagar meu registro', gal: 'Minhas pinturas', gv: 'Suas pinturas salvas aparecem aqui e ficam na sua conta do Clube.', bx: 'Baixar', ex: 'Excluir', rp: 'Pausa para respirar', ver: 'Ver ilustra\u00e7\u00e3o', verp: 'Ver minha pintura', gh: 'Galeria de hist\u00f3rias', gtd: 'Todas', gbusca: 'Buscar hist\u00f3ria', gsurp: 'Surpreenda-me', gdia: 'Desenho do dia', gmais: 'Ver mais', gvazio: 'Nenhuma hist\u00f3ria encontrada.', reinos: ['Mitos e Deuses','Sagas e Reis','Era Viking','Contos e Folclore'], espl: 'Espelho', esp0: 'Sem', mand: 'Mandala' },
    en: { foto: 'This story', niveis: ['Calm', 'Easy', 'Medium', 'Hard'], nivel: 'Level', preparando: 'Preparing the picture...', fotoerro: 'I could not open this story\u2019s picture.', cn: 'Color', resp: 'Breathe', rt: ['Breathe in slowly','Hold','Breathe out slowly'], volt: 'Back to painting', pals: ['Bright','Aurora','Fjord','Dusk'], hq: 'How do you feel right now?', hs: 'Optional. Stays only on this device.', hd: 'And now, how do you feel?', ho: 'Thank you for sharing.', ha: 'Delete my log', gal: 'My paintings', gv: 'Your saved paintings appear here and stay in your Club account.', bx: 'Download', ex: 'Delete', rp: 'A pause to breathe', ver: 'View illustration', verp: 'View my painting', gh: 'Story gallery', gtd: 'All', gbusca: 'Search a story', gsurp: 'Surprise me', gdia: 'Drawing of the day', gmais: 'Show more', gvazio: 'No story found.', reinos: ['Myths and Gods','Sagas and Kings','Viking Age','Tales and Folklore'], espl: 'Mirror', esp0: 'Off', mand: 'Mandala' },
    no: { foto: 'Denne historien', niveis: ['Rolig', 'Lett', 'Middels', 'Vanskelig'], nivel: 'Niv\u00e5', preparando: 'Klargj\u00f8r bildet...', fotoerro: 'Jeg kunne ikke \u00e5pne bildet til denne historien.', cn: 'Farge', resp: 'Pust', rt: ['Pust sakte inn','Hold','Pust sakte ut'], volt: 'Tilbake til maling', pals: ['Livlige','Nordlys','Fjord','Skumring'], hq: 'Hvordan har du det n\u00e5?', hs: 'Valgfritt. Blir kun p\u00e5 denne enheten.', hd: 'Og n\u00e5, hvordan har du det?', ho: 'Takk for at du delte.', ha: 'Slett loggen min', gal: 'Mine malerier', gv: 'Lagrede malerier vises her og ligger i klubbkontoen din.', bx: 'Last ned', ex: 'Slett', rp: 'En pause for \u00e5 puste', ver: 'Se illustrasjonen', verp: 'Se maleriet mitt', gh: 'Historiegalleri', gtd: 'Alle', gbusca: 'S\u00f8k etter en historie', gsurp: 'Overrask meg', gdia: 'Dagens tegning', gmais: 'Vis flere', gvazio: 'Fant ingen historie.', reinos: ['Myter og guder','Sagaer og konger','Vikingtiden','Eventyr og folketro'], espl: 'Speil', esp0: 'Av', mand: 'Mandala' },
    es: { foto: 'Esta historia', niveis: ['Calmo', 'F\u00e1cil', 'Medio', 'Dif\u00edcil'], nivel: 'Nivel', preparando: 'Preparando el dibujo...', fotoerro: 'No pude abrir la imagen de esta historia.', cn: 'Color', resp: 'Respirar', rt: ['Inspira despacio','Sost\u00e9n','Suelta el aire despacio'], volt: 'Volver a pintar', pals: ['Vivas','Aurora','Fiordo','Atardecer'], hq: '\u00bfC\u00f3mo te sientes ahora?', hs: 'Opcional. Se queda solo en este dispositivo.', hd: 'Y ahora, \u00bfc\u00f3mo te sientes?', ho: 'Gracias por contarlo.', ha: 'Borrar mi registro', gal: 'Mis pinturas', gv: 'Tus pinturas guardadas aparecen aqu\u00ed y quedan en tu cuenta del Club.', bx: 'Descargar', ex: 'Eliminar', rp: 'Una pausa para respirar', ver: 'Ver ilustraci\u00f3n', verp: 'Ver mi pintura', gh: 'Galer\u00eda de historias', gtd: 'Todas', gbusca: 'Buscar una historia', gsurp: 'Sorpr\u00e9ndeme', gdia: 'Dibujo del d\u00eda', gmais: 'Ver m\u00e1s', gvazio: 'No se encontr\u00f3 ninguna historia.', reinos: ['Mitos y dioses','Sagas y reyes','Era vikinga','Cuentos y folclore'], espl: 'Espejo', esp0: 'No', mand: 'Mandala' }
  };
  (function () { var x = TXF[L] || TXF.en, k; for (k in x) T[k] = x[k]; T.des.mandala = T.mand; })();
  var COR = ['#E53935', '#FB8C00', '#FDD835', '#43A047', '#1E88E5', '#4FC3F7', '#8E24AA', '#EC407A', '#8D5A3C', '#90A4AE', '#FFF3D6', '#2D2A6E'];
  var PALS = [COR.slice(), ['#7FD6B5', '#4FB3A5', '#8FE3F0', '#6FA8DC', '#9C8CE6', '#C7A8F0', '#F2A6D2', '#B8F0C8', '#D9F2A8', '#F7F3C2', '#FFFFFF', '#3B4A7A'], ['#A9D6E5', '#6BAED6', '#3E7CB1', '#2F5D8A', '#9DC3A6', '#5E8C7B', '#D8E2DC', '#EDE6D6', '#C9B79C', '#8A9BA8', '#F4F1EA', '#2E3A4A'], ['#F7B7A3', '#F4978E', '#F28482', '#F6BD60', '#F7D08A', '#EAC4D5', '#C8A2C8', '#9A8C98', '#FFE5D9', '#E8B4B8', '#FFF8EC', '#4A4E69']];
  var PAL = 0;
  function usaPal(i) { var k; PAL = i; for (k = 0; k < 12; k++) COR[k] = PALS[i][k]; }

  /* Desenhos: cada area = [numero da cor, forma SVG, (x, y do numero, opcional)]; "dec" = enfeites fixos */
  var DES = [
    { id: 'navio', a: [
      [6, '<rect x="0" y="0" width="800" height="390"/>', 130, 110],
      [3, '<circle cx="660" cy="115" r="58"/>'],
      [5, '<path d="M0 390H800V600H0Z"/>', 130, 440],
      [1, '<path d="M410 158L487 178V366L410 350Z"/>'],
      [11, '<path d="M487 178L563 190V360L487 366Z"/>'],
      [1, '<path d="M563 190L640 176V330Q600 352 563 360Z"/>'],
      [9, '<rect x="396" y="150" width="14" height="250"/>', 403, 380],
      [8, '<path d="M410 152L478 132L410 116Z"/>', 428, 134],
      [9, '<path d="M110 395H690Q652 485 565 506H238Q150 485 110 395Z"/>', 400, 470],
      [2, '<path d="M690 398Q756 384 750 296Q728 336 698 340Z"/>', 722, 360],
      [3, '<circle cx="225" cy="440" r="27"/>'], [1, '<circle cx="335" cy="448" r="27"/>'], [3, '<circle cx="445" cy="452" r="27"/>'], [1, '<circle cx="555" cy="446" r="27"/>'],
      [12, '<path d="M0 520Q50 492 100 520T200 520T300 520T400 520T500 520T600 520T700 520T800 520V600H0Z"/>', 90, 565]
    ], d: [] },
    { id: 'corvo', a: [
      [12, '<rect x="0" y="0" width="800" height="600"/>', 70, 60],
      [11, '<circle cx="610" cy="140" r="78"/>'],
      [11, '<path d="M0 480Q200 440 400 470T800 460V600H0Z"/>', 400, 550],
      [9, '<path d="M30 388Q300 340 770 352L770 386Q300 382 30 420Z"/>', 120, 392],
      [8, '<path d="M318 290L196 350L222 300L178 276L318 258Z"/>', 240, 306],
      [7, '<path d="M296 300Q282 220 376 198Q470 186 506 254Q528 308 470 338Q380 358 296 300Z"/>', 400, 300],
      [7, '<circle cx="498" cy="214" r="48"/>', 490, 236],
      [5, '<path d="M338 252Q402 214 456 270Q424 326 350 306Z"/>', 395, 276],
      [3, '<path d="M535 204L620 226L537 244Z"/>', 560, 226],
      [11, '<circle cx="508" cy="202" r="11"/>', 508, 202]
    ], d: ['<circle cx="90" cy="110" r="7" fill="#FFE082"/>', '<circle cx="230" cy="70" r="6" fill="#FFE082"/>', '<circle cx="380" cy="120" r="5" fill="#FFE082"/>', '<circle cx="740" cy="60" r="6" fill="#FFE082"/>', '<circle cx="150" cy="200" r="5" fill="#FFE082"/>'] },
    { id: 'runa', a: [
      [6, '<rect x="0" y="0" width="800" height="440"/>', 60, 40],
      [4, '<path d="M0 440Q250 400 520 432T800 420V600H0Z"/>', 120, 560],
      [3, '<circle cx="150" cy="112" r="52"/>'],
      [11, '<path d="M520 96Q540 62 575 84Q608 62 632 94Q668 100 656 130H516Q490 118 520 96Z"/>', 580, 112],
      [10, '<path d="M270 140Q400 96 530 140L562 470Q400 504 240 470Z"/>', 300, 420],
      [3, '<path d="M366 196H398V238L464 196L484 220L398 276V324L464 282L484 306L398 360V424H366Z"/>', 384, 400],
      [8, '<circle cx="140" cy="510" r="22"/>'], [1, '<circle cx="660" cy="520" r="22"/>'], [2, '<circle cx="720" cy="470" r="22"/>']
    ], d: [] },
    { id: 'capacete', a: [
      [11, '<rect x="0" y="0" width="800" height="600"/>', 50, 50],
      [1, '<circle cx="400" cy="310" r="250"/>', 200, 130],
      [3, '<circle cx="400" cy="310" r="205" style="fill-opacity:1"/>'],
      [10, '<path d="M250 340Q246 150 400 126Q554 150 550 340Z"/>', 330, 250],
      [4, '<path d="M392 128H408V340H392Z"/>', 400, 230],
      [2, '<path d="M240 330H560V368H240Z"/>', 300, 350],
      [2, '<path d="M386 368H414V476H386Z"/>', 400, 430],
      [7, '<path d="M240 368H330V412Q286 436 240 412Z"/>', 285, 396],
      [7, '<path d="M470 368H560V412Q514 436 470 412Z"/>', 515, 396]
    ], d: ['<circle cx="300" cy="349" r="8" fill="#FFF3D6"/>', '<circle cx="500" cy="349" r="8" fill="#FFF3D6"/>', '<circle cx="400" cy="349" r="8" fill="#FFF3D6"/>'] },
    { id: 'arvore', a: [
      [12, '<rect x="0" y="0" width="800" height="600"/>', 60, 60],
      [3, '<circle cx="110" cy="100" r="46"/>'],
      [4, '<path d="M0 490Q200 452 400 486T800 474V600H0Z"/>', 130, 560],
      [9, '<path d="M350 494Q372 380 346 290L454 290Q428 380 450 494Z"/>', 400, 430],
      [9, '<path d="M356 492Q290 520 212 504Q290 482 338 440Z"/>', 280, 498],
      [9, '<path d="M444 492Q510 520 588 504Q510 482 462 440Z"/>', 520, 498],
      [4, '<circle cx="400" cy="190" r="150"/>', 400, 90],
      [3, '<circle cx="272" cy="248" r="92"/>', 250, 250],
      [2, '<circle cx="528" cy="248" r="92"/>', 550, 250],
      [8, '<circle cx="400" cy="262" r="84"/>', 400, 280],
      [1, '<circle cx="360" cy="150" r="19"/>'], [1, '<circle cx="450" cy="190" r="19"/>'], [1, '<circle cx="190" cy="270" r="19"/>'], [1, '<circle cx="620" cy="276" r="19"/>'],
      [2, '<path d="M660 478Q742 440 716 360Q664 384 648 430Z"/>', 692, 424],
      [2, '<ellipse cx="624" cy="448" rx="38" ry="44"/>', 620, 458],
      [2, '<circle cx="602" cy="396" r="28"/>', 602, 396]
    ], d: ['<circle cx="640" cy="80" r="5" fill="#FFE082"/>', '<circle cx="520" cy="50" r="5" fill="#FFE082"/>', '<circle cx="250" cy="40" r="5" fill="#FFE082"/>', '<circle cx="740" cy="170" r="5" fill="#FFE082"/>', '<circle cx="60" cy="220" r="5" fill="#FFE082"/>', '<circle cx="596" cy="388" r="4" fill="#2D2A6E"/>'] },
    { id: 'casa', a: [
      [12, '<rect x="0" y="0" width="800" height="600"/>', 40, 40],
      [4, '<path d="M0 150Q200 56 400 136T800 98V176Q600 224 400 192T0 226Z"/>', 130, 160],
      [7, '<path d="M0 238Q200 156 400 226T800 196V246Q600 296 400 274T0 306Z"/>', 130, 268],
      [10, '<path d="M0 430L150 296L262 382L400 262L560 402L680 314L800 414V470H0Z"/>', 400, 400],
      [11, '<path d="M0 450Q250 416 520 448T800 436V600H0Z"/>', 100, 560],
      [9, '<path d="M236 500V412H564V500Z"/>', 400, 470],
      [4, '<path d="M196 418L400 306L604 418Z"/>', 400, 380],
      [1, '<path d="M372 500V448Q400 424 428 448V500Z"/>', 400, 480],
      [3, '<rect x="268" y="436" width="46" height="36"/>'], [3, '<rect x="486" y="436" width="46" height="36"/>']
    ], d: ['<circle cx="110" cy="70" r="6" fill="#FFE082"/>', '<circle cx="700" cy="50" r="6" fill="#FFE082"/>', '<circle cx="560" cy="86" r="5" fill="#FFE082"/>', '<circle cx="300" cy="50" r="5" fill="#FFE082"/>'] }
  ];
  window.AT_DES = DES;

  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function $(s, r) { return (r || raiz).querySelector(s); }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }

  /* ---------- porta do Clube ---------- */
  function membro() {
    var c = null, ch = null;
    try { c = JSON.parse(ls('bt_alb_conta') || 'null'); ch = JSON.parse(ls('bt_clube') || 'null'); } catch (e) {}
    if (!c || !c.s || !API) return Promise.resolve(false);
    if (ch && ch.m && Date.now() - ch.t < 6e5) return Promise.resolve(true);
    var f = new URLSearchParams(); f.set('acao', 'clube_estado'); f.set('sessao', c.s);
    return fetch(API + '/album.php', { method: 'POST', body: f }).then(function (r) { return r.json(); }).then(function (r) {
      try { if (r && r.membro) localStorage.setItem('bt_clube', JSON.stringify({ m: 1, t: Date.now() })); else localStorage.removeItem('bt_clube'); } catch (e) {}
      return !!(r && r.membro);
    }).catch(function () { return !!(ch && ch.m); }); /* servidor fora do ar: vale a ultima confirmacao */
  }
  function trancado() {
    raiz.innerHTML = '';
    var b = el('div', 'at-gate'); b.appendChild(el('h2', '', '')); b.firstChild.textContent = T.gt;
    var a = el('a', 'at-btn at-ouro'); a.href = CLUBE; a.textContent = T.gb;
    T.gp.split('\n').forEach(function (l) { var p = el('p'); p.textContent = l; b.appendChild(p); }); b.appendChild(a); raiz.appendChild(b);
  }

  /* ---------- o atelie ---------- */
  var modo = 0, did = 0, nivel = 1, cor = 0, pincel = 1, borracha = false, S = {}, ctx = null, cv = null, svg = null, stage = null, msgEl = null, progEl = null, ultimaCaneta = 0, confLimpar = 0, preparando = 0;
  var TAM = [6, 16, 34], CW = 1600, CH = 1200, FOTO = null, SEG = null, FA = null, FAD = null, FP = [];

  function foto() { return did === -1; }
  function cores() { return (foto() && modo === 2) ? FP : COR; }
  function chave() { return modo + ':' + did + (foto() ? ':' + nivel : ''); }
  function estado() { var k = chave(); if (!S[k]) S[k] = modo === 0 ? { tr: [] } : { f: {}, p: [] }; return S[k]; }
  function msg(t) { msgEl.textContent = t || ''; }

  /* ---- a ilustracao da historia vira desenho (feito no aparelho) ---- */
  function lerParametros() {
    try {
      var q = new URLSearchParams(location.search), u = q.get('img'); if (!u) return;
      var a = new URL(u, location.href);
      if (a.origin !== location.origin || !/\.(webp|png|jpe?g)$/i.test(a.pathname)) return;
      FOTO = { url: a.href, nome: (q.get('n') || '').slice(0, 120), seg: {} }; did = -1;
    } catch (e) {}
  }
  var NIV = [{ reg: 10, pk: 6, min: 2500, fk: 80, esp: 1 }, { reg: 22, pk: 8, min: 1500, fk: 60, esp: 1 }, { reg: 48, pk: 10, min: 700, fk: 40, esp: 1 }, { reg: 110, pk: 12, min: 300, fk: 30, esp: 0 }];

  function alegra(c) {
    var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, sa = 0, dl = mx - mn;
    if (dl > 0.0001) { sa = l > 0.5 ? dl / (2 - mx - mn) : dl / (mx + mn); if (mx === r) h = ((g - b) / dl + (g < b ? 6 : 0)); else if (mx === g) h = (b - r) / dl + 2; else h = (r - g) / dl + 4; h /= 6; }
    sa = Math.min(1, sa * 1.5 + 0.12); l = 0.2 + 0.68 * l;
    function f(p, q, t) { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; }
    var q = l < 0.5 ? l * (1 + sa) : l + sa - l * sa, p = 2 * l - q;
    return [f(p, q, h + 1 / 3) * 255, f(p, q, h) * 255, f(p, q, h - 1 / 3) * 255];
  }
  function segmenta(img, nv) {
    var P = NIV[nv], W = 640, H = Math.max(160, Math.round(W * img.naturalHeight / img.naturalWidth)), n = W * H, i, j, x, y, k, it;
    var c = document.createElement('canvas'); c.width = W; c.height = H; var g = c.getContext('2d'); g.drawImage(img, 0, 0, W, H);
    var d = g.getImageData(0, 0, W, H).data;
    /* 1. suaviza a imagem (so para achar os contornos) */
    function cx(a) {
      var t = new Uint8Array(n), o = new Uint8Array(n), p, xx, yy;
      for (yy = 0; yy < H; yy++) for (xx = 0; xx < W; xx++) { p = yy * W + xx; t[p] = ((a[xx > 0 ? p - 1 : p] + a[p] + a[xx < W - 1 ? p + 1 : p]) / 3) | 0; }
      for (yy = 0; yy < H; yy++) for (xx = 0; xx < W; xx++) { p = yy * W + xx; o[p] = ((t[yy > 0 ? p - W : p] + t[p] + t[yy < H - 1 ? p + W : p]) / 3) | 0; }
      return o;
    }
    var sr = new Uint8Array(n), sg = new Uint8Array(n), sb = new Uint8Array(n);
    for (i = 0; i < n; i++) { sr[i] = d[i * 4]; sg[i] = d[i * 4 + 1]; sb[i] = d[i * 4 + 2]; }
    sr = cx(cx(sr)); sg = cx(cx(sg)); sb = cx(cx(sb));
    /* 2. sobre-segmentacao que segue as bordas (grafo de vizinhos) */
    var NE = 2 * n, eu = new Int32Array(NE), ev = new Int32Array(NE), ew = new Uint16Array(NE), ne = 0, p;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      p = y * W + x;
      if (x < W - 1) { eu[ne] = p; ev[ne] = p + 1; ew[ne++] = Math.round(Math.sqrt(Math.pow(sr[p] - sr[p + 1], 2) + Math.pow(sg[p] - sg[p + 1], 2) + Math.pow(sb[p] - sb[p + 1], 2))); }
      if (y < H - 1) { eu[ne] = p; ev[ne] = p + W; ew[ne++] = Math.round(Math.sqrt(Math.pow(sr[p] - sr[p + W], 2) + Math.pow(sg[p] - sg[p + W], 2) + Math.pow(sb[p] - sb[p + W], 2))); }
    }
    var cw = new Int32Array(450), ord = new Int32Array(ne);
    for (i = 0; i < ne; i++) cw[ew[i] + 1]++;
    for (i = 1; i < 450; i++) cw[i] += cw[i - 1];
    for (i = 0; i < ne; i++) ord[cw[ew[i]]++] = i;
    var par = new Int32Array(n), sz = new Int32Array(n).fill(1), th = new Float32Array(n).fill(P.fk);
    for (i = 0; i < n; i++) par[i] = i;
    function ach(v) { while (par[v] !== v) { par[v] = par[par[v]]; v = par[v]; } return v; }
    for (i = 0; i < ne; i++) {
      var e = ord[i], a = ach(eu[e]), b = ach(ev[e]);
      if (a !== b && ew[e] <= th[a] && ew[e] <= th[b]) { par[b] = a; sz[a] += sz[b]; th[a] = ew[e] + P.fk / sz[a]; }
    }
    for (i = 0; i < ne; i++) { var e2 = ord[i], a2 = ach(eu[e2]), b2 = ach(ev[e2]); if (a2 !== b2 && (sz[a2] < 30 || sz[b2] < 30)) { par[b2] = a2; sz[a2] += sz[b2]; } }
    var reg = new Int32Array(n), mapa = new Int32Array(n).fill(-1), nr0 = 0;
    for (i = 0; i < n; i++) { var rt = ach(i); if (mapa[rt] < 0) mapa[rt] = nr0++; reg[i] = mapa[rt]; }
    /* 3. junta as areas mais parecidas ate chegar ao numero do nivel */
    var cnt = new Float64Array(nr0), sR = new Float64Array(nr0), sG = new Float64Array(nr0), sB = new Float64Array(nr0), adj = new Array(nr0);
    for (i = 0; i < nr0; i++) adj[i] = {};
    for (i = 0; i < n; i++) { var rr = reg[i]; cnt[rr]++; sR[rr] += d[i * 4]; sG[rr] += d[i * 4 + 1]; sB[rr] += d[i * 4 + 2]; }
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      p = y * W + x; var q1 = reg[p], q2;
      if (x < W - 1) { q2 = reg[p + 1]; if (q1 !== q2) { adj[q1][q2] = 1; adj[q2][q1] = 1; } }
      if (y < H - 1) { q2 = reg[p + W]; if (q1 !== q2) { adj[q1][q2] = 1; adj[q2][q1] = 1; } }
    }
    function custo(a, b) {
      var dr = sR[a] / cnt[a] - sR[b] / cnt[b], dg = sG[a] / cnt[a] - sG[b] / cnt[b], db = sB[a] / cnt[a] - sB[b] / cnt[b];
      return cnt[a] * cnt[b] / (cnt[a] + cnt[b]) * (2 * dr * dr + 4 * dg * dg + 3 * db * db);
    }
    var hp = [];
    function hpush(v) { var m = hp.length, pp; hp.push(v); while (m > 0) { pp = (m - 1) >> 1; if (hp[pp][0] <= hp[m][0]) break; var t = hp[pp]; hp[pp] = hp[m]; hp[m] = t; m = pp; } }
    function hpop() {
      var top = hp[0], last = hp.pop(); if (hp.length) { hp[0] = last; var m = 0, L = hp.length, l, r2, s2, t2; for (;;) { l = 2 * m + 1; r2 = l + 1; s2 = m; if (l < L && hp[l][0] < hp[s2][0]) s2 = l; if (r2 < L && hp[r2][0] < hp[s2][0]) s2 = r2; if (s2 === m) break; t2 = hp[s2]; hp[s2] = hp[m]; hp[m] = t2; m = s2; } }
      return top;
    }
    var vivo = new Uint8Array(nr0).fill(1), ver = new Int32Array(nr0), alvo0 = new Int32Array(nr0), vivos = nr0, ca;
    for (i = 0; i < nr0; i++) { alvo0[i] = i; for (ca in adj[i]) { ca = +ca; if (ca > i) hpush([custo(i, ca), i, ca, 0, 0]); } }
    while (vivos > P.reg && hp.length) {
      var h = hpop(), ha = h[1], hb = h[2];
      if (!vivo[ha] || !vivo[hb] || ver[ha] !== h[3] || ver[hb] !== h[4]) continue;
      cnt[ha] += cnt[hb]; sR[ha] += sR[hb]; sG[ha] += sG[hb]; sB[ha] += sB[hb]; vivo[hb] = 0; alvo0[hb] = ha; ver[ha]++; vivos--;
      delete adj[ha][hb];
      for (ca in adj[hb]) { ca = +ca; if (ca === ha) continue; delete adj[ca][hb]; adj[ca][ha] = 1; adj[ha][ca] = 1; }
      adj[hb] = null;
      for (ca in adj[ha]) { ca = +ca; hpush([custo(ha, ca), ha, ca, ver[ha], ver[ca]]); }
    }
    function raiz2(v) { while (alvo0[v] !== v) v = alvo0[v]; return v; }
    var novo = new Int32Array(nr0).fill(-1), area = [], cl = [], m0 = 0;
    for (i = 0; i < nr0; i++) { if (vivo[i]) { novo[i] = m0++; area.push(cnt[i]); cl.push(0); } }
    for (i = 0; i < nr0; i++) if (!vivo[i]) novo[i] = novo[raiz2(i)];
    for (i = 0; i < n; i++) reg[i] = novo[reg[i]];
    /* junta as regioes pequenas a vizinha com mais fronteira */
    for (var passo = 0; passo < 10; passo++) {
      var Rn = area.length, peq = [], sm = new Uint8Array(Rn), viz = {};
      for (i = 0; i < Rn; i++) if (area[i] < P.min) { peq.push(i); sm[i] = 1; viz[i] = {}; }
      if (!peq.length) break;
      for (i = 0; i < n; i++) {
        var a1 = reg[i], b1;
        if (i % W < W - 1) { b1 = reg[i + 1]; if (a1 !== b1) { if (sm[a1]) viz[a1][b1] = (viz[a1][b1] || 0) + 1; if (sm[b1]) viz[b1][a1] = (viz[b1][a1] || 0) + 1; } }
        if (i < n - W) { b1 = reg[i + W]; if (a1 !== b1) { if (sm[a1]) viz[a1][b1] = (viz[a1][b1] || 0) + 1; if (sm[b1]) viz[b1][a1] = (viz[b1][a1] || 0) + 1; } }
      }
      var pai = new Int32Array(Rn); for (i = 0; i < Rn; i++) pai[i] = i;
      var achar = function (v) { while (pai[v] !== v) { pai[v] = pai[pai[v]]; v = pai[v]; } return v; };
      peq.sort(function (p1, p2) { return area[p1] - area[p2]; });
      var mudou = 0;
      for (i = 0; i < peq.length; i++) {
        var rg = peq[i]; if (achar(rg) !== rg || area[rg] >= P.min) continue;
        var alvo = -1, ma = 0, nb;
        for (nb in viz[rg]) { var rr = achar(+nb); if (rr === rg) continue; var vv = viz[rg][nb]; if (vv > ma) { ma = vv; alvo = rr; } }
        if (alvo >= 0) { pai[rg] = alvo; area[alvo] += area[rg]; mudou++; }
      }
      if (!mudou) break;
      var novo = new Int32Array(Rn).fill(-1), na = [], nc = [], m = 0;
      for (i = 0; i < Rn; i++) { var rt = achar(i); if (novo[rt] < 0) { novo[rt] = m++; na.push(area[rt]); nc.push(cl[rt]); } }
      for (i = 0; i < n; i++) reg[i] = novo[achar(reg[i])];
      area = na; cl = nc;
    }
    var NR = area.length;
    /* 4. paleta: cores reais das areas, agrupadas em poucas cores numeradas */
    var mr = [], mg = [], mb = [], ar2 = new Float64Array(NR); for (i = 0; i < NR; i++) { mr.push(0); mg.push(0); mb.push(0); }
    for (i = 0; i < n; i++) { var r4 = reg[i]; mr[r4] += d[i * 4]; mg[r4] += d[i * 4 + 1]; mb[r4] += d[i * 4 + 2]; ar2[r4]++; }
    for (i = 0; i < NR; i++) { mr[i] /= ar2[i]; mg[i] /= ar2[i]; mb[i] /= ar2[i]; }
    k = Math.min(P.pk, NR);
    function dc(i2, C) { return 2 * (mr[i2] - C[0]) * (mr[i2] - C[0]) + 4 * (mg[i2] - C[1]) * (mg[i2] - C[1]) + 3 * (mb[i2] - C[2]) * (mb[i2] - C[2]); }
    var cen = [], seed = 7; function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
    var big = 0; for (i = 1; i < NR; i++) if (ar2[i] > ar2[big]) big = i;
    cen.push([mr[big], mg[big], mb[big]]);
    var dmin = new Float64Array(NR).fill(Infinity);
    while (cen.length < k) {
      var lc = cen[cen.length - 1], tot = 0;
      for (i = 0; i < NR; i++) { var dd = dc(i, lc); if (dd < dmin[i]) dmin[i] = dd; tot += dmin[i] * Math.sqrt(ar2[i]); }
      var rs = rnd() * tot, acc = 0, pick = NR - 1; for (i = 0; i < NR; i++) { acc += dmin[i] * Math.sqrt(ar2[i]); if (acc >= rs) { pick = i; break; } }
      cen.push([mr[pick], mg[pick], mb[pick]]);
    }
    for (it = 0; it < 12; it++) {
      var S = []; for (j = 0; j < k; j++) S.push([0, 0, 0, 0]);
      for (i = 0; i < NR; i++) { var bj = 0, bdv = Infinity; for (j = 0; j < k; j++) { var dv = dc(i, cen[j]); if (dv < bdv) { bdv = dv; bj = j; } } cl[i] = bj; var w2 = ar2[i]; S[bj][0] += mr[i] * w2; S[bj][1] += mg[i] * w2; S[bj][2] += mb[i] * w2; S[bj][3] += w2; }
      for (j = 0; j < k; j++) if (S[j][3]) cen[j] = [S[j][0] / S[j][3], S[j][1] / S[j][3], S[j][2] / S[j][3]];
    }
    /* numera as cores usadas (da mais escura para a mais clara) */
    var usada = {}, ord = []; for (i = 0; i < NR; i++) usada[cl[i]] = 1;
    for (j = 0; j < k; j++) if (usada[j]) ord.push(j);
    ord.sort(function (p1, p2) { var A = cen[p1], B = cen[p2]; return (A[0] * 3 + A[1] * 6 + A[2]) - (B[0] * 3 + B[1] * 6 + B[2]); });
    var num = {}, pal = []; ord.forEach(function (cj, ix) { num[cj] = ix + 1; var A = alegra(cen[cj]); pal.push('#' + [0, 1, 2].map(function (z) { var h = Math.max(0, Math.min(255, Math.round(A[z]))).toString(16); return h.length < 2 ? '0' + h : h; }).join('')); });
    var rn = new Uint8Array(NR); for (i = 0; i < NR; i++) rn[i] = num[cl[i]];
    /* distancia ate a borda (para colocar os numeros) */
    var dt = new Uint16Array(n).fill(9999);
    for (i = 0; i < n; i++) { var xi = i % W; if (xi === 0 || xi === W - 1 || i < W || i >= n - W || (xi < W - 1 && reg[i] !== reg[i + 1]) || (xi > 0 && reg[i] !== reg[i - 1]) || (i >= W && reg[i] !== reg[i - W]) || (i < n - W && reg[i] !== reg[i + W])) dt[i] = 0; }
    for (i = 0; i < n; i++) { var xx2 = i % W, v = dt[i]; if (xx2 > 0 && dt[i - 1] + 3 < v) v = dt[i - 1] + 3; if (i >= W) { if (dt[i - W] + 3 < v) v = dt[i - W] + 3; if (xx2 > 0 && dt[i - W - 1] + 4 < v) v = dt[i - W - 1] + 4; if (xx2 < W - 1 && dt[i - W + 1] + 4 < v) v = dt[i - W + 1] + 4; } dt[i] = v; }
    for (i = n - 1; i >= 0; i--) { var xx3 = i % W, v2 = dt[i]; if (xx3 < W - 1 && dt[i + 1] + 3 < v2) v2 = dt[i + 1] + 3; if (i < n - W) { if (dt[i + W] + 3 < v2) v2 = dt[i + W] + 3; if (xx3 < W - 1 && dt[i + W + 1] + 4 < v2) v2 = dt[i + W + 1] + 4; if (xx3 > 0 && dt[i + W - 1] + 4 < v2) v2 = dt[i + W - 1] + 4; } dt[i] = v2; }
    var bd = new Uint16Array(NR), bx = new Int16Array(NR), by = new Int16Array(NR);
    for (i = 0; i < n; i++) { var rg2 = reg[i]; if (dt[i] > bd[rg2]) { bd[rg2] = dt[i]; bx[rg2] = i % W; by[rg2] = (i / W) | 0; } }
    var pix = new Array(NR), fill = new Int32Array(NR); for (i = 0; i < NR; i++) { pix[i] = new Int32Array(area[i]); }
    for (i = 0; i < n; i++) { var r3 = reg[i]; pix[r3][fill[r3]++] = i; }
    var borda = new Uint8Array(n);
    for (i = 0; i < n; i++) { var xb = i % W; if (xb < W - 1 && reg[i] !== reg[i + 1]) { borda[i] = 1; if (P.esp) borda[i + 1] = 1; } if (i < n - W && reg[i] !== reg[i + W]) { borda[i] = 1; if (P.esp) borda[i + W] = 1; } }
    var rot = []; for (i = 0; i < NR; i++) { var fs = Math.min(24, bd[i] / 3 * 1.6); rot.push(fs >= 8 ? { x: bx[i], y: by[i], fs: fs } : null); }
    return { W: W, H: H, reg: reg, NR: NR, num: rn, pal: pal, pix: pix, borda: borda, rot: rot, area: area };
  }

  function rgb(hex) { return [parseInt(hex.substr(1, 2), 16), parseInt(hex.substr(3, 2), 16), parseInt(hex.substr(5, 2), 16)]; }
  function fPinta(r, hex) {
    var c = hex ? rgb(hex) : [255, 255, 255], p = SEG.pix[r], d = FAD.data, i;
    for (i = 0; i < p.length; i++) { var o = p[i] * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; }
  }
  function fMostra() { FA.putImageData(FAD, 0, 0); }

  function prepararFoto(cb) {
    if (FOTO.seg[nivel]) { cb(FOTO.seg[nivel]); return; }
    var mk = ++preparando; msg(T.preparando);
    function ir() { setTimeout(function () { var r; try { r = segmenta(FOTO.img, nivel); } catch (e) { r = null; } FOTO.seg[nivel] = r; if (mk === preparando) cb(r); }, 30); }
    if (FOTO.img) { ir(); return; }
    var im = new Image(); im.onload = function () { FOTO.img = im; ir(); }; im.onerror = function () { msg(T.fotoerro); }; im.src = FOTO.url;
  }

  function marcacao(d, com) {
    var h = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" class="at-svg" role="img" aria-label="' + T.des[d.id] + '">';
    d.a.forEach(function (a, i) { h += '<g class="ar" data-i="' + i + '" data-n="' + a[0] + '"' + (com ? ' tabindex="0" role="button" aria-label="' + T.area + ' ' + (i + 1) + '"' : '') + '>' + a[1] + '</g>'; });
    d.d.forEach(function (x) { h += '<g class="dec">' + x + '</g>'; });
    return h + '</svg>';
  }

  function montar() {
    raiz.innerHTML = ''; var pp = parseInt(ls('bt_at_pal'), 10); if (pp >= 0 && pp < PALS.length) usaPal(pp);
    var hum = el('div', 'at-hum'); raiz.appendChild(hum); humorRender();
    var topo = el('div', 'at-modos'); topo.setAttribute('role', 'tablist');
    T.modos.forEach(function (n, i) { var b = el('button', 'at-modo'); b.type = 'button'; b.textContent = n; b.setAttribute('role', 'tab'); b.onclick = function () { modo = i; abrir(); }; topo.appendChild(b); });
    raiz.appendChild(topo);
    var nv = el('div', 'at-niv'); nv.setAttribute('role', 'group'); nv.setAttribute('aria-label', T.nivel);
    T.niveis.forEach(function (n, i) { var b = el('button', 'at-btn'); b.type = 'button'; b.textContent = n; b.onclick = function () { nivel = i; abrir(); }; nv.appendChild(b); });
    raiz.appendChild(nv);
    msgEl = el('p', 'at-dica'); msgEl.setAttribute('aria-live', 'polite'); raiz.appendChild(msgEl);
    stage = el('div', 'at-stage'); raiz.appendChild(stage);
    progEl = el('p', 'at-prog'); raiz.appendChild(progEl);
    var pal = el('div', 'at-pal'); pal.setAttribute('role', 'group'); pal.setAttribute('aria-label', T.cores); raiz.appendChild(pal);
    var pls = el('div', 'at-pals'); pls.setAttribute('role', 'group'); pls.setAttribute('aria-label', T.cores); raiz.appendChild(pls);
    T.pals.forEach(function (n, i) { var b = el('button', 'at-btn'); b.type = 'button'; b.textContent = n; b.onclick = function () { usaPal(i); ls2('bt_at_pal', i); abrir(); }; pls.appendChild(b); });
    var es = el('div', 'at-esp'); es.setAttribute('role', 'group'); es.setAttribute('aria-label', T.espl); raiz.appendChild(es);
    var el0 = el('span', 'at-esp-l'); el0.textContent = T.espl; es.appendChild(el0);
    [0, 4, 6, 8].forEach(function (v) { var b = el('button', 'at-btn'); b.type = 'button'; b.setAttribute('data-v', v); b.textContent = v ? String(v) : T.esp0; b.onclick = function () { esp = v; ls2('bt_at_esp', v); atualizaBarra(); }; es.appendChild(b); });
    var pin = el('div', 'at-pin'); raiz.appendChild(pin);
    T.pincel.forEach(function (n, i) { var b = el('button', 'at-btn at-p' + i); b.type = 'button'; b.setAttribute('aria-label', n); b.innerHTML = '<i></i>'; b.onclick = function () { pincel = i; borracha = false; atualizaBarra(); }; pin.appendChild(b); });
    var bo = el('button', 'at-btn at-bor'); bo.type = 'button'; bo.textContent = T.borracha; bo.onclick = function () { borracha = !borracha; atualizaBarra(); }; pin.appendChild(bo);
    var acoes = el('div', 'at-acoes'); raiz.appendChild(acoes);
    var bd = el('button', 'at-btn'); bd.type = 'button'; bd.textContent = T.desfazer; bd.onclick = desfazer; acoes.appendChild(bd);
    var bl = el('button', 'at-btn at-limpar'); bl.type = 'button'; bl.textContent = T.limpar; bl.onclick = limpar; acoes.appendChild(bl);
    var bs = el('button', 'at-btn at-ouro at-salvar'); bs.type = 'button'; bs.textContent = T.salvar; bs.onclick = salvar; acoes.appendChild(bs);
    var bm = el('button', 'at-btn at-mod'); bm.type = 'button'; bm.textContent = T.ver; bm.onclick = function () { var r = stage.querySelector('.at-rev'); if (r) revelar(!r.classList.contains('on')); }; acoes.appendChild(bm);
    var br = el('button', 'at-btn at-resp-b'); br.type = 'button'; br.textContent = T.resp; br.onclick = respirar; acoes.appendChild(br);
    var bg = el('button', 'at-btn at-gal-b'); bg.type = 'button'; bg.textContent = T.gal; bg.onclick = galeria; acoes.appendChild(bg);
    var bh = el('button', 'at-btn at-gh-btn'); bh.type = 'button'; bh.textContent = T.gh; bh.onclick = galeriaH; acoes.appendChild(bh);
    var gp = el('div', 'at-gal'); gp.hidden = true; raiz.appendChild(gp);
    var hp = el('div', 'at-gal at-gh'); hp.hidden = true; raiz.appendChild(hp);
    var ds = el('div', 'at-des'); ds.setAttribute('role', 'group'); ds.setAttribute('aria-label', T.desenho); raiz.appendChild(ds);
    if (FOTO) {
      var bf = el('button', 'at-th at-thf'); bf.type = 'button'; bf.setAttribute('aria-label', T.foto); bf.setAttribute('data-d', '-1');
      var fi = document.createElement('img'); fi.src = FOTO.url; fi.alt = ''; bf.appendChild(fi); var fs = el('span'); fs.textContent = FOTO.nome || T.foto; bf.appendChild(fs);
      bf.onclick = function () { did = -1; abrir(); }; ds.appendChild(bf);
    }
    DES.forEach(function (d, i) { var b = el('button', 'at-th'); b.type = 'button'; b.setAttribute('aria-label', T.des[d.id]); b.setAttribute('data-d', i); b.innerHTML = marcacao(d, false) + '<span></span>'; b.lastChild.textContent = T.des[d.id]; b.onclick = function () { if (d.id === 'mandala' && did === i) { MSEED += 7; DES[i] = gerarMandala(MSEED); delete S['0:' + i]; delete S['1:' + i]; delete S['2:' + i]; b.innerHTML = marcacao(DES[i], false) + '<span></span>'; b.lastChild.textContent = T.des.mandala; } did = i; abrir(); }; ds.appendChild(b); });
    abrir();
  }

  function usadas() { var u = {}; if (foto()) { if (SEG) SEG.pal.forEach(function (p, i) { u[i + 1] = 1; }); return u; } DES[did].a.forEach(function (a) { u[a[0]] = 1; }); return u; }
  function paleta() {
    var pal = $('.at-pal'); pal.innerHTML = ''; var u = usadas(), cs = cores();
    cs.forEach(function (c, i) {
      if (modo === 2 && !u[i + 1]) return;
      var b = el('button', 'at-sw'); b.type = 'button'; b.style.background = c; var nome = ((foto() && modo === 2) || PAL) ? T.cn + ' ' + (i + 1) : T.cor[i];
      b.setAttribute('aria-label', (i + 1) + ' ' + nome); b.setAttribute('title', nome);
      b.innerHTML = '<b>' + (i + 1) + '</b>'; b.onclick = function () { cor = i; borracha = false; atualizaBarra(); if (modo === 2) dica(i + 1); }; pal.appendChild(b);
    });
    if (cor >= cs.length || (modo === 2 && !u[cor + 1])) { var ks = Object.keys(u); cor = ks.length ? parseInt(ks[0], 10) - 1 : 0; }
  }
  function atualizaBarra() {
    var i, b;
    b = raiz.querySelectorAll('.at-modo'); for (i = 0; i < b.length; i++) b[i].setAttribute('aria-selected', i === modo ? 'true' : 'false');
    b = raiz.querySelectorAll('.at-sw'); for (i = 0; i < b.length; i++) b[i].setAttribute('aria-pressed', (!borracha && parseInt(b[i].textContent, 10) - 1 === cor) ? 'true' : 'false');
    b = raiz.querySelectorAll('.at-pin .at-btn'); for (i = 0; i < 3; i++) b[i].setAttribute('aria-pressed', (!borracha && i === pincel) ? 'true' : 'false');
    $('.at-bor').setAttribute('aria-pressed', borracha ? 'true' : 'false');
    b = raiz.querySelectorAll('.at-th'); for (i = 0; i < b.length; i++) b[i].setAttribute('aria-pressed', (+b[i].getAttribute('data-d') === did) ? 'true' : 'false');
    b = raiz.querySelectorAll('.at-niv .at-btn'); for (i = 0; i < b.length; i++) b[i].setAttribute('aria-pressed', i === nivel ? 'true' : 'false');
    $('.at-pin').hidden = modo !== 0; $('.at-esp').hidden = modo !== 0;
    b = raiz.querySelectorAll('.at-esp .at-btn'); for (i = 0; i < b.length; i++) b[i].setAttribute('aria-pressed', +b[i].getAttribute('data-v') === esp ? 'true' : 'false'); $('.at-niv').hidden = !foto(); $('.at-mod').hidden = !foto(); $('.at-pals').hidden = (foto() && modo === 2);
    b = raiz.querySelectorAll('.at-pals .at-btn'); for (i = 0; i < b.length; i++) b[i].setAttribute('aria-pressed', i === PAL ? 'true' : 'false');
    raiz.className = 'at at-modo' + modo;
  }

  function abrir() {
    confLimpar = 0; $('.at-limpar').textContent = T.limpar; preparando++;
    stage.innerHTML = ''; stage.style.aspectRatio = ''; stage.onclick = null; stage.classList.toggle('foto', foto()); SEG = null;
    if (foto()) {
      atualizaBarra(); paleta();
      prepararFoto(function (s) {
        if (!s) { msg(T.fotoerro); return; }
        SEG = s; stage.innerHTML = ''; stage.style.aspectRatio = s.W + ' / ' + s.H; CH = Math.round(CW * s.H / s.W);
        var fa = el('canvas', 'at-fa'); fa.width = s.W; fa.height = s.H; stage.appendChild(fa); FA = fa.getContext('2d');
        cv = el('canvas', 'at-cv'); cv.width = CW; cv.height = CH; ctx = cv.getContext('2d'); stage.appendChild(cv);
        var fb = el('canvas', 'at-fb'); fb.width = s.W; fb.height = s.H; stage.appendChild(fb);
        var rv = el('img', 'at-rev'); rv.alt = ''; rv.src = FOTO.url; stage.appendChild(rv); revBtn(false);
        var bx = fb.getContext('2d'), bd = bx.createImageData(s.W, s.H), i;
        for (i = 0; i < s.borda.length; i++) if (s.borda[i]) { bd.data[i * 4] = 45; bd.data[i * 4 + 1] = 42; bd.data[i * 4 + 2] = 110; bd.data[i * 4 + 3] = 255; }
        bx.putImageData(bd, 0, 0);
        FP = s.pal;
        var w = el('div', 'at-sv nl'); stage.appendChild(w); svg = null;
        FAD = FA.createImageData(s.W, s.H); for (i = 0; i < FAD.data.length; i++) FAD.data[i] = 255;
        paleta(); atualizaBarra(); msg(T.dicas[modo]);
        if (modo === 0) { fMostra(); redesenhar(); ligaLivre(); } else { fotoModo(w); }
      });
      return;
    }
    CH = 1200;
    cv = el('canvas', 'at-cv'); cv.width = CW; cv.height = CH; ctx = cv.getContext('2d'); stage.appendChild(cv);
    var w2 = el('div', 'at-sv', marcacao(DES[did], modo > 0)); stage.appendChild(w2); svg = w2.firstChild;
    paleta(); atualizaBarra(); msg(T.dicas[modo]);
    if (modo === 0) { redesenhar(); ligaLivre(); } else { ligaAreas(); }
  }

  /* --- pintar livre --- */
  function traco(t) {
    if (!t.m || t.m < 2) { tracoBase(t); return; }
    var k, mi;
    for (k = 0; k < t.m; k++) for (mi = 0; mi < 2; mi++) {
      ctx.save(); if (mi) { ctx.translate(CW, 0); ctx.scale(-1, 1); }
      ctx.translate(CW / 2, CH / 2); ctx.rotate(2 * Math.PI * k / t.m); ctx.translate(-CW / 2, -CH / 2); tracoBase(t); ctx.restore();
    }
  }
  function tracoBase(t) {
    var p = t.p; if (!p.length) return;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalCompositeOperation = t.e ? 'destination-out' : 'source-over'; ctx.strokeStyle = t.c; ctx.fillStyle = t.c;
    if (p.length === 1) { ctx.beginPath(); ctx.arc(p[0][0], p[0][1], t.w * (p[0][2] || 1) / 2, 0, 6.2832); ctx.fill(); }
    for (var i = 1; i < p.length; i++) { ctx.lineWidth = t.w * (p[i][2] || 1); ctx.beginPath(); ctx.moveTo(p[i - 1][0], p[i - 1][1]); ctx.lineTo(p[i][0], p[i][1]); ctx.stroke(); }
    ctx.restore();
  }
  function redesenhar() { ctx.clearRect(0, 0, CW, CH); estado().tr.forEach(traco); }
  function ligaLivre() {
    var ativo = null, cur = null;
    function pt(e) { var r = cv.getBoundingClientRect(), p = e.pointerType === 'pen' && e.pressure > 0 ? Math.max(0.35, Math.min(1.5, 0.35 + e.pressure * 1.3)) : 1; return [(e.clientX - r.left) * CW / r.width, (e.clientY - r.top) * CH / r.height, p]; }
    cv.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'pen') ultimaCaneta = Date.now(); else if (e.pointerType === 'touch' && Date.now() - ultimaCaneta < 1500) return;
      if (ativo !== null) return; if (e.button > 0) return; ativo = e.pointerId; try { cv.setPointerCapture(e.pointerId); } catch (x) {}
      e.preventDefault(); cur = { c: COR[cor], w: TAM[pincel], e: borracha ? 1 : 0, m: esp, p: [pt(e)] }; estado().tr.push(cur); traco(cur);
    });
    cv.addEventListener('pointermove', function (e) {
      if (e.pointerId !== ativo || !cur) return; if (e.pointerType === 'pen') ultimaCaneta = Date.now();
      var ev = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; if (!ev.length) ev = [e];
      for (var i = 0; i < ev.length; i++) { var q = pt(ev[i]), n = cur.p.length; cur.p.push(q); var s = { c: cur.c, w: cur.w, e: cur.e, m: cur.m, p: [cur.p[n - 1], q] }; traco(s); }
    });
    function fim(e) { if (e.pointerId === ativo) { ativo = null; cur = null; } }
    cv.addEventListener('pointerup', fim); cv.addEventListener('pointercancel', fim); cv.addEventListener('lostpointercapture', fim);
  }

  /* --- por areas e pelos numeros (desenhos em vetor) --- */
  function rotulos() {
    var g = svg.querySelectorAll('.ar'), i;
    for (i = 0; i < g.length; i++) {
      var a = DES[did].a[i], bb = g[i].getBBox(); if (Math.min(bb.width, bb.height) < 26) continue;
      var t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      t.setAttribute('class', 'num'); t.setAttribute('data-i', i); t.setAttribute('x', a[2] != null ? a[2] : bb.x + bb.width / 2); t.setAttribute('y', a[3] != null ? a[3] : bb.y + bb.height / 2);
      t.setAttribute('font-size', Math.max(16, Math.min(34, Math.min(bb.width, bb.height) * 0.4))); t.textContent = a[0]; svg.appendChild(t);
    }
  }
  function aplica() {
    var s = estado(), g = svg.querySelectorAll('.ar'), i;
    for (i = 0; i < g.length; i++) { var c = s.f[i]; if (c != null) g[i].style.fill = COR[c]; }
    var ts = svg.querySelectorAll('.num'); for (i = 0; i < ts.length; i++) { if (s.f[ts[i].getAttribute('data-i')] != null) ts[i].style.display = 'none'; }
    progresso();
  }
  function total() { if (foto()) { var n = 0; for (var r = 0; r < SEG.NR; r++) if (SEG.rot[r]) n++; return n; } return DES[did].a.length; }
  function progresso() {
    if (modo !== 2) { progEl.textContent = ''; return; }
    var s = estado(), n = 0, k; for (k in s.f) { if (foto() && !SEG.rot[+k]) continue; n++; }
    progEl.textContent = T.progresso.replace('{a}', n).replace('{b}', total());
    if (n === total()) { msg(T.pronto); humorDepois(); if (foto() && modo === 2) setTimeout(function () { revelar(true); }, 900); }
  }
  function dica(n) {
    if (foto()) {
      if (!SEG) return; var s = estado(), rs = [], r;
      for (r = 0; r < SEG.NR; r++) if (SEG.num[r] === n && s.f[r] == null && SEG.rot[r]) rs.push(r);
      var vezes = 0, tm = setInterval(function () { var fim = vezes >= 5, on = !fim && vezes % 2 === 0; rs.forEach(function (x) { if (s.f[x] == null) fPinta(x, on ? '#ffe082' : null); }); fMostra(); if (fim) clearInterval(tm); vezes++; }, 250); return;
    }
    var g = svg.querySelectorAll('.ar'), s2 = estado(), i;
    for (i = 0; i < g.length; i++) if (+g[i].getAttribute('data-n') === n && s2.f[i] == null) { g[i].classList.add('dica'); (function (x) { setTimeout(function () { x.classList.remove('dica'); }, 1600); })(g[i]); }
  }
  function toque(g) {
    var i = +g.getAttribute('data-i'), n = +g.getAttribute('data-n'), s = estado();
    if (modo === 2) {
      if (s.f[i] != null) return;
      if (n !== cor + 1) { g.classList.remove('err'); void g.getBoundingClientRect(); g.classList.add('err'); msg(T.errou.replace('{n}', n)); return; }
      msg(T.dicas[2]);
    }
    s.p.push([i, s.f[i] == null ? null : s.f[i]]); s.f[i] = cor; g.style.fill = COR[cor];
    var t = svg.querySelector('.num[data-i="' + i + '"]'); if (t) t.style.display = 'none';
    progresso();
  }
  function ligaAreas() {
    if (modo === 2) rotulos();
    aplica();
    svg.addEventListener('click', function (e) { var g = e.target.closest ? e.target.closest('.ar') : null; if (g) toque(g); });
    svg.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('ar')) { e.preventDefault(); toque(e.target); } });
  }

  /* --- por areas e pelos numeros (ilustracao da historia) --- */
  function fotoModo(w) {
    var s = estado(), r, NS = 'http://www.w3.org/2000/svg';
    var sv = document.createElementNS(NS, 'svg'); sv.setAttribute('viewBox', '0 0 ' + SEG.W + ' ' + SEG.H); sv.setAttribute('class', 'at-svg'); w.appendChild(sv);
    if (modo === 2) {
      for (r = 0; r < SEG.NR; r++) {
        if (!SEG.rot[r]) { if (s.f[r] == null) s.f[r] = FP[SEG.num[r] - 1]; continue; }
        var t = document.createElementNS(NS, 'text'); t.setAttribute('class', 'num'); t.setAttribute('data-r', r); t.setAttribute('x', SEG.rot[r].x); t.setAttribute('y', SEG.rot[r].y); t.setAttribute('font-size', SEG.rot[r].fs); t.textContent = SEG.num[r]; sv.appendChild(t);
      }
    }
    for (r in s.f) { fPinta(+r, s.f[r]); var tx = sv.querySelector('.num[data-r="' + r + '"]'); if (tx) tx.style.display = 'none'; }
    fMostra(); progresso();
    stage.onclick = function (e) {
      if (modo === 0 || !SEG) return;
      var b = stage.getBoundingClientRect(), x = Math.floor((e.clientX - b.left) / b.width * SEG.W), y = Math.floor((e.clientY - b.top) / b.height * SEG.H);
      if (x < 0 || y < 0 || x >= SEG.W || y >= SEG.H) return;
      fToque(SEG.reg[y * SEG.W + x], sv);
    };
  }
  function fToque(r, sv) {
    var s = estado(), n = SEG.num[r], cs = cores();
    if (modo === 2) {
      if (s.f[r] != null) return;
      if (n !== cor + 1) { fPinta(r, '#ffcdd2'); fMostra(); setTimeout(function () { fPinta(r, null); fMostra(); }, 380); msg(T.errou.replace('{n}', n)); return; }
      msg(T.dicas[2]);
    }
    s.p.push([r, s.f[r] == null ? null : s.f[r]]); s.f[r] = cs[cor]; fPinta(r, cs[cor]); fMostra();
    var t = sv.querySelector('.num[data-r="' + r + '"]'); if (t) t.style.display = 'none';
    progresso();
  }

  function desfazer() {
    var s = estado();
    if (modo === 0) { s.tr.pop(); redesenhar(); return; }
    var u = s.p.pop(); if (!u) return;
    if (foto()) {
      if (u[1] == null) delete s.f[u[0]]; else s.f[u[0]] = u[1];
      fPinta(u[0], u[1]); fMostra(); var t = stage.querySelector('.num[data-r="' + u[0] + '"]'); if (t) t.style.display = u[1] == null ? '' : 'none';
      progresso(); if (modo === 2) msg(T.dicas[2]); return;
    }
    var g = svg.querySelector('.ar[data-i="' + u[0] + '"]'), t2 = svg.querySelector('.num[data-i="' + u[0] + '"]');
    if (u[1] == null) { delete s.f[u[0]]; g.style.fill = ''; if (t2) t2.style.display = ''; } else { s.f[u[0]] = u[1]; g.style.fill = COR[u[1]]; }
    progresso(); if (modo === 2) msg(T.dicas[2]);
  }
  function limpar() {
    var b = $('.at-limpar'), t = Date.now();
    if (!confLimpar || t - confLimpar > 3500) { confLimpar = t; b.textContent = T.certeza; setTimeout(function () { if (confLimpar === t) { confLimpar = 0; b.textContent = T.limpar; } }, 3500); return; }
    confLimpar = 0; b.textContent = T.limpar; delete S[chave()]; abrir();
  }


  /* --- mandalas (geradas na hora) --- */
  function rng(seed) { return function () { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }; }
  function pP(r, a) { return (400 + r * Math.cos(a)).toFixed(1) + ' ' + (300 + r * Math.sin(a)).toFixed(1); }
  function setorP(r0, r1, a0, a1) { return '<path d="M' + pP(r0, a0) + 'L' + pP(r1, a0) + 'A' + r1 + ' ' + r1 + ' 0 0 1 ' + pP(r1, a1) + 'L' + pP(r0, a1) + 'A' + r0 + ' ' + r0 + ' 0 0 0 ' + pP(r0, a0) + 'Z"/>'; }
  function petalaP(r0, r1, am, hw) { var rc = (r0 + r1) / 2; return '<path d="M' + pP(r0, am) + 'Q' + pP(rc * 1.12, am - hw) + ' ' + pP(r1, am) + 'Q' + pP(rc * 1.12, am + hw) + ' ' + pP(r0, am) + 'Z"/>'; }
  function gerarMandala(seed) {
    var R = rng(seed), N = [6, 8, 10][Math.floor(R() * 3)], base = Math.floor(R() * 12), passo = 1 + Math.floor(R() * 5), fa = 2 * Math.PI / N, A = [], i, k;
    function cn(k2, i2) { return ((base + k2 * passo + (i2 % 2) * 3) % 12) + 1; }
    A.push([cn(0, 0), '<circle cx="400" cy="300" r="48"/>', 400, 300]);
    var an = [[48, 108, 0], [108, 168, 1], [168, 228, 0], [228, 288, 1]];
    for (k = 0; k < an.length; k++) {
      var r0 = an[k][0], r1 = an[k][1], rm = (r0 + r1) / 2;
      for (i = 0; i < N; i++) { var a0 = i * fa - Math.PI / 2, a1 = a0 + fa, am = (a0 + a1) / 2; A.push([cn(k + 1, i), setorP(r0, r1, a0, a1), +(400 + rm * Math.cos(am)).toFixed(1), +(300 + rm * Math.sin(am)).toFixed(1)]); }
      if (an[k][2]) for (i = 0; i < N; i++) { var b0 = i * fa - Math.PI / 2, bm = b0 + fa / 2; A.push([cn(k + 5, i + 1), petalaP(r0 + 6, r1 - 6, bm, fa * 0.42), +(400 + rm * Math.cos(bm)).toFixed(1), +(300 + rm * Math.sin(bm)).toFixed(1)]); }
    }
    return { id: 'mandala', a: A, d: [] };
  }

  /* --- fractais geometricos (gerados por codigo) --- */
  function f1(n) { return (Math.round(n * 10) / 10).toString(); }
  function poli(P) { return '<path d="M' + P.map(function (q) { return f1(q[0]) + ' ' + f1(q[1]); }).join('L') + 'Z"/>'; }
  function cen(P) { var x = 0, y = 0; P.forEach(function (q) { x += q[0]; y += q[1]; }); return [f1(x / P.length), f1(y / P.length)]; }
  function fa(P, c) { var m = cen(P); return [c, poli(P), +m[0], +m[1]]; }
  function sierpinski() {
    var A = [], H = 520, W = H / Math.sin(Math.PI / 3) * 0.999, h = 520, x0 = 400 - W / 2, y0 = 560;
    A.push(fa([[x0, y0], [x0 + W, y0], [400, y0 - h]], 10));
    function tri(x, y, w, hh, nv) {
      if (nv === 0) { A.push(fa([[x, y], [x + w, y], [x + w / 2, y - hh]], 0)); return; }
      var w2 = w / 2, h2 = hh / 2;
      A.push(fa([[x + w2, y], [x + w, y - h2], [x, y - h2]].map(function (q, i) { return i === 0 ? [x + w / 4, y - h2] : i === 1 ? [x + 3 * w / 4, y - h2] : [x + w2, y]; }), 11));
      tri(x, y, w2, h2, nv - 1); tri(x + w2, y, w2, h2, nv - 1); tri(x + w / 4, y - h2, w2, h2, nv - 1);
    }
    A.length = 1; tri(x0, y0, W, h, 3);
    var n = 0; A.forEach(function (a) { a[0] = a[0] || 0; });
    var cs = [1, 2, 3, 4, 5, 7]; A.forEach(function (a, i) { if (i) { a[0] = a[0] === 11 ? 5 : cs[i % cs.length]; } });
    A.shift(); A.unshift([10, '<rect x="0" y="0" width="800" height="600"/>', 70, 60]);
    return { id: 'sierpinski', a: A, d: [] };
  }
  function koch() {
    var A = [], i, cx = 400, cy = 310, R = 235, V = [];
    for (i = 0; i < 6; i++) { var an = (i * 60 - 90) * Math.PI / 180; A.push([ (i % 3) + 5, '<path d="M400 310L' + f1(cx + 285 * Math.cos(an)) + ' ' + f1(cy + 285 * Math.sin(an)) + 'A285 285 0 0 1 ' + f1(cx + 285 * Math.cos(an + Math.PI / 3)) + ' ' + f1(cy + 285 * Math.sin(an + Math.PI / 3)) + 'Z"/>', f1(cx + 262 * Math.cos(an + Math.PI / 6)), f1(cy + 262 * Math.sin(an + Math.PI / 6)) ]); }
    A.forEach(function (a) { a[2] = +a[2]; a[3] = +a[3]; });
    for (i = 0; i < 3; i++) { var b = (i * 120 - 90) * Math.PI / 180; V.push([cx + R * Math.cos(b), cy + R * Math.sin(b)]); }
    var mid = cen(V), tg = [];
    for (i = 0; i < 3; i++) A.push(fa([[cx, cy], V[i], V[(i + 1) % 3]], [1, 2, 7][i]));
    var E = [[V[0], V[1]], [V[1], V[2]], [V[2], V[0]]], nv, k;
    function bump(p, q) {
      var dx = q[0] - p[0], dy = q[1] - p[1], a = [p[0] + dx / 3, p[1] + dy / 3], b = [p[0] + 2 * dx / 3, p[1] + 2 * dy / 3], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      var nx = dy, ny = -dx, l = Math.sqrt(nx * nx + ny * ny); nx /= l; ny /= l;
      if ((m[0] + nx - cx) * (m[0] - cx) + (m[1] + ny - cy) * (m[1] - cy) < 0) { nx = -nx; ny = -ny; }
      var hh = l / 3 * Math.sqrt(3) / 2, ap = [m[0] + nx * hh, m[1] + ny * hh];
      return { t: [a, ap, b], e: [[p, a], [a, ap], [ap, b], [b, q]] };
    }
    var cor = [[3, 4, 6, 8], [12 - 3, 4, 1, 2]];
    for (nv = 0; nv < 2; nv++) {
      var NE = [];
      E.forEach(function (e, j) { var r = bump(e[0], e[1]); A.push(fa(r.t, nv ? [3, 4, 8, 12][j % 4] : [3, 4, 8][j % 3])); r.e.forEach(function (x) { NE.push(x); }); });
      E = NE;
    }
    return { id: 'koch', a: A, d: [] };
  }
  function arvoreF() {
    var A = [[5, '<rect x="0" y="0" width="800" height="600"/>', 70, 60], [4, '<path d="M0 520H800V600H0Z"/>', 90, 565]], F = [];
    function gal(x, y, ang, len, w, d) {
      var x2 = x + len * Math.cos(ang), y2 = y + len * Math.sin(ang), nx = -Math.sin(ang), ny = Math.cos(ang), w2 = w * 0.72;
      A.push(fa([[x + nx * w / 2, y + ny * w / 2], [x - nx * w / 2, y - ny * w / 2], [x2 - nx * w2 / 2, y2 - ny * w2 / 2], [x2 + nx * w2 / 2, y2 + ny * w2 / 2]], 9));
      if (d === 0) { F.push([x2, y2]); return; }
      gal(x2, y2, ang - 0.62, len * 0.76, w2, d - 1); gal(x2, y2, ang + 0.62, len * 0.76, w2, d - 1);
    }
    gal(400, 525, -Math.PI / 2, 150, 40, 4);
    F.forEach(function (q, i) { A.push([[1, 2, 3, 8][i % 4], '<circle cx="' + f1(q[0]) + '" cy="' + f1(q[1]) + '" r="30"/>', f1(q[0]), f1(q[1])]); });
    A.forEach(function (a) { a[2] = a[2] === undefined ? a[2] : +a[2]; a[3] = a[3] === undefined ? a[3] : +a[3]; });
    return { id: 'arvorefractal', a: A, d: [] };
  }
  function girassol() {
    var A = [[10, '<rect x="0" y="0" width="800" height="600"/>', 70, 60]], i, n = 55, c = 190 / Math.sqrt(n), G = 2.399963;
    for (i = 0; i < 13; i++) { var an = i * 2 * Math.PI / 13; A.push([3, '<ellipse cx="' + f1(400 + 232 * Math.cos(an)) + '" cy="' + f1(300 + 232 * Math.sin(an)) + '" rx="52" ry="24" transform="rotate(' + f1(an * 180 / Math.PI) + ' ' + f1(400 + 232 * Math.cos(an)) + ' ' + f1(300 + 232 * Math.sin(an)) + ')"/>', f1(400 + 232 * Math.cos(an)), f1(300 + 232 * Math.sin(an))]); }
    for (i = 1; i <= n; i++) { var r = c * Math.sqrt(i), a2 = i * G, x = 400 + r * Math.cos(a2), y = 300 + r * Math.sin(a2); A.push([[9, 1, 2, 8][i % 4], '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(Math.max(9, c * 0.46 * Math.sqrt(Math.min(i, 9) / 9 + 0.55))) + '"/>', f1(x), f1(y)]); }
    A.forEach(function (a) { if (typeof a[2] === 'string') a[2] = +a[2]; if (typeof a[3] === 'string') a[3] = +a[3]; });
    return { id: 'girassol', a: A, d: [] };
  }
  DES.push(sierpinski(), koch(), arvoreF(), girassol());
  var MSEED = 3;
  DES.push(gerarMandala(MSEED));

  /* --- galeria de historias (as ilustracoes do site) --- */
  var CATAL = null;
  function catalogo(cb) {
    if (CATAL) { cb(CATAL); return; }
    function pronto() { var c = window.BT_CAT; CATAL = (c && c.itens ? c.itens : []).filter(function (x) { return x.m && x.t; }); cb(CATAL); }
    if (window.BT_CAT) { pronto(); return; }
    var sc = document.createElement('script'); sc.src = '/g/catalogo-' + L + '.js?v=1'; sc.onload = pronto; sc.onerror = function () { CATAL = []; cb(CATAL); };
    document.head.appendChild(sc);
  }
  function abrirFoto(url, nome) {
    try { var a = new URL(url, location.href); if (a.origin !== location.origin) return; FOTO = { url: a.href, nome: String(nome || '').slice(0, 120), seg: {} }; } catch (e) { return; }
    did = -1; if (modo === 0) modo = 1; montar(); try { stage.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { }
  }
  var GREINO = 0, GBUSCA = '', GMAX = 24;
  function galeriaH() {
    var p = $('.at-gh'); p.hidden = !p.hidden; if (p.hidden) return;
    p.innerHTML = ''; var msgc = el('p', 'at-hs'); msgc.textContent = '\u2026'; p.appendChild(msgc);
    catalogo(function (cat) { msgc.remove(); desenhaH(p, cat); });
  }
  function desenhaH(p, cat) {
    var topo = el('div', 'at-gh-t'), tabs = el('div', 'at-gh-tabs'), grade = el('div', 'at-gg at-gh-g'), mais = el('button', 'at-btn at-gh-m');
    var nomes = [T.gtd].concat(T.reinos);
    nomes.forEach(function (n, i) { var b = el('button', 'at-btn'); b.type = 'button'; b.textContent = n; b.setAttribute('aria-pressed', i === GREINO ? 'true' : 'false'); b.onclick = function () { GREINO = i; GMAX = 24; desenha2(); var bs = tabs.children; for (var z = 0; z < bs.length; z++) bs[z].setAttribute('aria-pressed', z === GREINO ? 'true' : 'false'); }; tabs.appendChild(b); });
    var bu = document.createElement('input'); bu.type = 'search'; bu.className = 'at-gh-b'; bu.placeholder = T.gbusca; bu.setAttribute('aria-label', T.gbusca); bu.value = GBUSCA;
    bu.oninput = function () { GBUSCA = bu.value; GMAX = 24; desenha2(); };
    var bs1 = el('button', 'at-btn at-ouro'); bs1.type = 'button'; bs1.textContent = T.gsurp; bs1.onclick = function () { var it = cat[Math.floor(Math.random() * cat.length)]; if (it) abrirFoto(it.m, it.t); };
    var bd = el('button', 'at-btn at-ouro'); bd.type = 'button'; bd.textContent = T.gdia; bd.onclick = function () { var dt = new Date(), h = (dt.getFullYear() * 372 + dt.getMonth() * 31 + dt.getDate()) % cat.length, it = cat[h]; if (it) abrirFoto(it.m, it.t); };
    topo.appendChild(bu); topo.appendChild(bs1); topo.appendChild(bd);
    mais.type = 'button'; mais.textContent = T.gmais; mais.onclick = function () { GMAX += 24; desenha2(); };
    p.appendChild(topo); p.appendChild(tabs); p.appendChild(grade); p.appendChild(mais);
    function norm(t) { return String(t).toLowerCase().normalize ? String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') : String(t).toLowerCase(); }
    function desenha2() {
      var q = norm(GBUSCA).trim(), lista = cat.filter(function (x) { return (GREINO === 0 || x.s === GREINO - 1) && (!q || norm(x.t).indexOf(q) >= 0); });
      grade.innerHTML = '';
      lista.slice(0, GMAX).forEach(function (it) {
        var b = el('button', 'at-gi at-gh-i'), im = document.createElement('img'), cp = el('span'); b.type = 'button';
        im.src = it.m; im.alt = ''; im.loading = 'lazy'; cp.textContent = it.t; b.appendChild(im); b.appendChild(cp); b.onclick = function () { abrirFoto(it.m, it.t); }; grade.appendChild(b);
      });
      if (!lista.length) { var v = el('p', 'at-hs'); v.textContent = T.gvazio; grade.appendChild(v); }
      mais.hidden = lista.length <= GMAX;
    }
    desenha2();
  }

  /* --- espelho (pincel simetrico) --- */
  var esp = parseInt(ls('bt_at_esp'), 10) || 0;

  function revBtn(on) { var b = $('.at-mod'); if (b) b.textContent = on ? T.verp : T.ver; }
  function revelar(on) { var r = stage.querySelector('.at-rev'); if (!r) return; r.classList.toggle('on', on); revBtn(on); }

  /* --- bem-estar: humor (so neste aparelho), respiracao, galeria --- */
  function ls2(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) { } }
  var HF = ['\uD83D\uDE1E', '\uD83D\uDE15', '\uD83D\uDE10', '\uD83D\uDE42', '\uD83D\uDE0A'], hfase = 0, hant = 0, hdep = 0;
  function humorLog(v, f) {
    var a = []; try { a = JSON.parse(localStorage.getItem('bt_at_humor') || '[]'); } catch (e) { }
    a.push({ t: Date.now(), v: v, f: f }); if (a.length > 60) a = a.slice(-60); try { localStorage.setItem('bt_at_humor', JSON.stringify(a)); } catch (e) { }
  }
  function humorRender() {
    var b = $('.at-hum'); if (!b) return; b.innerHTML = '';
    var q = el('p', 'at-hq'), sub = el('p', 'at-hs'), fa = el('div', 'at-hf');
    if (hfase === 2) { q.textContent = T.ho + '  ' + HF[hant - 1] + ' \u2192 ' + HF[hdep - 1]; b.appendChild(q); }
    else if (hfase === 0 && hant) { q.textContent = T.ho; b.appendChild(q); }
    else {
      q.textContent = hfase === 1 ? T.hd : T.hq; b.appendChild(q); if (hfase === 0) { sub.textContent = T.hs; b.appendChild(sub); }
      fa.setAttribute('role', 'group'); fa.setAttribute('aria-label', q.textContent);
      HF.forEach(function (f, k) {
        var x = el('button', 'at-hb'); x.type = 'button'; x.textContent = f; x.setAttribute('aria-label', String(k + 1) + '/5');
        x.onclick = function () { humorLog(k + 1, hfase); if (hfase === 0) hant = k + 1; else { hdep = k + 1; hfase = 2; } humorRender(); }; fa.appendChild(x);
      });
      b.appendChild(fa);
    }
    var ap = el('button', 'at-link'); ap.type = 'button'; ap.textContent = T.ha; ap.onclick = function () { try { localStorage.removeItem('bt_at_humor'); } catch (e) { } hfase = 0; hant = 0; hdep = 0; humorRender(); }; b.appendChild(ap);
  }
  function humorDepois() { if (hant && hfase === 0) { hfase = 1; humorRender(); } }

  var respT = [];
  function respirar() {
    var o = el('div', 'at-resp'), c = el('div', 'at-resp-c'), t = el('p', 'at-resp-t'), v = el('button', 'at-btn at-ouro at-resp-v'), cic = 0, red = false;
    o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', T.rp);
    try { red = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { }
    v.type = 'button'; v.textContent = T.volt; o.appendChild(c); o.appendChild(t); o.appendChild(v); raiz.appendChild(o);
    function fecha() { respT.forEach(clearTimeout); respT = []; o.remove(); document.removeEventListener('keydown', esc); }
    function esc(e) { if (e.key === 'Escape') fecha(); }
    document.addEventListener('keydown', esc); v.onclick = fecha; v.focus();
    function agenda(f, ms) { respT.push(setTimeout(f, ms)); }
    function ciclo() {
      if (cic++ >= 5) { t.textContent = T.volt; return; }
      t.textContent = T.rt[0]; if (!red) { c.style.transition = 'transform 4s ease-in-out'; c.style.transform = 'scale(1.7)'; }
      agenda(function () { t.textContent = T.rt[1]; }, 4000);
      agenda(function () { t.textContent = T.rt[2]; if (!red) { c.style.transition = 'transform 6s ease-in-out'; c.style.transform = 'scale(1)'; } }, 6000);
      agenda(ciclo, 12000);
    }
    agenda(ciclo, 300);
  }

  function bdb(cb) {
    try { var r = indexedDB.open('bt_atelie', 1); r.onupgradeneeded = function () { r.result.createObjectStore('p', { keyPath: 'id' }); }; r.onsuccess = function () { cb(r.result); }; r.onerror = function () { cb(null); }; } catch (e) { cb(null); }
  }
  function srv(acao, ex) {
    var c = null; try { c = JSON.parse(ls('bt_alb_conta') || 'null'); } catch (e) { }
    if (!c || !c.s || !API) return Promise.resolve(null);
    var f = new URLSearchParams(); f.set('acao', acao); f.set('sessao', c.s); for (var k in (ex || {})) f.set(k, ex[k]);
    return fetch(API + '/album.php', { method: 'POST', body: f }).then(function (r) { return r.json(); }).catch(function () { return null; });
  }
  function reduz(c, w, q) { var t = document.createElement('canvas'); t.width = w; t.height = Math.round(w * c.height / c.width); t.getContext('2d').drawImage(c, 0, 0, t.width, t.height); return t.toDataURL('image/jpeg', q).split(',')[1]; }
  function baixaUrl(u, nome) { var k = document.createElement('a'); k.href = u; k.download = nome; document.body.appendChild(k); k.click(); k.remove(); }
  function guardar(c, nome) {
    try {
      var key = Date.now(), t = document.createElement('canvas'); t.width = 480; t.height = Math.round(480 * c.height / c.width); t.getContext('2d').drawImage(c, 0, 0, t.width, t.height);
      var mini = reduz(c, 240, 0.7), img = reduz(c, 1200, 0.82);
      t.toBlob(function (th) { c.toBlob(function (fl) { bdb(function (db) {
        if (db) {
          var st = db.transaction('p', 'readwrite').objectStore('p'); st.put({ id: key, nome: nome, th: th, fl: fl, srv: 0 });
          st.getAllKeys().onsuccess = function (e) { var ks = e.target.result.sort(function (a, b) { return a - b; }); while (ks.length > 40) st.delete(ks.shift()); };
        }
        srv('pintura_salvar', { nome: nome, mini: mini, img: img }).then(function (r) {
          if (r && r.ok && db) { var s2 = db.transaction('p', 'readwrite').objectStore('p'); s2.get(key).onsuccess = function (e) { var it = e.target.result; if (it) { it.srv = r.id; s2.put(it); } }; }
          var gp = $('.at-gal'); if (gp && !gp.hidden) setTimeout(lista, 300);
        });
      }); }, 'image/png'); }, 'image/jpeg', 0.8);
    } catch (e) { }
  }
  function cartao(g, src, data, baixar, excluir) {
    var d = el('div', 'at-gi'), im = document.createElement('img'), cp = el('span'), bb = el('button', 'at-btn'), bx = el('button', 'at-btn');
    im.src = src; im.alt = ''; cp.textContent = data; bb.type = 'button'; bb.textContent = T.bx; bb.onclick = baixar; bx.type = 'button'; bx.textContent = T.ex; bx.onclick = excluir;
    d.appendChild(im); d.appendChild(cp); d.appendChild(bb); d.appendChild(bx); g.appendChild(d);
  }
  function lista() {
    var gp = $('.at-gal'); gp.innerHTML = ''; var g = el('div', 'at-gg'), tem = {}, nl = 0;
    function vazio() { if (!g.children.length) { gp.innerHTML = ''; var v = el('p', 'at-hs'); v.textContent = T.gv; gp.appendChild(v); } }
    gp.appendChild(g);
    bdb(function (db) {
      function servidor() {
        srv('pintura_lista').then(function (r) {
          if (r && r.ok && r.itens) r.itens.forEach(function (it) {
            if (tem[it.id]) return;
            cartao(g, 'data:image/jpeg;base64,' + it.mini, new Date(it.criado_em.replace(' ', 'T') + 'Z').toLocaleDateString(L),
              function () { srv('pintura_ver', { id: it.id }).then(function (v) { if (v && v.ok) baixaUrl('data:image/jpeg;base64,' + v.img, (v.nome || 'boreal-pintura').replace(/\.png$/, '') + '.jpg'); }); },
              function () { srv('pintura_apagar', { id: it.id }).then(lista); });
          });
          vazio();
        });
      }
      if (!db) { servidor(); return; }
      db.transaction('p').objectStore('p').getAll().onsuccess = function (e) {
        e.target.result.sort(function (x, y) { return y.id - x.id; }).forEach(function (it) {
          if (it.srv) tem[it.srv] = 1;
          cartao(g, URL.createObjectURL(it.th), new Date(it.id).toLocaleDateString(L),
            function () { var u = URL.createObjectURL(it.fl); baixaUrl(u, it.nome); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); },
            function () { bdb(function (d2) { if (d2) d2.transaction('p', 'readwrite').objectStore('p').delete(it.id).onsuccess = function () { if (it.srv) srv('pintura_apagar', { id: it.srv }).then(lista); else lista(); }; }); });
        });
        servidor();
      };
    });
  }
  function galeria() { var gp = $('.at-gal'); gp.hidden = !gp.hidden; if (!gp.hidden) lista(); }

  /* --- salvar a imagem --- */
  function baixar(c, nome) {
    guardar(c, nome); humorDepois();
    c.toBlob(function (b) { var u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); }, 'image/png');
  }
  function salvar() {
    var c = document.createElement('canvas'), x;
    if (foto()) {
      if (!SEG) return;
      c.width = CW; c.height = CH; x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.fillStyle = '#fff'; x.fillRect(0, 0, CW, CH);
      x.drawImage(stage.querySelector('.at-fa'), 0, 0, CW, CH); if (modo === 0) x.drawImage(cv, 0, 0);
      x.drawImage(stage.querySelector('.at-fb'), 0, 0, CW, CH); baixar(c, 'boreal-historia.png'); return;
    }
    c.width = CW; c.height = CH; x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, CW, CH); if (modo === 0) x.drawImage(cv, 0, 0);
    var cl = svg.cloneNode(true); cl.setAttribute('width', CW); cl.setAttribute('height', CH);
    var css = '.ar{fill:#fff;stroke:#2D2A6E;stroke-width:4;stroke-linejoin:round}.dec{stroke:none}.num{font-family:sans-serif;font-weight:700;fill:#2D2A6E;text-anchor:middle;dominant-baseline:central;stroke:#fff;stroke-width:3px;paint-order:stroke}' + (modo === 0 ? '.ar{fill:transparent}' : '');
    var st = document.createElementNS('http://www.w3.org/2000/svg', 'style'); st.textContent = css; cl.insertBefore(st, cl.firstChild);
    var img = new Image(), url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(cl)], { type: 'image/svg+xml;charset=utf-8' }));
    img.onload = function () { x.drawImage(img, 0, 0, CW, CH); URL.revokeObjectURL(url); baixar(c, 'boreal-' + DES[did].id + '.png'); };
    img.src = url;
  }

  window.AT_SEG = function () { return SEG; };
  lerParametros();
  raiz.textContent = T.carregando;
  membro().then(function (ok) { if (ok) montar(); else trancado(); });
})();
