/* Os livros e as canções — aventura (3D, invenção). Usa Three.js local, carregado no primeiro toque. */
/* Base compartilhada dos protótipos 3D (Three.js + motor tela.js). */
(function () {
  var SRC = window.P3D_SRC || '/g/three.min.js?v=1';
  window.P3D = {
    make: function (CFG, build) {
      return function (api) {
        var g = api.g, T = api.T, txt = api.txt;
        var st = 'menu', ls = 0, TH = null, R = null, scene = null, camera = null, G = null;
        var score = 0, lives = 0, time = 0, endT = 0, shake = 0, flash = 0, snap = null;
        var keys = {}, ptr = { on: false, x: 0, y: 0 };
        var cvEl = document.getElementById(CFG.canvas);
        var E = {};
        function bg() { var s = g.createLinearGradient(0, 0, 0, api.h); s.addColorStop(0, CFG.bgA); s.addColorStop(1, CFG.bgB); g.fillStyle = s; g.fillRect(0, 0, api.w, api.h); }
        function mat(c, o) { o = o || {}; var p = { color: c, flatShading: true }; for (var k in o) p[k] = o[k]; return new TH.MeshPhongMaterial(p); }
        function toScr(x, y, z) { camera.updateMatrixWorld(); var v = new TH.Vector3(x, y, z).project(camera); return { x: (v.x + 1) / 2 * api.w, y: (1 - v.y) / 2 * api.h }; }
        function loadThree() {
          if (ls >= 1) return; ls = 1;
          function ok() { try { TH = window.THREE; initBase(); G = build(E); G.init(); resize(); ls = 2; } catch (e) { ls = 3; if (window.console) console.warn(e); } }
          if (window.THREE) { ok(); return; }
          var s = document.createElement('script'); s.src = SRC; s.onload = ok; s.onerror = function () { ls = 3; }; document.head.appendChild(s);
        }
        if (cvEl) cvEl.addEventListener('pointerdown', loadThree, { once: true });
        function initBase() {
          R = new TH.WebGLRenderer({ antialias: true, alpha: false });
          scene = new TH.Scene(); scene.background = new TH.Color(CFG.sky);
          if (CFG.fog) scene.fog = new TH.Fog(CFG.sky, CFG.fog[0], CFG.fog[1]);
          camera = new TH.PerspectiveCamera(CFG.fov || 55, 1, 0.1, 300);
          scene.add(new TH.HemisphereLight(CFG.hemi[0], CFG.hemi[1], 0.9));
          var sun = new TH.DirectionalLight(CFG.sun, 0.9); sun.position.set(-8, 20, 10); scene.add(sun);
          E.TH = TH; E.scene = scene; E.camera = camera; E.mat = mat; E.toScr = toScr;
        }
        function resize() {
          if (!R) return;
          var ratio = Math.min(window.devicePixelRatio || 1, 1.5), W = api.px || 800, H = api.py || 450;
          while (W * H * ratio * ratio > 1800000 && ratio > 0.6) ratio -= 0.1;
          R.setPixelRatio(1); R.setSize(Math.max(64, Math.round(W * ratio)), Math.max(64, Math.round(H * ratio)), false);
          camera.aspect = W / H; camera.updateProjectionMatrix(); snap = null;
        }
        function fin(won) { if (st !== 'play') return; st = won ? 'win' : 'lose'; endT = 0; api.nota(won ? 660 : 130, 0.5, won ? 'triangle' : 'sawtooth', 0.08); if (won) api.nota(990, 0.6, 'triangle', 0.06); }
        function start() { score = 0; lives = CFG.lives; time = CFG.total; endT = 0; shake = 0; flash = 0; snap = null; st = 'play'; G.start(); api.nota(98, 0.8, 'sawtooth', 0.05); }
        function menuTap() {
          if (st === 'win') { st = 'menu'; return true; }
          if (st === 'menu' || st === 'lose') { if (ls < 2) { if (ls === 0) loadThree(); return true; } start(); return true; }
          return false;
        }
        E.api = api; E.T = T; E.CFG = CFG; E.keys = keys; E.ptr = ptr;
        E.win = function () { fin(true); }; E.lose = function () { fin(false); };
        E.good = function (n) { score += (n || 1); flash = 0.25; api.nota(988, 0.25, 'sine', 0.09); api.nota(1480, 0.3, 'sine', 0.05); };
        E.hurt = function () { lives--; shake = 0.4; api.nota(90, 0.4, 'sine', 0.2); api.nota(200, 0.2, 'sawtooth', 0.05); if (lives <= 0) fin(false); };
        E.score = function () { return score; }; E.lives = function () { return lives; };
        E.setScore = function (n) { score = n; };
        E.time = function () { return time; };
        E.addTime = function (d) { time += d; };
        /* vetor de movimento: teclado, ou o dedo guiando na direção do ponteiro */
        E.moveVec = function (px, py, pz) {
          var x = 0, z = 0;
          if (keys.ArrowLeft || keys.KeyA) x -= 1; if (keys.ArrowRight || keys.KeyD) x += 1;
          if (keys.ArrowUp || keys.KeyW) z -= 1; if (keys.ArrowDown || keys.KeyS) z += 1;
          if (x || z) { var l = Math.hypot(x, z); return { x: x / l, z: z / l, m: 1 }; }
          if (ptr.on && camera) {
            var s = toScr(px, py, pz), dx = ptr.x - s.x, dy = ptr.y - s.y, d = Math.hypot(dx, dy);
            if (d > 26) { var m = Math.min(1, d / 90); return { x: dx / d, z: dy / d, m: m }; }
          }
          return { x: 0, z: 0, m: 0 };
        };
        E.shakeCam = function (dt) { if (shake > 0) { shake -= dt; var s = shake * 0.5; return [(Math.random() - 0.5) * s, (Math.random() - 0.5) * s]; } return [0, 0]; };
        E.circleSolve = function (p, r, obs) {
          for (var i = 0; i < obs.length; i++) {
            var o = obs[i], dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz), m = r + o.r;
            if (d < m && d > 0.0001) { p.x = o.x + dx / d * m; p.z = o.z + dz / d * m; }
          }
        };
        E.body = function (tunic, hair) {
          var gp = new TH.Group();
          var b = new TH.Mesh(new TH.CylinderGeometry(0.34, 0.42, 0.95, 8), mat(tunic)); b.position.y = 0.7; gp.add(b);
          var h = new TH.Mesh(new TH.SphereGeometry(0.28, 10, 8), mat(0xf0c9a0)); h.position.y = 1.4; gp.add(h);
          var cap = new TH.Mesh(new TH.ConeGeometry(0.3, 0.3, 8), mat(0x9aa0a8)); cap.position.y = 1.62; gp.add(cap);
          var bd = new TH.Mesh(new TH.BoxGeometry(0.3, 0.22, 0.1), mat(hair || 0x8a5a2a)); bd.position.set(0, 1.28, 0.22); gp.add(bd);
          var al = new TH.Mesh(new TH.BoxGeometry(0.14, 0.55, 0.14), mat(0xf0c9a0)); al.position.set(-0.46, 0.85, 0); gp.add(al);
          var ar = new TH.Mesh(new TH.BoxGeometry(0.14, 0.55, 0.14), mat(0xf0c9a0)); ar.position.set(0.46, 0.85, 0); gp.add(ar);
          gp.userData.armL = al; gp.userData.armR = ar;
          return gp;
        };
        function hud() {
          g.fillStyle = 'rgba(10,8,25,.55)'; g.fillRect(10, 12, 150, CFG.total ? 74 : 52);
          txt(T.h1 + ' ' + Math.floor(score) + '/' + CFG.target, 22, 32, 15, '#f3ecd2', 'left');
          if (CFG.lives) txt(T.h2 + ' ' + Math.max(0, lives) + '/' + CFG.lives, 22, 54, 13, '#ffb08a', 'left');
          if (CFG.total) txt(T.h3 + ' ' + Math.max(0, Math.ceil(time)), 22, 76, 13, '#c9b3f2', 'left');
          if (G.hud) G.hud();
          if (ptr.on && !CFG.noGuide) { g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(ptr.x, ptr.y, 16, 0, 6.283); g.fill(); }
          if (st === 'play') { g.fillStyle = 'rgba(10,8,25,.45)'; g.fillRect(api.w / 2 - 150, api.h - 32, 300, 24); txt(T.dica, api.w / 2, api.h - 15, 13, '#e9e1f7', 'center'); }
        }
        return {
          pausar: function () { ptr.on = false; for (var k in keys) keys[k] = false; },
          resize: resize,
          dbg: function () { return { st: st, score: score, lives: lives, time: time, ls: ls, g: G && G.dbg ? G.dbg() : null }; },
          down: function (x, y) { if (menuTap()) return; if (st === 'play') { ptr.on = true; ptr.x = x; ptr.y = y; if (G.down) G.down(x, y); } },
          move: function (x, y, pr) { if (st === 'play' && pr) { ptr.x = x; ptr.y = y; ptr.on = true; if (G.move) G.move(x, y); } },
          up: function () { ptr.on = false; if (G && G.up) G.up(); },
          key: function (c, d) {
            keys[c] = d;
            if (d && (c === 'Space' || c === 'Enter') && st !== 'play') { menuTap(); return; }
            if (st === 'play' && G.key) G.key(c, d);
          },
          update: function (dt) {
            if (dt > 0.1) dt = 0.1;
            if (flash > 0) flash -= dt;
            if (st === 'play') {
              if (CFG.total) { time -= dt; if (time <= 0) { time = 0; fin(CFG.timeWin === true); } }
              if (st === 'play') G.logic(dt);
              if (R) G.anim(dt);
            } else if (R && (st === 'win' || st === 'lose')) { endT += dt; if (endT < 2.5) G.anim(dt * 0.4); }
          },
          draw: function () {
            var W = api.w, H = api.h, live = R && (st === 'play' || ((st === 'win' || st === 'lose') && endT < 2.5));
            if (live || (R && st === 'menu' && ls === 2)) { R.render(scene, camera); g.drawImage(R.domElement, 0, 0, W, H); }
            else if (R && (st === 'win' || st === 'lose')) {
              if (!snap) { snap = document.createElement('canvas'); snap.width = R.domElement.width; snap.height = R.domElement.height; R.render(scene, camera); snap.getContext('2d').drawImage(R.domElement, 0, 0); }
              g.drawImage(snap, 0, 0, W, H);
            } else bg();
            if (st === 'play') hud();
            if (flash > 0) { g.fillStyle = 'rgba(255,230,160,' + (flash * 0.6) + ')'; g.fillRect(0, 0, W, H); }
            if (st === 'menu') api.cartaz(T.titulo, [ls === 3 ? T.sem3d : T.sub], ls === 1 ? T.carregando : T.toque);
            else if (st === 'lose') api.cartaz(T.perdeu, [], T.de_novo, '#ff9a8d');
            else if (st === 'win') api.cartaz(T.v1, [T.v2], T.jogar, '#ffd88a');
          }
        };
      };
    }
  };
})();

