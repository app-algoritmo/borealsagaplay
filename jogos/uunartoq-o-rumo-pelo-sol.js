/* Uunartoq — o rumo pelo sol (3D, invenção). Usa Three.js local, carregado no primeiro toque. */
BTJogo.registrar({
  canvas: 'jogo-uunartoq',
  t: {
  "pt": {
    "toque": "Toque para começar",
    "de_novo": "Toque para tentar de novo",
    "jogar": "Toque para jogar de novo",
    "titulo": "O rumo pelo sol",
    "sub": "A sombra do disco mostra para onde o navio aponta. Mantenha a sombra sobre a marca do norte. Segure o lado esquerdo ou o direito da tela, ou use as setas, A e D, para corrigir o rumo. Fique no rumo certo por 40 segundos antes do tempo acabar. Se a sombra sair longe demais da marca, é um erro. Três erros encerram o jogo.",
    "perdeu": "O navio perdeu o rumo",
    "v1": "Rumo mantido!",
    "v2": "Em Uunartoq, na Groenlândia, achou-se o fragmento de um disco de madeira que, segundo uma hipótese, era uma bússola de sol. O jogo é invenção.",
    "h1": "Rumo",
    "h3": "Tempo",
    "carregando": "Carregando o 3D…",
    "sem3d": "Este aparelho não conseguiu mostrar gráficos 3D. Tente em outro navegador.",
    "h2": "Erros"
  },
  "en": {
    "toque": "Tap to start",
    "de_novo": "Tap to try again",
    "jogar": "Tap to play again",
    "titulo": "Course by the sun",
    "sub": "The shadow of the disc shows where the ship points. Keep the shadow on the north mark. Hold the left or the right side of the screen, or use the arrow keys, A and D, to correct the course. Stay on course for 40 seconds before time runs out. If the shadow strays too far from the mark, it is a mistake. Three mistakes end the game.",
    "perdeu": "The ship lost its course",
    "v1": "Course held!",
    "v2": "At Uunartoq, in Greenland, a fragment of a wooden disc was found that, according to one hypothesis, was a sun compass. The game is invented.",
    "h1": "Course",
    "h3": "Time",
    "carregando": "Loading the 3D…",
    "sem3d": "This device could not show 3D graphics. Try another browser.",
    "h2": "Mistakes"
  },
  "no": {
    "toque": "Trykk for å starte",
    "de_novo": "Trykk for å prøve igjen",
    "jogar": "Trykk for å spille igjen",
    "titulo": "Kursen etter sola",
    "sub": "Skyggen fra skiven viser hvor skipet peker. Hold skyggen på nordmerket. Hold på venstre eller høyre side av skjermen, eller bruk piltastene, A og D, for å rette kursen. Hold kursen i 40 sekunder før tiden er ute. Hvis skyggen kommer for langt unna merket, er det en feil. Tre feil avslutter spillet.",
    "perdeu": "Skipet mistet kursen",
    "v1": "Kursen holdt!",
    "v2": "På Uunartoq på Grønland ble det funnet et fragment av en treskive som, ifølge en hypotese, var et solkompass. Spillet er oppfunnet.",
    "h1": "Kurs",
    "h3": "Tid",
    "carregando": "Laster 3D…",
    "sem3d": "Denne enheten kunne ikke vise 3D-grafikk. Prøv en annen nettleser.",
    "h2": "Feil"
  },
  "es": {
    "toque": "Toca para empezar",
    "de_novo": "Toca para intentarlo de nuevo",
    "jogar": "Toca para jugar otra vez",
    "titulo": "El rumbo por el sol",
    "sub": "La sombra del disco muestra hacia dónde apunta el barco. Mantén la sombra sobre la marca del norte. Mantén pulsado el lado izquierdo o el derecho de la pantalla, o usa las flechas, A y D, para corregir el rumbo. Quédate en el rumbo correcto durante 40 segundos antes de que se acabe el tiempo. Si la sombra se aleja demasiado de la marca, es un error. Tres errores terminan el juego.",
    "perdeu": "El barco perdió el rumbo",
    "v1": "¡Rumbo mantenido!",
    "v2": "En Uunartoq, en Groenlandia, se halló el fragmento de un disco de madera que, según una hipótesis, era una brújula solar. El juego es invención.",
    "h1": "Rumbo",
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
    var CFG = {"sky": 991798, "fog": [40, 100], "hemi": [12637416, 1844272], "sun": 16773328, "sunPos": [10, 40, 10], "cam": [0, 11, 6.5], "look": [0, 0, 0.4], "fov": 58, "fovP": 72, "target": 40, "maxe": 3, "total": 100, "bgA": "#0e2335", "bgB": "#050b12"};
    var HEAD = typeof document === 'undefined', ls = HEAD ? 2 : 0;
    var TH = null, R = null, scene = null, camera = null, sun = null, snap = null, endT = 0, sceneT = 0;
    var cvEl = HEAD ? null : document.getElementById('jogo-uunartoq');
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
      camera.aspect = W / H; camera.fov = W / H < 0.8 ? (CFG.fovP || 72) : (CFG.fov || 58); camera.updateProjectionMatrix(); snap = null;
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
      var dev = 0, vel = 0, p1 = 0, p2 = 0, inv = 0, tt = 0, pv, sh, ln = [], grn;
      return {
        init: function () {
          var i, m;
          m = new TH.Mesh(new TH.PlaneGeometry(80, 60), mat(0x173f5e, { shininess: 60 })); m.rotation.x = -Math.PI / 2; m.position.y = -0.4; scene.add(m);
          m = new TH.Mesh(new TH.CylinderGeometry(4.2, 4.2, 0.5, 48), mat(0xc9a56a)); m.position.y = 0; scene.add(m);
          m = new TH.Mesh(new TH.CylinderGeometry(3.4, 3.4, 0.56, 48), mat(0xb08f56)); m.position.y = 0; scene.add(m);
          for (i = 0; i < 32; i++) { var a = i / 32 * Math.PI * 2, nm = new TH.Mesh(new TH.BoxGeometry(i % 8 === 0 ? 0.26 : 0.14, 0.1, i % 8 === 0 ? 0.8 : 0.5), mat(0x3a2a14)); nm.position.set(Math.sin(a) * 3.85, 0.3, -Math.cos(a) * 3.85); nm.rotation.y = a; scene.add(nm); }
          m = new TH.Mesh(new TH.ConeGeometry(0.34, 0.8, 3), mat(0xb3382c)); m.position.set(0, 0.45, -4.9); m.rotation.x = -Math.PI / 2; scene.add(m);
          for (i = -1; i <= 1; i += 2) { var a2 = i * 12 * Math.PI / 180, lm = new TH.Mesh(new TH.BoxGeometry(0.1, 0.06, 3.2), mat(0x3aa85a, { emissive: 0x1a6a30 })); lm.position.set(Math.sin(a2) * 2.2, 0.34, -Math.cos(a2) * 2.2); lm.rotation.y = a2; scene.add(lm); }
          sh = new TH.Group(); var sm = new TH.Mesh(new TH.BoxGeometry(0.22, 0.08, 3.4), mat(0x2a2218, { emissive: 0x201810 })); sm.position.z = -1.7; sm.position.y = 0.34; sh.add(sm); scene.add(sh); pv = sm;
          m = new TH.Mesh(new TH.CylinderGeometry(0.16, 0.16, 1.5, 8), mat(0x6a4a24)); m.position.y = 0.9; scene.add(m);
          m = new TH.Mesh(new TH.SphereGeometry(0.22, 8, 6), mat(0xffe08a, { emissive: 0xa08030 })); m.position.y = 1.75; scene.add(m);
        },
        start: function () { dev = rndr(-9, 9); vel = 0; p1 = rndr(0, 6.28); p2 = rndr(0, 6.28); inv = 0; tt = 0; },
        logic: function (dt) {
          tt += dt; var dir = (input.r || input.ptr > 0 ? 1 : 0) - (input.l || input.ptr < 0 ? 1 : 0);
          var wind = 24 * Math.sin(0.8 * tt + p1) + 14 * Math.sin(2.1 * tt + p2);
          vel += (wind + dir * 75) * dt; vel *= Math.exp(-0.5 * dt); dev += vel * dt;
          if (inv > 0) inv -= dt;
          if (Math.abs(dev) < 12) prog(dt);
          if (Math.abs(dev) > 38 && inv <= 0) { burst(0, 1, 0, 24, 4, 0.9, 0.5, 0.3, 3); bad(); dev = 0; vel = 0; inv = 1.2; }
        },
        anim: function (dt) {
          sh.rotation.y = -dev * Math.PI / 180; pv.material.color.setHex(Math.abs(dev) < 12 ? 0x1c4a2a : Math.abs(dev) < 26 ? 0x4a3a1c : 0x6a1c1c);
          var sk = camShake(dt); setCam(sk, 11, 6.5, 0, 0, 0.4);
        },
        dbg: function () { return { dev: dev, vel: vel, pos: [{ x: 100, y: 200 }, { x: api.w - 100, y: 200 }] }; }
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
