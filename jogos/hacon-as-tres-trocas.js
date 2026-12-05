/* Hacon Barba Grisalha — as três trocas (3D, invenção). Usa Three.js local, carregado no primeiro toque. */
BTJogo.registrar({
  canvas: 'jogo-hacon',
  t: {
  "pt": {
    "toque": "Toque para começar",
    "de_novo": "Toque para tentar de novo",
    "jogar": "Toque para jogar de novo",
    "titulo": "As três trocas",
    "sub": "Disfarçado de mendigo, Hacon troca três objetos de ouro com a princesa. Veja a ordem em que os três objetos se levantam e brilham. Depois eles trocam de lugar. Quando a seta aparecer, toque nos objetos na mesma ordem em que brilharam, ou use as teclas 1, 2 e 3 para os lugares da esquerda para a direita. Objeto errado é erro, e a ordem é mostrada de novo. Acerte 8 ordens antes do tempo acabar. Três erros encerram o jogo.",
    "perdeu": "A princesa não reconheceu a troca",
    "v1": "As três trocas feitas!",
    "v2": "No conto, o mendigo Hacon troca uma roda de fiar dourada, o suporte dela e um enrolador de lã de ouro por noites perto da princesa. A ordem que você repete e as trocas de lugar são invenção.",
    "h1": "Trocas",
    "h3": "Tempo",
    "carregando": "Carregando o 3D…",
    "sem3d": "Este aparelho não conseguiu mostrar gráficos 3D. Tente em outro navegador.",
    "h2": "Erros"
  },
  "en": {
    "toque": "Tap to start",
    "de_novo": "Tap to try again",
    "jogar": "Tap to play again",
    "titulo": "The three trades",
    "sub": "Disguised as a beggar, Hacon trades three golden objects with the princess. Watch the order in which the three objects rise and glow. Then they swap places. When the arrow appears, tap the objects in the same order in which they glowed, or use keys 1, 2 and 3 for the places from left to right. A wrong object is a mistake, and the order is shown again. Get 8 orders right before time runs out. Three mistakes end the game.",
    "perdeu": "The princess missed the trade",
    "v1": "The three trades are done!",
    "v2": "In the tale, the beggar Hacon trades a golden spinning wheel, its stand and a golden wool winder for nights near the princess. The order you repeat and the swaps of place are invention.",
    "h1": "Trades",
    "h3": "Time",
    "carregando": "Loading the 3D…",
    "sem3d": "This device could not show 3D graphics. Try another browser.",
    "h2": "Mistakes"
  },
  "no": {
    "toque": "Trykk for å starte",
    "de_novo": "Trykk for å prøve igjen",
    "jogar": "Trykk for å spille igjen",
    "titulo": "De tre byttene",
    "sub": "Utkledd som tigger bytter Hacon tre gullgjenstander med prinsessen. Se rekkefølgen de tre gjenstandene løfter seg og lyser i. Så bytter de plass. Når pila kommer, trykker du på gjenstandene i samme rekkefølge som de lyste, eller bruker tastene 1, 2 og 3 for plassene fra venstre til høyre. En feil gjenstand er en feil, og rekkefølgen vises på nytt. Få 8 rekkefølger riktig før tiden er ute. Tre feil avslutter spillet.",
    "perdeu": "Prinsessen gikk glipp av byttet",
    "v1": "De tre byttene er gjort!",
    "v2": "I eventyret bytter tiggeren Hacon et gyllent spinnehjul, understellet og en ullvikler av gull mot netter nær prinsessen. Rekkefølgen du gjentar, og bytten av plass er oppdiktet.",
    "h1": "Bytter",
    "h3": "Tid",
    "carregando": "Laster 3D…",
    "sem3d": "Denne enheten kunne ikke vise 3D-grafikk. Prøv en annen nettleser.",
    "h2": "Feil"
  },
  "es": {
    "toque": "Toca para empezar",
    "de_novo": "Toca para intentarlo de nuevo",
    "jogar": "Toca para jugar otra vez",
    "titulo": "Los tres trueques",
    "sub": "Disfrazado de mendigo, Hacon cambia tres objetos de oro con la princesa. Mira el orden en que se levantan y brillan los tres objetos. Después cambian de sitio. Cuando aparezca la flecha, toca los objetos en el mismo orden en que brillaron, o usa las teclas 1, 2 y 3 para los lugares de izquierda a derecha. Un objeto equivocado es un error, y el orden se muestra de nuevo. Acierta 8 órdenes antes de que se acabe el tiempo. Tres errores terminan el juego.",
    "perdeu": "La princesa no reconoció el trueque",
    "v1": "¡Los tres trueques hechos!",
    "v2": "En el cuento, el mendigo Hacon cambia una rueca dorada, su soporte y un ovillador de lana de oro por noches cerca de la princesa. El orden que repites y los cambios de sitio son invención.",
    "h1": "Trueques",
    "h2": "Errores",
    "h3": "Tiempo",
    "carregando": "Cargando el 3D…",
    "sem3d": "Este dispositivo no pudo mostrar gráficos 3D. Prueba en otro navegador."
  }
},
  criar: function (api) {
    var g = api.g, T = api.T, txt = api.txt;
    var st = 'menu';
    function menu() { if (st === 'menu' || st === 'lose') { reset(); return true; } if (st === 'win') { st = 'menu'; return true; } return false; }
    function fim(s) {
      if (s === 'menu') api.cartaz(T.titulo, [T.sub], T.toque);
      else if (s === 'lose') api.cartaz(T.perdeu, [], T.de_novo, '#ff9a8d');
      else if (s === 'win') api.cartaz(T.v1, [T.v2], T.jogar, '#ffd88a');
    }
    function bg(a, b) { var s = g.createLinearGradient(0, 0, 0, api.h); s.addColorStop(0, a); s.addColorStop(1, b); g.fillStyle = s; g.fillRect(0, 0, api.w, api.h); }
    function hud(a, b, bad) { if (st === 'menu') return; txt(a, 22, 32, 15, '#f3ecd2', 'left'); if (b) txt(b, 22, 54, 13, bad ? '#ffb08a' : '#c9b3f2', 'left'); }
    function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
    function bar(x, y, w, h, f, c) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x, y, w, h); g.fillStyle = c; g.fillRect(x, y, w * Math.max(0, Math.min(1, f)), h); }
    var SRC = '/g/three.min.js?v=1';
    var CFG = {"sky": 1841200, "fog": [30, 90], "hemi": [14733552, 2103856], "sun": 16771256, "sunPos": [-6, 22, 14], "cam": [0, 5, 9], "look": [0, 1.0, 0.4], "fov": 58, "fovP": 72, "target": 8, "maxe": 3, "total": 120, "bgA": "#0e2335", "bgB": "#050b12"};
    var HEAD = typeof document === 'undefined', ls = HEAD ? 2 : 0;
    var TH = null, R = null, scene = null, camera = null, sun = null, snap = null, endT = 0, sceneT = 0;
    var cvEl = HEAD ? null : document.getElementById('jogo-hacon');
    var score = 0, errs = 0, time = 0, shake = 0, flash = 0, G = null;
    var input = { l: false, r: false, ptr: 0 };
    var NP = 320, pGeo, pPos, pCol, pVel, pBase, pLife, pMax, pIdx = 0;
    function stub() { var f = function () {}; return new Proxy(f, { get: function (t, k) { return k === Symbol.toPrimitive ? function () { return 0; } : stub(); }, set: function () { return true; }, apply: function () { return stub(); }, construct: function () { return stub(); } }); }
    function rndr(a, b) { return a + Math.random() * (b - a); }
    function mat(c, o) { o = o || {}; var p = { color: c, flatShading: true }; for (var k in o) p[k] = o[k]; return new TH.MeshPhongMaterial(p); }
    function ctex(w, h, fn) { if (HEAD) return null; var c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return new TH.CanvasTexture(c); }
    function setCam(px, py, pz, lx, ly, lz) { camera.position.set(px, py, pz); camera.lookAt(lx, ly, lz); }
    function toScr(x, y, z) {
      if (HEAD) return { x: api.w / 2 + x * 40, y: api.h * 0.5 + z * 30 - y * 40 };
      camera.updateMatrixWorld(); var v = new TH.Vector3(x, y, z).project(camera); return { x: (v.x + 1) / 2 * api.w, y: (1 - v.y) / 2 * api.h };
    }
    function nearest(list, x, y, rad) { var b = -1, bd = rad * rad; for (var i = 0; i < list.length; i++) { var d = (list[i].x - x) * (list[i].x - x) + (list[i].y - y) * (list[i].y - y); if (d < bd) { bd = d; b = i; } } return b; }
    function fit() { return api.w / api.h < 0.8 ? 1.9 : 1; }
    function drop(m) { if (!m) return; scene.remove(m); if (m.geometry) m.geometry.dispose(); }

    function loadThree() {
      if (ls >= 1) return; ls = 1;
      function ok() { try { TH = window.THREE; initBase(); G.init(); resize(); ls = 2; } catch (e) { ls = 3; if (window.console) console.warn(e); } }
      if (window.THREE) { ok(); return; }
      var s = document.createElement('script'); s.src = SRC; s.onload = ok; s.onerror = function () { ls = 3; }; document.head.appendChild(s);
    }
    if (cvEl) cvEl.addEventListener('pointerdown', loadThree, { once: true });

    function initBase() {
      R = new TH.WebGLRenderer({ antialias: true, alpha: false });
      scene = new TH.Scene(); scene.background = new TH.Color(CFG.sky); if (CFG.fog) scene.fog = new TH.Fog(CFG.sky, CFG.fog[0], CFG.fog[1]);
      camera = new TH.PerspectiveCamera(CFG.fov || 58, 1, 0.1, 300);
      scene.add(new TH.HemisphereLight(CFG.hemi[0], CFG.hemi[1], 0.85));
      sun = new TH.DirectionalLight(CFG.sun, 0.9); sun.position.set(CFG.sunPos[0], CFG.sunPos[1], CFG.sunPos[2]); scene.add(sun);
      setCam(CFG.cam[0], CFG.cam[1], CFG.cam[2], CFG.look[0], CFG.look[1], CFG.look[2]);
      pPos = new Float32Array(NP * 3); pCol = new Float32Array(NP * 3); pVel = new Float32Array(NP * 3); pBase = new Float32Array(NP * 3); pLife = new Float32Array(NP); pMax = new Float32Array(NP);
      for (var i = 0; i < NP; i++) pPos[i * 3 + 1] = -100;
      pGeo = new TH.BufferGeometry(); pGeo.setAttribute('position', new TH.BufferAttribute(pPos, 3)); pGeo.setAttribute('color', new TH.BufferAttribute(pCol, 3));
      var dt = ctex(32, 32, function (x) { var gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); });
      var pts = new TH.Points(pGeo, new TH.PointsMaterial({ size: 0.34, map: dt, vertexColors: true, transparent: true, depthWrite: false, blending: TH.AdditiveBlending })); pts.frustumCulled = false; scene.add(pts);
    }
    function resize() {
      if (!R) return;
      var ratio = Math.min(window.devicePixelRatio || 1, 1.5), W = api.px || 800, H = api.py || 450;
      while (W * H * ratio * ratio > 1800000 && ratio > 0.6) ratio -= 0.1;
      R.setPixelRatio(1); R.setSize(Math.max(64, Math.round(W * ratio)), Math.max(64, Math.round(H * ratio)), false);
      camera.aspect = W / H; camera.fov = W / H < 0.8 ? (CFG.fovP || 72) : (CFG.fov || 58); camera.updateProjectionMatrix(); snap = null; if (G && G.cam) G.cam(0);
    }
    function emit(x, y, z, vx, vy, vz, r, gg, b, life) {
      if (!R) return; var i = pIdx = (pIdx + 1) % NP, k = i * 3;
      pPos[k] = x; pPos[k + 1] = y; pPos[k + 2] = z; pVel[k] = vx; pVel[k + 1] = vy; pVel[k + 2] = vz; pBase[k] = r; pBase[k + 1] = gg; pBase[k + 2] = b; pLife[i] = pMax[i] = life;
    }
    function burst(x, y, z, n, spd, r, gg, b, up) { if (!R) return; for (var q = 0; q < n; q++) { var a = Math.random() * 6.283, e = Math.random(); emit(x, y, z, Math.cos(a) * spd * e, up + Math.random() * spd, Math.sin(a) * spd * e, r, gg, b, 0.6 + Math.random() * 0.6); } }
    function stepParticles(dt) {
      if (!R) return;
      for (var i = 0; i < NP; i++) {
        if (pLife[i] <= 0) continue; var k = i * 3; pLife[i] -= dt;
        if (pLife[i] <= 0) { pPos[k + 1] = -100; continue; }
        pVel[k + 1] -= 9 * dt; pPos[k] += pVel[k] * dt; pPos[k + 1] += pVel[k + 1] * dt; pPos[k + 2] += pVel[k + 2] * dt;
        var f = pLife[i] / pMax[i]; pCol[k] = pBase[k] * f; pCol[k + 1] = pBase[k + 1] * f; pCol[k + 2] = pBase[k + 2] * f;
      }
      pGeo.attributes.position.needsUpdate = true; pGeo.attributes.color.needsUpdate = true;
    }
    function fin(won) { st = won ? 'win' : 'lose'; endT = 0; api.nota(won ? 660 : 130, 0.5, won ? 'triangle' : 'sawtooth', 0.08); }
    function good(n) { score += (n || 1); flash = 0.25; api.nota(988, 0.3, 'sine', 0.09); api.nota(1480, 0.35, 'sine', 0.05); if (score >= CFG.target) fin(true); }
    function prog(n) { score = Math.max(0, score + n); if (score >= CFG.target) fin(true); }
    function bad() { errs++; shake = 0.45; api.nota(90, 0.4, 'sine', 0.2); api.nota(200, 0.2, 'sawtooth', 0.05); if (errs >= CFG.maxe) fin(false); }
    function start() {
      score = 0; errs = 0; time = CFG.total; endT = 0; snap = null; shake = 0; flash = 0; input.l = input.r = false; input.ptr = 0;
      st = 'play'; G.start(); api.nota(98, 0.9, 'sawtooth', 0.05); api.nota(147, 0.9, 'sawtooth', 0.035);
    }
    function menuTap() {
      if (st === 'win') { st = 'menu'; return true; }
      if (st === 'menu' || st === 'lose') { if (ls < 2) { if (ls === 0) loadThree(); return true; } start(); return true; }
      return false;
    }
    function reset() { st = 'menu'; }
    function camShake(dt) { if (shake > 0) { shake -= dt; return (Math.random() - 0.5) * 0.5 * shake; } return 0; }

    G = (function () {
      var objs = [], slot = [0, 1, 2], seq = [0, 1, 2], k = 0, ph = 'show', pT = 0, sIdx = 0, lit = -1, swN = 0, swT = 0, P = [];
      function px(s) { return (s - 1) * 3.3; }
      function scr() { var o = []; for (var s = 0; s < 3; s++) o.push(toScr(px(s), 1.2, 0.5)); return o; }
      function begin() { ph = 'show'; sIdx = 0; pT = 0.9; lit = -1; k = 0; }
      function newRound() {
        seq = [0, 1, 2]; for (var i = 2; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = seq[i]; seq[i] = seq[j]; seq[j] = t; }
        begin();
      }
      function objAt(s) { for (var o = 0; o < 3; o++) if (slot[o] === s) return o; return -1; }
      function tap(s) {
        if (ph !== 'in') return;
        var o = objAt(s);
        if (o === seq[k]) { burst(px(s), 1.5, 0.5, 14, 2.6, 1, 0.8, 0.3, 3); api.nota(440 + k * 160, 0.2, 'triangle', 0.08); k++; if (k >= 3) { good(); if (st === 'play') newRound(); } }
        else { bad(); begin(); }
      }
      function mkObj(t) {
        var gr = new TH.Group(), m, gm = 0xe8b83a;
        if (t === 0) { m = new TH.Mesh(new TH.TorusGeometry(0.8, 0.12, 8, 20), mat(gm, { emissive: 0x000000 })); m.position.y = 0.95; gr.add(m); m = new TH.Mesh(new TH.CylinderGeometry(0.05, 0.05, 1.6, 5), mat(gm)); m.position.y = 0.95; gr.add(m); m = new TH.Mesh(new TH.CylinderGeometry(0.05, 0.05, 1.6, 5), mat(gm)); m.position.y = 0.95; m.rotation.z = Math.PI / 2; gr.add(m); }
        else if (t === 1) { m = new TH.Mesh(new TH.CylinderGeometry(0.1, 0.1, 1.8, 6), mat(gm)); m.position.set(-0.5, 0.9, 0); m.rotation.z = 0.35; gr.add(m); m = new TH.Mesh(new TH.CylinderGeometry(0.1, 0.1, 1.8, 6), mat(gm)); m.position.set(0.5, 0.9, 0); m.rotation.z = -0.35; gr.add(m); m = new TH.Mesh(new TH.BoxGeometry(1.5, 0.14, 0.4), mat(gm)); m.position.y = 1.7; gr.add(m); }
        else { m = new TH.Mesh(new TH.CylinderGeometry(0.28, 0.28, 1.7, 8), mat(gm)); m.position.y = 0.9; gr.add(m); m = new TH.Mesh(new TH.BoxGeometry(1.4, 0.16, 0.16), mat(gm)); m.position.y = 1.8; gr.add(m); m = new TH.Mesh(new TH.BoxGeometry(0.16, 0.16, 1.2), mat(gm)); m.position.y = 0.1; gr.add(m); }
        return gr;
      }
      return {
        init: function () {
          var i, m;
          m = new TH.Mesh(new TH.PlaneGeometry(50, 36), mat(0x3a2c3c)); m.rotation.x = -Math.PI / 2; m.position.set(0, -0.05, -4); scene.add(m);
          m = new TH.Mesh(new TH.BoxGeometry(11.5, 0.5, 3.0), mat(0x7a5230)); m.position.set(0, 0.3, 0.5); scene.add(m);
          for (i = 0; i < 3; i++) { m = mkObj(i); m.position.set(px(i), 0.55, 0.5); scene.add(m); objs.push(m); }
          m = new TH.Mesh(new TH.PlaneGeometry(40, 16), mat(0x241c34)); m.position.set(0, 7, -6); scene.add(m);
          m = new TH.Mesh(new TH.ConeGeometry(0.8, 2.4, 7), mat(0x6a5a48)); m.position.set(0, 1.6, -3.4); scene.add(m);
          m = new TH.Mesh(new TH.SphereGeometry(0.42, 8, 6), mat(0xe8d8b8)); m.position.set(0, 3.1, -3.4); scene.add(m);
        },
        start: function () { slot = [0, 1, 2]; newRound(); P = scr(); },
        logic: function (dt) {
          if (ph === 'show') {
            pT -= dt;
            if (pT <= 0) {
              if (lit >= 0) { lit = -1; pT = 0.3; }
              else if (sIdx < 3) { lit = seq[sIdx]; sIdx++; pT = 0.8; api.nota(300 + lit * 140, 0.4, 'sine', 0.07); }
              else { ph = 'shuf'; swN = 3 + Math.floor(score / 3); swT = 0.4; }
            }
          } else if (ph === 'shuf') {
            swT -= dt;
            if (swT <= 0) {
              if (swN > 0) {
                var a = Math.floor(Math.random() * 3), b = (a + 1 + Math.floor(Math.random() * 2)) % 3, oa = objAt(a), ob = objAt(b);
                slot[oa] = b; slot[ob] = a; swN--; swT = Math.max(0.34, 0.6 - score * 0.03);
              } else { ph = 'in'; k = 0; }
            }
          }
        },
        down: function (x, y) { if (!P.length) P = scr(); var i = nearest(P, x, y, Math.max(40, 0.16 * Math.min(api.w, api.h))); if (i >= 0) tap(i); },
        key: function (c, d) { if (!d) return; var n = { Digit1: 0, Digit2: 1, Digit3: 2 }[c]; if (n !== undefined) tap(n); },
        cam: function (sk) { var f = fit(); setCam(sk, 5 + 2.5 * (f - 1), 9 * f, 0, 1.0, 0.4); },
        anim: function (dt) {
          for (var o = 0; o < 3; o++) {
            var m = objs[o], tx = px(slot[o]), on = lit === o;
            m.position.x += (tx - m.position.x) * Math.min(1, dt * 9);
            m.position.y += ((on ? 1.4 : 0.55) - m.position.y) * Math.min(1, dt * 10);
            m.rotation.y += dt * (on ? 4 : 0.6);
          }
          this.cam(camShake(dt)); P = scr();
        },
        hud: function () {
          var W = api.w, H = api.h;
          txt(ph === 'in' ? '▶ ' + (k + 1) + '/3' : '...', W / 2, H * 0.2, 26, ph === 'in' ? '#ffe9a8' : '#c9b3f2', 'center');
          for (var s = 0; s < 3; s++) if (P[s]) txt(String(s + 1), P[s].x, P[s].y + Math.max(46, H * 0.1), 15, '#c9b3f2', 'center');
        },
        dbg: function () { return { need: ph === 'in' ? slot[seq[k]] : -1, ph: ph, pos: scr() }; }
      };
    })();

    if (HEAD) { TH = stub(); scene = stub(); camera = stub(); G.init(); }
    return {
      pausar: function () { input.l = input.r = false; input.ptr = 0; if (G.pausar) G.pausar(); },
      resize: resize,
      dbg: function () { var d = G.dbg ? G.dbg() : {}; d.st = st; d.score = score; d.errs = errs; d.time = time; d.target = CFG.target; d.maxe = CFG.maxe; d.ls = ls; d.lvl = 0; d.pend = 0; return d; },
      down: function (x, y) { if (menuTap()) return; if (st === 'play') { input.ptr = x < api.w / 2 ? -1 : 1; if (G.down) G.down(x, y); } },
      move: function (x, y, pr) { if (st === 'play' && pr) { input.ptr = x < api.w / 2 ? -1 : 1; if (G.move) G.move(x, y, pr); } },
      up: function () { input.ptr = 0; if (G.up) G.up(); },
      key: function (c, d) {
        if (c === 'ArrowLeft' || c === 'KeyA') input.l = d; else if (c === 'ArrowRight' || c === 'KeyD') input.r = d;
        else if (d && (c === 'Space' || c === 'Enter') && st !== 'play') { menuTap(); return; }
        if (st === 'play' && G.key) G.key(c, d);
      },
      update: function (dt) {
        if (dt > 0.1) dt = 0.1;
        if (st === 'play') {
          time -= dt; if (time <= 0) { time = 0; fin(false); }
          else { sceneT += dt; G.logic(dt); }
          if (R) { G.anim(dt); stepParticles(dt); }
        } else if (R && (st === 'win' || st === 'lose')) { endT += dt; if (endT < 2.5) { sceneT += dt; G.anim(dt * 0.4); stepParticles(dt); } }
        else if (st === 'win' || st === 'lose') endT += dt;
      },
      draw: function () {
        var W = api.w, H = api.h, live = R && (st === 'play' || ((st === 'win' || st === 'lose') && endT < 2.5));
        if (live || (R && st === 'menu' && ls === 2)) { R.render(scene, camera); g.drawImage(R.domElement, 0, 0, W, H); }
        else if (R && (st === 'win' || st === 'lose')) {
          if (!snap) { snap = document.createElement('canvas'); snap.width = R.domElement.width; snap.height = R.domElement.height; R.render(scene, camera); snap.getContext('2d').drawImage(R.domElement, 0, 0); }
          g.drawImage(snap, 0, 0, W, H);
        } else bg(CFG.bgA, CFG.bgB);
        if (st === 'play') {
          hud(T.h1 + ' ' + Math.floor(Math.min(score, CFG.target)) + '/' + CFG.target, T.h2 + ' ' + errs + '/' + CFG.maxe, true);
          txt(T.h3 + ' ' + Math.max(0, Math.ceil(time)), 22, 76, 13, '#c9b3f2', 'left');
          if (G.hud) G.hud();
        }
        if (st === 'menu') api.cartaz(T.titulo, [ls === 3 ? T.sem3d : T.sub], ls === 1 ? T.carregando : T.toque);
        else fim(st);
      }
    };

  }
});