(function () { var __CFG__ = {"cfg": {"sky": 3811872, "fog": [18, 50], "hemi": [16769216, 2759184], "sun": 16765072, "fov": 55, "bgA": "#3a2a20", "bgB": "#0a0604", "lives": 0, "total": 130, "target": 4}, "pal": {"sky": 3811872, "floor": 9071170, "line": 6967344, "wall": 5915176, "pillar": 8018488, "pedestal": 6965802, "gate": 2759184, "hero": 3828362, "guard": 5909034, "light": 16756832, "bgA": "#3a2a20", "bgB": "#0a0604", "hemi": [16769216, 2759184], "sun": 16765072, "cols": [14697786, 3832789, 15906352, 5222506]}, "n": 4, "stone": "cube", "guard": true, "gspeed": 3.2, "gz": 2, "bonus": 8};
BTJogo.registrar({
  canvas: "jogo-baardsen",
  t: {
  "pt": {
    "toque": "Toque para começar",
    "de_novo": "Toque para tentar de novo",
    "jogar": "Toque para jogar de novo",
    "carregando": "Carregando o 3D…",
    "sem3d": "Este aparelho não conseguiu mostrar gráficos 3D. Tente em outro navegador.",
    "h3": "Tempo",
    "h2": "Vidas",
    "titulo": "Os livros e as canções",
    "sub": "Depois de ser perdoado em 1845, Gjest Baardsen passou a vender livros e canções, e acabou com uma livraria pequena em Bergen. Aqui você leva os livros e as folhas de canções às bases da mesma cor, numa livraria de madeira. Segure o dedo na tela para caminhar, ou use as setas ou WASD. Procure 4 livros e folhas de canções pelo cenário. Ao chegar perto de um deles, você estica o braço e o carrega, um de cada vez. Leve cada um à base da mesma cor, e cada acerto dá um pouco de tempo extra. Cuidado com o guarda que patrulha: se ele te alcançar, o objeto volta ao lugar de origem. Com todos no lugar, o portão se abre: atravesse-o antes do tempo acabar.",
    "perdeu": "O guarda levou os livros",
    "v1": "Os livros estão no lugar!",
    "v2": "Segundo o verbete consultado, Gjest Baardsen nasceu em 1791, em Sogndalsfjøra, foi condenado em 1827 a trabalhos forçados perpétuos, cumpriu a pena em Akershus, foi perdoado em 1845, saiu em 3 de outubro de 1845 e morreu em Bergen em 13 de maio de 1849. A autobiografia saiu em partes, a partir de 1835. Não se sabe quanto ele enfeitou a própria história. Os livros, o guarda e a livraria do jogo são invenção. O jogo em si, com seus objetos e regras, é invenção.",
    "h1": "Livros",
    "dica": "Chegue perto de um objeto para pegá-lo"
  },
  "en": {
    "toque": "Tap to start",
    "de_novo": "Tap to try again",
    "jogar": "Tap to play again",
    "carregando": "Loading the 3D…",
    "sem3d": "This device could not show 3D graphics. Try another browser.",
    "h3": "Time",
    "h2": "Lives",
    "titulo": "The books and the songs",
    "sub": "After being pardoned in 1845, Gjest Baardsen began to sell books and songs, and ended up with a small bookshop in Bergen. Here you carry the books and song sheets to the bases of the same colour, in a wooden bookshop. Hold your finger on the screen to walk, or use the arrow keys or WASD. Look for 4 books and song sheets around the scene. Get close to one and you reach out and carry it, one at a time. Take each to the base of the same colour, and each success adds a little extra time. Beware the guard on patrol: if he catches you, the object goes back to where it started. With all of them in place the gate opens: walk through it before time runs out.",
    "perdeu": "The guard took the books",
    "v1": "The books are in place!",
    "v2": "According to the entry consulted, Gjest Baardsen was born in 1791, in Sogndalsfjøra, was sentenced in 1827 to life at hard labor, served the sentence at Akershus, was pardoned in 1845, left on 3 October 1845 and died in Bergen on 13 May 1849. The autobiography came out in parts, from 1835. It is not known how much he embellished his own story. The books, the guard and the bookshop in the game are invention. The game itself, with its objects and rules, is invention.",
    "h1": "Books",
    "dica": "Get close to an object to pick it up"
  },
  "no": {
    "toque": "Trykk for å starte",
    "de_novo": "Trykk for å prøve igjen",
    "jogar": "Trykk for å spille igjen",
    "carregando": "Laster 3D…",
    "sem3d": "Denne enheten kunne ikke vise 3D-grafikk. Prøv en annen nettleser.",
    "h3": "Tid",
    "h2": "Liv",
    "titulo": "Bøkene og visene",
    "sub": "Etter å ha blitt benådet i 1845 begynte Gjest Baardsen å selge bøker og viser, og endte opp med en liten bokhandel i Bergen. Her bærer du bøkene og visearkene til basene i samme farge, i en bokhandel av tre. Hold fingeren på skjermen for å gå, eller bruk piltastene eller WASD. Let etter 4 bøker og visark rundt i scenen. Kommer du nær en av dem, rekker du ut armen og bærer den, én om gangen. Bær hver til sokkelen med samme farge, og hver riktige gir litt ekstra tid. Pass deg for vakten som patruljerer: tar han deg, går gjenstanden tilbake dit den lå. Med alle på plass åpner porten seg: gå gjennom den før tiden er ute.",
    "perdeu": "Vakten tok bøkene",
    "v1": "Bøkene er på plass!",
    "v2": "Ifølge oppslaget som er brukt ble Gjest Baardsen født i 1791, i Sogndalsfjøra, dømt i 1827 til livsvarig slaveri, sonet straffen på Akershus, ble benådet i 1845, forlot fengselet 3. oktober 1845 og døde i Bergen 13. mai 1849. Selvbiografien kom ut i deler, fra 1835. Det er ikke kjent hvor mye han pyntet på sin egen historie. Bøkene, vakten og bokhandelen i spillet er oppfinnelse. Selve spillet, med gjenstander og regler, er oppfinnelse.",
    "h1": "Bøker",
    "dica": "Gå nær en gjenstand for å ta den"
  },
  "es": {
    "toque": "Toca para empezar",
    "de_novo": "Toca para intentarlo de nuevo",
    "jogar": "Toca para jugar otra vez",
    "carregando": "Cargando el 3D…",
    "sem3d": "Este dispositivo no pudo mostrar gráficos 3D. Prueba en otro navegador.",
    "h3": "Tiempo",
    "h2": "Vidas",
    "titulo": "Los libros y las canciones",
    "sub": "Tras ser indultado en 1845, Gjest Baardsen empezó a vender libros y canciones, y acabó con una pequeña librería en Bergen. Aquí llevas los libros y las hojas de canciones a las bases del mismo color, en una librería de madera. Mantén el dedo en la pantalla para caminar, o usa las flechas o WASD. Busca 4 libros y hojas de canciones por el escenario. Al acercarte a uno, estiras el brazo y lo cargas, de uno en uno. Lleva cada uno a la base del mismo color, y cada acierto da un poco de tiempo extra. Cuidado con el guardia que patrulla: si te alcanza, el objeto vuelve a su lugar de origen. Con todos en su sitio, la puerta se abre: atraviésala antes de que se acabe el tiempo.",
    "perdeu": "El guardia se llevó los libros",
    "v1": "¡Los libros están en su lugar!",
    "v2": "Según la entrada consultada, Gjest Baardsen nació en 1791, en Sogndalsfjøra, fue condenado en 1827 a trabajos forzados a perpetuidad, cumplió la pena en Akershus, fue indultado en 1845, salió el 3 de octubre de 1845 y murió en Bergen el 13 de mayo de 1849. La autobiografía salió por partes, desde 1835. No se sabe cuánto adornó su propia historia. Los libros, el guardia y la librería del juego son invención. El juego en sí, con sus objetos y reglas, es invención.",
    "h1": "Libros",
    "dica": "Acércate a un objeto para tomarlo"
  }
},
  criar: window.P3D.make(Object.assign({ canvas: "jogo-baardsen" }, __CFG__.cfg), function (E) {
    var TH = E.TH, scene = E.scene, cam = E.camera, mat = E.mat, C = __CFG__, P = C.pal, N = C.n, COL = P.cols;
    var pl, pp = { x: 0, z: 14 }, face = 0, walk = 0, cp = { x: 0, z: 14 }, obs = [], stones = [], bases = [], carry = -1, reach = 0, reachT = 0, placed = 0, gate, gateOpen = 0, guard = null, inv = 0, gt = 0;
    var SPOTS = [[-10, 4], [10, 5], [0, 15], [-10, 15], [10, 14], [-4, 9], [5, 9], [-12, -3], [12, -4], [0, 3]];
    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = (Math.random() * (i + 1)) | 0, t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function stoneMesh(i) {
      var s = C.stone, c = COL[i], m;
      if (s === 'cube') m = new TH.Mesh(new TH.BoxGeometry(0.8, 0.8, 0.8), mat(c, { emissive: c, emissiveIntensity: 0.35 }));
      else if (s === 'gem') m = new TH.Mesh(new TH.IcosahedronGeometry(0.55, 0), mat(c, { emissive: c, emissiveIntensity: 0.4 }));
      else m = new TH.Mesh(new TH.OctahedronGeometry(0.55), mat(c, { emissive: c, emissiveIntensity: 0.35 }));
      return m;
    }
    return {
      init: function () {
        var fl = new TH.Mesh(new TH.BoxGeometry(30, 0.5, 44), mat(P.floor)); fl.position.set(0, -0.25, 0); scene.add(fl);
        for (var i = -6; i <= 6; i += 2) { var tl = new TH.Mesh(new TH.BoxGeometry(0.06, 0.02, 44), mat(P.line)); tl.position.set(i * 2, 0.02, 0); scene.add(tl); }
        function wall(x, z, w, d) { var m = new TH.Mesh(new TH.BoxGeometry(w, 4, d), mat(P.wall)); m.position.set(x, 2, z); scene.add(m); }
        wall(-15.5, 0, 1, 44); wall(15.5, 0, 1, 44); wall(0, 22.5, 30, 1); wall(-9.5, -22, 11, 1); wall(9.5, -22, 11, 1);
        var lt = new TH.Mesh(new TH.BoxGeometry(8, 1, 1), mat(P.wall)); lt.position.set(0, 3.5, -22); scene.add(lt);
        gate = new TH.Mesh(new TH.BoxGeometry(4, 3, 0.5), mat(P.gate)); gate.position.set(0, 1.5, -22); scene.add(gate);
        var pil = [[-7, -4], [7, -4], [-7, 8], [7, 9], [0, 6], [-11, 10], [11, 0]];
        pil.forEach(function (p) { var c = new TH.Mesh(new TH.CylinderGeometry(0.7, 0.8, 4, 8), mat(P.pillar)); c.position.set(p[0], 2, p[1]); scene.add(c); obs.push({ x: p[0], z: p[1], r: 0.9 }); });
        var sp = N === 4 ? 3.3 : 3.8;
        for (i = 0; i < N; i++) {
          var bs = new TH.Group(), pd = new TH.Mesh(new TH.CylinderGeometry(0.9, 1.0, 0.7, 10), mat(P.pedestal)), rg = new TH.Mesh(new TH.TorusGeometry(0.7, 0.09, 6, 20), new TH.MeshBasicMaterial({ color: COL[i] })); rg.rotation.x = Math.PI / 2; rg.position.y = 0.74;
          bs.add(pd, rg); var bx = (i - (N - 1) / 2) * sp; bs.position.set(bx, 0, -14.5); scene.add(bs); bases.push({ x: bx, z: -14.5, ring: rg, full: false });
          obs.push({ x: bx, z: -14.5, r: 1.0 });
          stones.push({ m: stoneMesh(i), x: 0, z: 0, ox: 0, oz: 0, state: 0 }); scene.add(stones[i].m);
        }
        pl = E.body(P.hero, 0xc08a3a); scene.add(pl);
        var tl2 = new TH.PointLight(P.light, 0.9, 22); tl2.position.set(0, 4, -8); scene.add(tl2);
        if (C.guard) {
          guard = new TH.Group(); var gb = E.body(P.guard, 0x333333); guard.add(gb); var spr = new TH.Mesh(new TH.CylinderGeometry(0.04, 0.04, 2.4, 5), mat(0xcfd3d8)); spr.position.set(0.55, 1.2, 0.2); guard.add(spr); scene.add(guard); guard.userData = { x: 0, z: 0, d: 1 };
        }
      },
      start: function () {
        pp.x = 0; pp.z = 15; cp.x = 0; cp.z = 15; carry = -1; placed = 0; gateOpen = 0; reach = 0; reachT = 0; inv = 0; gt = 0;
        gate.position.y = 1.5;
        var s = shuffle(SPOTS.slice());
        for (var i = 0; i < N; i++) { var st = stones[i]; st.state = 0; st.x = st.ox = s[i][0]; st.z = st.oz = s[i][1]; bases[i].full = false; }
        if (guard) { guard.userData.x = -12; guard.userData.z = C.gz; guard.userData.d = 1; }
      },
      logic: function (dt) {
        var v = E.moveVec(pp.x, 0.8, pp.z), sp = (carry >= 0 ? 4.2 : 5.2) * v.m;
        pp.x += v.x * sp * dt; pp.z += v.z * sp * dt; if (v.m > 0) { face = Math.atan2(v.x, v.z); walk += dt * 11; }
        E.circleSolve(pp, 0.4, obs);
        pp.x = Math.max(-14, Math.min(14, pp.x)); pp.z = Math.max(-21.2, Math.min(21.5, pp.z));
        if (gateOpen < 1 && pp.z < -20.3 && Math.abs(pp.x) < 2.2) pp.z = -20.3;
        var i; reach = 0;
        if (carry < 0) {
          var best = -1, bd = 3.2;
          for (i = 0; i < N; i++) { var s = stones[i]; if (s.state === 0) { var d = Math.hypot(s.x - pp.x, s.z - pp.z); if (d < bd) { bd = d; best = i; } } }
          if (best >= 0) { reach = best + 1; if (bd < 1.5) { reachT += dt; if (reachT > 0.2) { carry = best; stones[best].state = 1; reachT = 0; E.api.nota(520, 0.12, 'triangle', 0.1); } } else reachT = 0; } else reachT = 0;
        } else {
          var b = bases[carry];
          if (Math.hypot(b.x - pp.x, b.z - pp.z) < 1.9) { stones[carry].state = 2; stones[carry].x = b.x; stones[carry].z = b.z; b.full = true; placed++; carry = -1; E.good(1); E.setScore(placed); E.addTime(C.bonus); if (placed >= N) gateOpen = 0.001; }
        }
        if (gateOpen > 0 && gateOpen < 1) gateOpen = Math.min(1, gateOpen + dt * 0.6);
        if (gateOpen >= 1 && pp.z < -21.2) E.win();
        if (guard) {
          var u = guard.userData; gt += dt; u.x += u.d * C.gspeed * dt; if (u.x > 13) u.d = -1; if (u.x < -13) u.d = 1;
          var dx = pp.x - u.x, dz = pp.z - u.z, dd = Math.hypot(dx, dz);
          if (dd < 3.5 && dd > 0.01 && placed < N) { u.x += dx / dd * 0.6 * dt * C.gspeed; u.z += (dz / dd) * 0.6 * dt * C.gspeed; }
          else { u.z += (C.gz - u.z) * dt * 0.5; }
          if (inv > 0) inv -= dt;
          if (dd < 1.0 && inv <= 0) { inv = 1.5; pp.x += dx / (dd || 1) * 2.4; pp.z += dz / (dd || 1) * 2.4; E.api.nota(110, 0.3, 'sawtooth', 0.12); if (carry >= 0) { var cs = stones[carry]; cs.state = 0; cs.x = cs.ox; cs.z = cs.oz; carry = -1; } }
        }
      },
      anim: function (dt) {
        pl.position.set(pp.x, Math.abs(Math.sin(walk)) * 0.07, pp.z); pl.rotation.y = face;
        var al = pl.userData.armL, ar = pl.userData.armR;
        if (carry >= 0) { al.rotation.x = ar.rotation.x = -2.6; } else if (reach) { var t = stones[reach - 1]; pl.rotation.y = Math.atan2(t.x - pp.x, t.z - pp.z); al.rotation.x = ar.rotation.x = -1.4 + Math.sin(E.time() * 14) * 0.15; } else { al.rotation.x = Math.sin(walk) * 0.7; ar.rotation.x = -Math.sin(walk) * 0.7; }
        pl.visible = inv <= 0 || Math.floor(inv * 12) % 2 === 0;
        for (var i = 0; i < N; i++) {
          var s = stones[i], m = s.m;
          if (s.state === 1) m.position.set(pp.x, 2.35 + Math.sin(E.time() * 5) * 0.05, pp.z); else m.position.set(s.x, (s.state === 2 ? 1.15 : 0.6) + Math.sin(E.time() * 3 + i) * 0.06, s.z);
          m.rotation.y += dt * 1.5; var sc = (reach === i + 1) ? 1.25 + Math.sin(E.time() * 12) * 0.1 : 1; m.scale.set(sc, sc, sc);
          var bb = bases[i], pulse = carry === i ? 1 + Math.sin(E.time() * 8) * 0.12 : 1; bb.ring.scale.set(pulse, pulse, 1);
        }
        if (guard) { var u = guard.userData; guard.position.set(u.x, 0, u.z); guard.rotation.y = Math.atan2(pp.x - u.x, pp.z - u.z); }
        gate.position.y = 1.5 + gateOpen * 3.1;
        var sh = E.shakeCam(dt); cp.x += (pp.x - cp.x) * Math.min(1, dt * 4); cp.z += (pp.z - cp.z) * Math.min(1, dt * 4);
        cam.position.set(cp.x * 0.6 + sh[0], 11, cp.z + 9 + sh[1]); cam.lookAt(cp.x * 0.6, 0.5, cp.z - 1);
      },
      hud: function () { if (gateOpen >= 1) E.api.txt('➜', E.api.w / 2, 42, 30, '#ffd88a', 'center'); },
      dbg: function () { return { pp: pp, carry: carry, placed: placed, gate: gateOpen }; }
    };
  })
});

})();
