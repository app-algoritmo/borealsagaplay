/* As tochas da colina de Skyhill — exploração (3D, invenção). Usa Three.js local, carregado no primeiro toque. */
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

(function () { var __CFG__ = {"cfg": {"sky": 11127272, "fog": [22, 56], "hemi": [15791871, 4872762], "sun": 16773320, "fov": 55, "bgA": "#5a7a9a", "bgB": "#101a10", "lives": 3, "total": 150, "target": 5}, "pal": {"hero": 8010542, "gbase": 7043690, "item": 16752704, "glow": 16752704, "threat": 1777450, "o1": 9081498, "o2": 7369854, "sea": null, "ground": 7314002}, "n": 5, "R": 26, "obst": "rock", "nobst": 34, "item": "torch", "threat": "guard", "goal": "ship", "nthreat": 2, "second": 3, "tspeed": 2.8, "bonus": 6};
BTJogo.registrar({
  canvas: "jogo-crovan",
  t: {
  "pt": {
    "toque": "Toque para começar",
    "de_novo": "Toque para tentar de novo",
    "jogar": "Toque para jogar de novo",
    "carregando": "Carregando o 3D…",
    "sem3d": "Este aparelho não conseguiu mostrar gráficos 3D. Tente em outro navegador.",
    "h3": "Tempo",
    "h2": "Vidas",
    "titulo": "As tochas da colina de Skyhill",
    "sub": "Na Crônica dos Reis de Man, Godred Crovan escondeu trezentos homens num bosque da colina de Skyhill, em 1079, e a maré subiu no rio. Aqui você anda pela colina de noite, encontra as tochas e foge dos guardas do rei até chegar ao navio. Segure o dedo na tela para caminhar naquela direção, ou use as setas ou WASD. Encontre 5 tochas antes do tempo acabar e fuja dos guardas do rei que vaga pelo cenário; cada achado dá um pouco de tempo extra, e o perigo fica mais rápido a cada um. Três toques encerram o jogo.",
    "perdeu": "Os guardas do rei te alcançaram",
    "v1": "Você chegou ao navio!",
    "v2": "A história conta que, na Crônica dos Reis de Man e das Ilhas, escrita séculos depois, Godred Crovan escondeu trezentos homens no bosque da colina de Skyhill, em 1079. Quando os defensores atacaram, os escondidos saíram por trás, e a maré tinha enchido o leito do rio Ramsey. Crovan poupou os sobreviventes e dividiu a ilha. Por volta de 1091 os Anais de Tigernach o chamam de rei de Dublin, que ele perdeu em 1094, e ele morreu em 1095, em Islay. A família governou Man por setenta e quatro anos, até 1153. A data, 1075 ou 1079, e o número de homens são incertos. As tochas, os guardas e a colina do jogo são invenção. O jogo em si, com seus objetos e regras, é invenção.",
    "h1": "Tochas",
    "dica": "Segure o dedo para caminhar"
  },
  "en": {
    "toque": "Tap to start",
    "de_novo": "Tap to try again",
    "jogar": "Tap to play again",
    "carregando": "Loading the 3D…",
    "sem3d": "This device could not show 3D graphics. Try another browser.",
    "h3": "Time",
    "h2": "Lives",
    "titulo": "The torches of Sky Hill",
    "sub": "In the Chronicle of the Kings of Man, Godred Crovan hid three hundred men in a wood on Sky Hill, in 1079, and the tide rose in the river. Here you walk across the hill at night, find the torches and flee the king's guards until you reach the ship. Hold your finger on the screen to walk that way, or use the arrow keys or WASD. Find 5 torches before time runs out and flee from the king's guards that roams the scene; each find adds a little extra time, and the danger gets faster with every one. Three touches end the game.",
    "perdeu": "The king's guards caught you",
    "v1": "You reached the ship!",
    "v2": "The story tells that, in the Chronicle of the Kings of Man and the Isles, written centuries later, Godred Crovan hid three hundred men in the wood of Sky Hill, in 1079. When the defenders attacked, the hidden men came out from behind, and the tide had filled the bed of the river Ramsey. Crovan spared the survivors and divided the island. Around 1091 the Annals of Tigernach call him king of Dublin, which he lost in 1094, and he died in 1095, on Islay. The family ruled Man for seventy-four years, until 1153. The date, 1075 or 1079, and the number of men are uncertain. The torches, the guards and the hill in the game are invention. The game itself, with its objects and rules, is invention.",
    "h1": "Torches",
    "dica": "Hold your finger to walk"
  },
  "no": {
    "toque": "Trykk for å starte",
    "de_novo": "Trykk for å prøve igjen",
    "jogar": "Trykk for å spille igjen",
    "carregando": "Laster 3D…",
    "sem3d": "Denne enheten kunne ikke vise 3D-grafikk. Prøv en annen nettleser.",
    "h3": "Tid",
    "h2": "Liv",
    "titulo": "Faklene på Skyhill",
    "sub": "I krøniken om kongene av Man skjulte Godred Crovan tre hundre menn i en skog på Skyhill i 1079, og tidevannet steg i elva. Her går du over høyden om natta, finner faklene og flykter fra kongens vakter til du når skipet. Hold fingeren på skjermen for å gå i den retningen, eller bruk piltastene eller WASD. Finn 5 fakler før tiden er ute, og flykt fra kongens vakter som vandrer rundt i scenen; hvert funn gir litt ekstra tid, og faren blir raskere for hvert. Tre berøringer avslutter spillet.",
    "perdeu": "Kongens vakter tok deg igjen",
    "v1": "Du nådde skipet!",
    "v2": "Historien forteller at i Krøniken om kongene av Man og Øyene, skrevet århundrer senere, skjulte Godred Crovan tre hundre menn i skogen på Skyhill i 1079. Da forsvarerne angrep, kom de skjulte ut bakfra, og tidevannet hadde fylt elveleiet til Ramsey. Crovan skånet de overlevende og delte øya. Omkring 1091 kaller Tigernach-annalene ham konge av Dublin, som han mistet i 1094, og han døde i 1095 på Islay. Slekta styrte Man i syttifire år, til 1153. Datoen, 1075 eller 1079, og antallet menn er usikre. Faklene, vaktene og høyden i spillet er oppfinnelse. Selve spillet, med gjenstander og regler, er oppfinnelse.",
    "h1": "Fakler",
    "dica": "Hold fingeren for å gå"
  },
  "es": {
    "toque": "Toca para empezar",
    "de_novo": "Toca para intentarlo de nuevo",
    "jogar": "Toca para jugar otra vez",
    "carregando": "Cargando el 3D…",
    "sem3d": "Este dispositivo no pudo mostrar gráficos 3D. Prueba en otro navegador.",
    "h3": "Tiempo",
    "h2": "Vidas",
    "titulo": "Las antorchas de Skyhill",
    "sub": "En la Crónica de los Reyes de Man, Godred Crovan escondió a trescientos hombres en un bosque de la colina de Skyhill, en 1079, y la marea subió en el río. Aquí caminas por la colina de noche, encuentras las antorchas y huyes de los guardias del rey hasta llegar al barco. Mantén el dedo en la pantalla para caminar en esa dirección, o usa las flechas o WASD. Encuentra 5 antorchas antes de que se acabe el tiempo y huye de los guardias del rey que vaga por el escenario; cada hallazgo da un poco de tiempo extra, y el peligro se vuelve más rápido con cada uno. Tres roces terminan el juego.",
    "perdeu": "Los guardias del rey te alcanzaron",
    "v1": "¡Llegaste al barco!",
    "v2": "La historia cuenta que, en la Crónica de los Reyes de Man y las Islas, escrita siglos después, Godred Crovan escondió a trescientos hombres en el bosque de la colina de Skyhill, en 1079. Cuando los defensores atacaron, los escondidos salieron por detrás, y la marea había llenado el lecho del río Ramsey. Crovan perdonó a los supervivientes y dividió la isla. Hacia 1091 los Anales de Tigernach lo llaman rey de Dublín, que perdió en 1094, y murió en 1095, en Islay. La familia gobernó Man durante setenta y cuatro años, hasta 1153. La fecha, 1075 o 1079, y el número de hombres son inciertos. Las antorchas, los guardias y la colina del juego son invención. El juego en sí, con sus objetos y reglas, es invención.",
    "h1": "Antorchas",
    "dica": "Mantén el dedo para caminar"
  }
},
  criar: window.P3D.make(Object.assign({ canvas: "jogo-crovan" }, __CFG__.cfg), function (E) {
    var TH = E.TH, scene = E.scene, cam = E.camera, mat = E.mat, C = __CFG__, P = C.pal, N = C.n, R0 = C.R;
    var pl, pp = { x: 0, z: R0 - 4 }, face = 0, walk = 0, obs = [], items = [], got = 0, threats = [], goal, goalDoor, inv = 0, cp = { x: 0, z: R0 - 4 }, tt = 0;
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function mm(c, o) { return mat(c, o); }
    function addObst(x, z) {
      var k = C.obst, grp = new TH.Group(), r = 0.7;
      if (k === 'pine') { var t1 = new TH.Mesh(new TH.ConeGeometry(1, 2.2, 7), mm(P.o1)); t1.position.y = 1.7; var t2 = new TH.Mesh(new TH.ConeGeometry(0.75, 1.6, 7), mm(P.o2)); t2.position.y = 2.7; var tk = new TH.Mesh(new TH.CylinderGeometry(0.18, 0.22, 0.8, 6), mm(0x5a3d26)); tk.position.y = 0.4; grp.add(tk, t1, t2); r = 0.7; }
      else if (k === 'ice') { var h = rnd(1.6, 3.4), b = new TH.Mesh(new TH.OctahedronGeometry(rnd(0.8, 1.3)), mm(P.o1, { transparent: true, opacity: 0.9 })); b.scale.y = h / 1.2; b.position.y = h / 2; grp.add(b); r = 0.9; }
      else if (k === 'ruin') { var hh = rnd(1.2, 3.8), c = new TH.Mesh(new TH.CylinderGeometry(0.6, 0.7, hh, 7), mm(P.o1)); c.position.y = hh / 2; var cap = new TH.Mesh(new TH.BoxGeometry(1.5, 0.3, 1.5), mm(P.o2)); cap.position.y = hh + 0.15; if (Math.random() < 0.6) grp.add(cap); grp.add(c); r = 0.8; }
      else { var rk = new TH.Mesh(new TH.DodecahedronGeometry(rnd(0.7, 1.3)), mm(P.o1)); rk.position.y = 0.5; grp.add(rk); r = 0.9; }
      grp.position.set(x, 0, z); scene.add(grp); obs.push({ x: x, z: z, r: r });
    }
    function mkItem(i) {
      var m = new TH.Group(), s = C.item, col = P.item, gl = P.glow, body;
      if (s === 'orb') { body = new TH.Mesh(new TH.IcosahedronGeometry(0.5, 0), mm(col, { emissive: col, emissiveIntensity: 0.5 })); body.position.y = 1; m.add(body); }
      else if (s === 'torch') { var st = new TH.Mesh(new TH.CylinderGeometry(0.08, 0.1, 1.6, 6), mm(0x5a3d26)); st.position.y = 0.8; var fl = new TH.Mesh(new TH.ConeGeometry(0.28, 0.7, 7), new TH.MeshBasicMaterial({ color: col })); fl.position.y = 1.9; m.add(st, fl); }
      else { body = new TH.Mesh(new TH.BoxGeometry(0.7, 2, 0.35), mm(0x7a828c, { emissive: 0x112a44 })); body.position.y = 1; var g2 = new TH.Mesh(new TH.BoxGeometry(0.5, 1.2, 0.05), new TH.MeshBasicMaterial({ color: col })); g2.position.set(0, 0.2, 0.2); body.add(g2); m.add(body); }
      var l = new TH.PointLight(gl, 0.9, 7); l.position.y = 2; m.add(l); scene.add(m); return m;
    }
    function mkThreat() {
      var g = new TH.Group(), k = C.threat, c = P.threat;
      if (k === 'beast') { var bd = new TH.Mesh(new TH.BoxGeometry(0.8, 0.7, 1.7), mm(c)); bd.position.y = 0.9; var hd = new TH.Mesh(new TH.BoxGeometry(0.6, 0.55, 0.7), mm(c)); hd.position.set(0, 1.15, 1.1); var ey = new TH.Mesh(new TH.BoxGeometry(0.4, 0.07, 0.05), new TH.MeshBasicMaterial({ color: 0xffb04a })); ey.position.set(0, 1.25, 1.46); g.add(bd, hd, ey); for (var q = 0; q < 4; q++) { var lg = new TH.Mesh(new TH.BoxGeometry(0.18, 0.7, 0.18), mm(c)); lg.position.set(q % 2 ? 0.3 : -0.3, 0.35, q < 2 ? 0.6 : -0.6); g.add(lg); } }
      else if (k === 'guard') { var b = E.body(c); g.add(b); var sp = new TH.Mesh(new TH.CylinderGeometry(0.04, 0.04, 2.4, 5), mm(0xcfd3d8)); sp.position.set(0.55, 1.2, 0.2); g.add(sp); }
      else { var wb = new TH.Mesh(new TH.ConeGeometry(0.6, 1.9, 8), new TH.MeshPhongMaterial({ color: c, transparent: true, opacity: 0.82, flatShading: true })); wb.position.y = 0.95; var we = new TH.Mesh(new TH.BoxGeometry(0.35, 0.08, 0.08), new TH.MeshBasicMaterial({ color: 0xff5a4a })); we.position.set(0, 1.5, 0.3); g.add(wb, we); }
      scene.add(g); return { g: g, x: 0, z: 0, vx: 0, vz: 0, t: 0, on: false };
    }
    return {
      init: function () {
        var gnd = new TH.Mesh(new TH.CylinderGeometry(R0 + 2, R0 + 2, 0.6, 32), mm(P.ground)); gnd.position.y = -0.3; scene.add(gnd);
        var sea = new TH.Mesh(new TH.PlaneGeometry(240, 240), mm(P.sea || P.ground)); sea.rotation.x = -Math.PI / 2; sea.position.y = P.sea ? -0.7 : -0.62; scene.add(sea);
        var gs = C.goal, gx = 0, gz = -(R0 - 3);
        goal = new TH.Group();
        if (gs === 'gate') { var l1 = new TH.Mesh(new TH.BoxGeometry(0.9, 4.2, 0.9), mm(P.gbase)); l1.position.set(-2, 2.1, 0); var l2 = l1.clone(); l2.position.x = 2; var lt = new TH.Mesh(new TH.BoxGeometry(5.2, 0.8, 1), mm(P.gbase)); lt.position.y = 4.4; goalDoor = new TH.Mesh(new TH.BoxGeometry(3.2, 3.6, 0.3), mm(0x20242a)); goalDoor.position.y = 1.8; goal.add(l1, l2, lt, goalDoor); }
        else if (gs === 'ship') { var hull = new TH.Mesh(new TH.BoxGeometry(2.4, 1.2, 7), mm(P.gbase)); hull.position.y = 0.6; var pr = new TH.Mesh(new TH.ConeGeometry(0.9, 2.2, 4), mm(P.gbase)); pr.rotation.x = Math.PI / 2; pr.position.set(0, 1.4, -4.2); var mast = new TH.Mesh(new TH.CylinderGeometry(0.09, 0.09, 5, 6), mm(0x5a3d26)); mast.position.y = 3.5; goalDoor = new TH.Mesh(new TH.BoxGeometry(2.2, 2, 0.1), mm(0x20242a)); goalDoor.position.set(1.2, 4, 0); goal.add(hull, pr, mast, goalDoor); }
        else if (gs === 'hall') { var hb = new TH.Mesh(new TH.BoxGeometry(7, 3.4, 5), mm(P.gbase)); hb.position.y = 1.7; var rf = new TH.Mesh(new TH.ConeGeometry(5.4, 2.4, 4), mm(P.o2)); rf.rotation.y = Math.PI / 4; rf.position.y = 4.6; goalDoor = new TH.Mesh(new TH.BoxGeometry(1.6, 2.2, 0.3), mm(0x20242a)); goalDoor.position.set(0, 1.1, 2.6); goal.add(hb, rf, goalDoor); }
        else { var md = new TH.Mesh(new TH.SphereGeometry(3, 14, 8, 0, 6.283, 0, 1.5), mm(P.gbase)); goalDoor = new TH.Mesh(new TH.BoxGeometry(1.6, 1.8, 0.4), mm(0x20242a)); goalDoor.position.set(0, 0.9, 2.8); goal.add(md, goalDoor); }
        goal.position.set(gx, 0, gz); scene.add(goal);
        for (var i = 0; i < C.nobst; i++) {
          var a = rnd(0, 6.283), d = rnd(5, R0 - 3), x = Math.cos(a) * d, z = Math.sin(a) * d;
          if (Math.hypot(x, z - (R0 - 4)) < 4 || Math.hypot(x - gx, z - gz) < 6) continue; addObst(x, z);
        }
        pl = E.body(P.hero); scene.add(pl);
        for (i = 0; i < N; i++) items.push(mkItem(i));
        for (i = 0; i < C.nthreat; i++) threats.push(mkThreat());
      },
      start: function () {
        pp.x = 0; pp.z = R0 - 4; got = 0; inv = 0; cp.x = 0; cp.z = R0 - 4; tt = 0;
        goalDoor.material.color.setHex(0x20242a);
        var placed = [], k, tries;
        for (var i = 0; i < N; i++) {
          for (tries = 0; tries < 60; tries++) {
            var a = rnd(0, 6.283), d = rnd(8, R0 - 3), x = Math.cos(a) * d, z = Math.sin(a) * d, ok = Math.hypot(x, z - (R0 - 4)) > 9 && Math.hypot(x, z + (R0 - 3)) > 7;
            for (k = 0; k < placed.length && ok; k++) if (Math.hypot(placed[k][0] - x, placed[k][1] - z) < 9) ok = false;
            for (k = 0; k < obs.length && ok; k++) if (Math.hypot(obs[k].x - x, obs[k].z - z) < 1.8) ok = false;
            if (ok) break;
          }
          placed.push([x, z]); items[i].position.set(x, 0, z); items[i].visible = true;
        }
        for (i = 0; i < threats.length; i++) { var t = threats[i]; t.x = i ? 14 : -10; t.z = i ? -8 : -4; t.vx = t.vz = 0; t.t = 0; t.on = i === 0; t.g.visible = i === 0; }
      },
      logic: function (dt) {
        var v = E.moveVec(pp.x, 0.8, pp.z), sp = 5.4 * v.m;
        pp.x += v.x * sp * dt; pp.z += v.z * sp * dt;
        if (v.m > 0) { face = Math.atan2(v.x, v.z); walk += dt * 11; }
        E.circleSolve(pp, 0.4, obs);
        var d = Math.hypot(pp.x, pp.z); if (d > R0 + 0.5) { pp.x *= (R0 + 0.5) / d; pp.z *= (R0 + 0.5) / d; }
        for (var i = 0; i < N; i++) { var it = items[i]; if (it.visible && Math.hypot(it.position.x - pp.x, it.position.z - pp.z) < 1.4) { it.visible = false; got++; E.good(1); E.setScore(got); E.addTime(C.bonus); if (got === C.second && threats[1]) { threats[1].on = true; threats[1].g.visible = true; } if (got >= N) { goalDoor.material.color.setHex(P.glow); E.win(); } } }
        tt += dt; if (inv > 0) inv -= dt;
        for (i = 0; i < threats.length; i++) {
          var th = threats[i]; if (!th.on) continue;
          th.t += dt; var dx = pp.x - th.x, dz = pp.z - th.z, dd = Math.hypot(dx, dz), rng = 10 + got;
          if (dd < rng) { th.vx = dx / dd; th.vz = dz / dd; } else if (th.t > 2) { th.t = 0; var a = rnd(0, 6.283); th.vx = Math.cos(a); th.vz = Math.sin(a); }
          var ws = dd < rng ? C.tspeed + got * 0.45 : 1.3; th.x += th.vx * ws * dt; th.z += th.vz * ws * dt; E.circleSolve(th, 0.5, obs);
          var wd = Math.hypot(th.x, th.z); if (wd > R0) { th.x *= R0 / wd; th.z *= R0 / wd; }
          if (dd < 1.0 && inv <= 0) { inv = 1.8; E.hurt(); var nx = dx / (dd || 1), nz = dz / (dd || 1); pp.x += nx * 2.6; pp.z += nz * 2.6; th.x -= nx * 1.6; th.z -= nz * 1.6; }
        }
      },
      anim: function (dt) {
        pl.position.set(pp.x, Math.abs(Math.sin(walk)) * 0.08, pp.z); pl.rotation.y = face;
        pl.userData.armL.rotation.x = Math.sin(walk) * 0.7; pl.userData.armR.rotation.x = -Math.sin(walk) * 0.7;
        pl.visible = inv <= 0 || Math.floor(inv * 12) % 2 === 0;
        for (var i = 0; i < threats.length; i++) { var th = threats[i]; th.g.position.set(th.x, C.threat === 'wraith' ? 0.1 + Math.sin(tt * 6 + i) * 0.1 : 0, th.z); th.g.rotation.y = Math.atan2(pp.x - th.x, pp.z - th.z); }
        for (i = 0; i < N; i++) items[i].rotation.y += dt * 0.8;
        var sh = E.shakeCam(dt); cp.x += (pp.x - cp.x) * Math.min(1, dt * 4); cp.z += (pp.z - cp.z) * Math.min(1, dt * 4);
        cam.position.set(cp.x + sh[0], 10.5, cp.z + 9 + sh[1]); cam.lookAt(cp.x, 0.5, cp.z);
      },
      dbg: function () { return { pp: pp, got: got, threats: threats.map(function (t) { return [t.x, t.z, t.on]; }) }; }
    };
  })
});

})();
