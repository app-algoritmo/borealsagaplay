/* Álfheimr — luz e sombra (3D, invenção). Usa Three.js local, carregado no primeiro toque. */
BTJogo.registrar({
  canvas: 'jogo-alfheim',
  t: {
  "pt": {
    "toque": "Toque para começar",
    "de_novo": "Toque para tentar de novo",
    "jogar": "Toque para jogar de novo",
    "titulo": "Luz e sombra",
    "sub": "Os elfos chegam um a um pela trilha. Os claros pertencem a Álfheimr: toque do lado esquerdo da tela, ou aperte a seta para a esquerda, para mandá-los ao alto. Os escuros vivem sob a terra: toque do lado direito, ou aperte a seta para a direita, para mandá-los ao subsolo. Cada elfo precisa de resposta antes de chegar até você. Envie 14 elfos ao lugar certo antes do tempo acabar. Três erros, ou elfos que passem sem resposta, encerram o jogo.",
    "perdeu": "Os elfos se perderam",
    "v1": "Cada elfo no seu lugar!",
    "v2": "Na Edda em Prosa, Snorri diz que os elfos claros vivem em Álfheimr e os escuros vivem sob a terra, mais negros que piche. A trilha e a triagem são invenção.",
    "h1": "Elfos",
    "h3": "Tempo",
    "carregando": "Carregando o 3D…",
    "sem3d": "Este aparelho não conseguiu mostrar gráficos 3D. Tente em outro navegador.",
    "h2": "Erros"
  },
  "en": {
    "toque": "Tap to start",
    "de_novo": "Tap to try again",
    "jogar": "Tap to play again",
    "titulo": "Light and shadow",
    "sub": "The elves come one by one along the path. The light ones belong to Álfheimr: tap the left side of the screen, or press the left arrow, to send them up. The dark ones live under the earth: tap the right side, or press the right arrow, to send them below. Each elf needs an answer before it reaches you. Send 14 elves to the right place before time runs out. Three mistakes, or elves that pass unanswered, end the game.",
    "perdeu": "The elves lost their way",
    "v1": "Every elf in its place!",
    "v2": "In the Prose Edda, Snorri says the light elves live in Álfheimr and the dark elves live down in the earth, blacker than pitch. The path and the sorting are invented.",
    "h1": "Elves",
    "h3": "Time",
    "carregando": "Loading the 3D…",
    "sem3d": "This device could not show 3D graphics. Try another browser.",
    "h2": "Mistakes"
  },
  "no": {
    "toque": "Trykk for å starte",
    "de_novo": "Trykk for å prøve igjen",
    "jogar": "Trykk for å spille igjen",
    "titulo": "Lys og skygge",
    "sub": "Alvene kommer én etter én langs stien. De lyse hører til i Álfheimr: trykk på venstre side av skjermen, eller trykk venstrepila, for å sende dem opp. De mørke bor under jorda: trykk på høyre side, eller trykk høyrepila, for å sende dem ned. Hver alv må få svar før den kommer fram til deg. Send 14 alver til rett sted før tiden er ute. Tre feil, eller alver som kommer forbi uten svar, avslutter spillet.",
    "perdeu": "Alvene gikk seg vill",
    "v1": "Hver alv på sin plass!",
    "v2": "I Den yngre Edda sier Snorre at de lyse alvene bor i Álfheimr og de mørke alvene bor nede i jorda, svartere enn bek. Stien og sorteringen er oppfunnet.",
    "h1": "Alver",
    "h3": "Tid",
    "carregando": "Laster 3D…",
    "sem3d": "Denne enheten kunne ikke vise 3D-grafikk. Prøv en annen nettleser.",
    "h2": "Feil"
  },
  "es": {
    "toque": "Toca para empezar",
    "de_novo": "Toca para intentarlo de nuevo",
    "jogar": "Toca para jugar otra vez",
    "titulo": "Luz y sombra",
    "sub": "Los elfos llegan uno a uno por el sendero. Los claros pertenecen a Álfheimr: toca el lado izquierdo de la pantalla, o pulsa la flecha izquierda, para mandarlos arriba. Los oscuros viven bajo la tierra: toca el lado derecho, o pulsa la flecha derecha, para mandarlos al subsuelo. Cada elfo necesita respuesta antes de llegar hasta ti. Envía 14 elfos al lugar correcto antes de que se acabe el tiempo. Tres errores, o elfos que pasen sin respuesta, terminan el juego.",
    "perdeu": "Los elfos se perdieron",
    "v1": "¡Cada elfo en su lugar!",
    "v2": "En la Edda en prosa, Snorri dice que los elfos claros viven en Álfheimr y los oscuros viven bajo la tierra, más negros que la pez. El sendero y la clasificación son invención.",
    "h1": "Elfos",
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
    var CFG = {"sky": 1450042, "fog": [30, 90], "hemi": [11056352, 1841200], "sun": 16772800, "sunPos": [-10, 30, 20], "cam": [0, 5, 9], "look": [0, 1.6, -4], "fov": 58, "fovP": 72, "target": 14, "maxe": 3, "total": 100, "bgA": "#0e2335", "bgB": "#050b12"};
    var HEAD = typeof document === 'undefined', ls = HEAD ? 2 : 0;
    var TH = null, R = null, scene = null, camera = null, sun = null, snap = null, endT = 0, sceneT = 0;
    var cvEl = HEAD ? null : document.getElementById('jogo-alfheim');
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
      var cur = null, gap = 0.8, prev = '', gate, pit, glow;
      function mkElf(kind) {
        var g0 = new TH.Group(), light = kind === 'L';
        var b = new TH.Mesh(new TH.ConeGeometry(0.55, 1.6, 7), mat(light ? 0xfff0b0 : 0x1d1630, { emissive: light ? 0x6a5a20 : 0x2a1450 })); b.position.y = 0.9; g0.add(b);
        var h = new TH.Mesh(new TH.SphereGeometry(0.34, 8, 6), mat(light ? 0xfff8d8 : 0x2e2448, { emissive: light ? 0x6a5a20 : 0x3a1a60 })); h.position.y = 1.9; g0.add(h);
        for (var s = -1; s <= 1; s += 2) { var e = new TH.Mesh(new TH.ConeGeometry(0.12, 0.5, 4), mat(light ? 0xfff8d8 : 0x2e2448)); e.position.set(s * 0.38, 2.0, 0); e.rotation.z = -s * 1.1; g0.add(e); }
        return g0;
      }
      function answer(side) {
        if (!cur || cur.st !== 'walk') return;
        var right = (side < 0) === (cur.kind === 'L');
        cur.st = 'go'; cur.dir = side; cur.t = 0;
        if (right) { burst(cur.dir * 2, 2, cur.z, 18, 3.5, cur.kind === 'L' ? 1 : 0.6, cur.kind === 'L' ? 0.9 : 0.3, cur.kind === 'L' ? 0.4 : 0.9, 3); good(); } else bad();
      }
      return {
        init: function () {
          var i, m;
          m = new TH.Mesh(new TH.PlaneGeometry(100, 70), mat(0x1f3322)); m.rotation.x = -Math.PI / 2; m.position.set(0, -0.05, -20); scene.add(m);
          m = new TH.Mesh(new TH.BoxGeometry(3.2, 0.1, 40), mat(0x6b5a3c)); m.position.set(0, 0.0, -14); scene.add(m);
          for (i = 0; i < 12; i++) { m = new TH.Mesh(new TH.ConeGeometry(2.2, 7 + (i % 3) * 2, 6), mat(0x1c4030)); m.position.set((i % 2 ? 1 : -1) * (8 + (i % 4) * 3), 3.4, -8 - i * 3); scene.add(m); }
          gate = new TH.Group();
          for (var s = -1; s <= 1; s += 2) { var p = new TH.Mesh(new TH.CylinderGeometry(0.3, 0.3, 4.4, 6), mat(0xfff0b0, { emissive: 0x806a20 })); p.position.set(s * 1.4, 2.2, 0); gate.add(p); }
          var arc = new TH.Mesh(new TH.TorusGeometry(1.4, 0.26, 6, 12, Math.PI), mat(0xfff0b0, { emissive: 0x806a20 })); arc.position.y = 4.3; gate.add(arc);
          gate.position.set(-4.4, 0, -1); scene.add(gate);
          glow = new TH.Mesh(new TH.SphereGeometry(1.1, 10, 8), new TH.MeshBasicMaterial({ color: 0xffe9a0, transparent: true, opacity: 0.55 })); glow.position.set(-4.4, 4.8, -1); scene.add(glow);
          pit = new TH.Mesh(new TH.CylinderGeometry(2.0, 1.6, 0.4, 14), mat(0x08040f)); pit.position.set(4.4, 0.05, -1); scene.add(pit);
          m = new TH.Mesh(new TH.TorusGeometry(2.0, 0.2, 6, 14), mat(0x4a2a7a, { emissive: 0x2a1060 })); m.rotation.x = Math.PI / 2; m.position.set(4.4, 0.2, -1); scene.add(m);
        },
        start: function () { if (cur) { scene.remove(cur.m); cur = null; } gap = 0.8; prev = ''; },
        logic: function (dt) {
          if (cur) {
            if (cur.st === 'walk') { cur.z += (4.4 + Math.min(score, 14) * 0.3) * dt; if (cur.z >= 1.2) { scene.remove(cur.m); cur = null; gap = 0.7; bad(); } }
            else { cur.t += dt; if (cur.t > 0.5) { scene.remove(cur.m); cur = null; gap = 0.55; } }
          } else {
            gap -= dt;
            if (gap <= 0) {
              var k = Math.random() < 0.5 ? 'L' : 'D'; if (k === prev && Math.random() < 0.45) k = k === 'L' ? 'D' : 'L'; prev = k;
              cur = { kind: k, z: -15, st: 'walk', t: 0, dir: 0, m: mkElf(k) }; cur.m.position.set(0, 0, -15); scene.add(cur.m);
            }
          }
        },
        down: function (x) { answer(x < api.w / 2 ? -1 : 1); },
        key: function (c, d) { if (!d) return; if (c === 'ArrowLeft' || c === 'KeyA') answer(-1); else if (c === 'ArrowRight' || c === 'KeyD') answer(1); },
        cam: function (sk) { var f = fit(); setCam(sk, 5 + 2 * (f - 1), 9 * f, 0, 1.6, -4); },
        anim: function (dt) {
          if (cur) {
            if (cur.st === 'walk') { cur.m.position.set(0, 0.15 + Math.abs(Math.sin(sceneT * 8)) * 0.15, cur.z); }
            else { var k = Math.min(1, cur.t / 0.5); cur.m.position.set(cur.dir * 4.4 * k, cur.dir < 0 ? 4.2 * k : -1.2 * k, cur.z + (-1 - cur.z) * k); cur.m.scale.setScalar(1 - 0.5 * k); }
          }
          glow.scale.setScalar(1 + Math.sin(sceneT * 3) * 0.12);
          this.cam(camShake(dt));
        },
        dbg: function () { return { kind: cur && cur.st === 'walk' ? cur.kind : '', pos: [{ x: api.w * 0.25, y: api.h * 0.5 }, { x: api.w * 0.75, y: api.h * 0.5 }] }; }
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
