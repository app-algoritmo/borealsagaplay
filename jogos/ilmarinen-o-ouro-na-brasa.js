/* Ilmarinen — o ouro na brasa (3D, invenção). Usa Three.js local, carregado no primeiro toque. */
BTJogo.registrar({
  canvas: 'jogo-ilmarinen',
  t: {
  "pt": {
    "toque": "Toque para começar",
    "de_novo": "Toque para tentar de novo",
    "jogar": "Toque para jogar de novo",
    "titulo": "O ouro na brasa",
    "sub": "Ilmarinen forja uma noiva de ouro, e os servos sopram os foles. Doze brasas formam um círculo, e uma concha de metal o percorre sem parar. Uma das brasas brilha em laranja. Toque na tela, ou use Espaço, quando a concha estiver sobre a brasa que brilha, para pôr ouro ali. Tocar fora da brasa é erro, porque o ouro queima ou esfria. Ponha 10 pedaços de ouro antes do tempo acabar. Três erros encerram o jogo.",
    "perdeu": "O ouro se perdeu",
    "v1": "O ouro está na brasa!",
    "v2": "Na 37ª runa do Kalevala, Ilmarinen forja uma noiva de ouro e prata, com servos que sopram os foles, e a acha fria e sem vida. As doze brasas, a concha e o ritmo do jogo são invenção.",
    "h1": "Ouro",
    "h3": "Tempo",
    "carregando": "Carregando o 3D…",
    "sem3d": "Este aparelho não conseguiu mostrar gráficos 3D. Tente em outro navegador.",
    "h2": "Erros"
  },
  "en": {
    "toque": "Tap to start",
    "de_novo": "Tap to try again",
    "jogar": "Tap to play again",
    "titulo": "The gold on the embers",
    "sub": "Ilmarinen forges a bride of gold, and the servants work the bellows. Twelve embers form a circle, and a metal ladle travels around it without stopping. One of the embers glows orange. Tap the screen, or use Space, when the ladle is over the glowing ember, to put gold there. Tapping off the ember is a mistake, because the gold burns or cools. Put 10 pieces of gold on the embers before time runs out. Three mistakes end the game.",
    "perdeu": "The gold was lost",
    "v1": "The gold is on the embers!",
    "v2": "In the 37th rune of the Kalevala, Ilmarinen forges a bride of gold and silver, with servants working the bellows, and finds her cold and lifeless. The twelve embers, the ladle and the rhythm of the game are invention.",
    "h1": "Gold",
    "h3": "Time",
    "carregando": "Loading the 3D…",
    "sem3d": "This device could not show 3D graphics. Try another browser.",
    "h2": "Mistakes"
  },
  "no": {
    "toque": "Trykk for å starte",
    "de_novo": "Trykk for å prøve igjen",
    "jogar": "Trykk for å spille igjen",
    "titulo": "Gullet i glørne",
    "sub": "Ilmarinen smir en brud av gull, og tjenerne blåser i belgene. Tolv glør danner en sirkel, og en metallsleiv går rundt uten stans. Én av glørne lyser oransje. Trykk på skjermen, eller bruk mellomrom, når sleiven er over gløden som lyser, for å legge gull der. Å trykke ved siden av gløden er en feil, for gullet brenner eller kjøles. Legg 10 gullstykker i glørne før tiden er ute. Tre feil avslutter spillet.",
    "perdeu": "Gullet gikk tapt",
    "v1": "Gullet ligger i glørne!",
    "v2": "I den 37. runen i Kalevala smir Ilmarinen en brud av gull og sølv, med tjenere som blåser i belgene, og finner henne kald og livløs. De tolv glørne, sleiven og rytmen i spillet er oppdiktet.",
    "h1": "Gull",
    "h3": "Tid",
    "carregando": "Laster 3D…",
    "sem3d": "Denne enheten kunne ikke vise 3D-grafikk. Prøv en annen nettleser.",
    "h2": "Feil"
  },
  "es": {
    "toque": "Toca para empezar",
    "de_novo": "Toca para intentarlo de nuevo",
    "jogar": "Toca para jugar otra vez",
    "titulo": "El oro en la brasa",
    "sub": "Ilmarinen forja una novia de oro, y los sirvientes soplan los fuelles. Doce brasas forman un círculo, y un cazo de metal lo recorre sin parar. Una de las brasas brilla en naranja. Toca la pantalla, o usa Espacio, cuando el cazo esté sobre la brasa que brilla, para echar oro allí. Tocar fuera de la brasa es un error, porque el oro se quema o se enfría. Echa 10 pedazos de oro antes de que se acabe el tiempo. Tres errores terminan el juego.",
    "perdeu": "El oro se perdió",
    "v1": "¡El oro está en la brasa!",
    "v2": "En la runa 37 del Kalevala, Ilmarinen forja una novia de oro y plata, con sirvientes que soplan los fuelles, y la encuentra fría y sin vida. Las doce brasas, el cazo y el ritmo del juego son invención.",
    "h1": "Oro",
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
    var CFG = {"sky": 2364432, "fog": [34, 100], "hemi": [16767152, 2758672], "sun": 16756848, "sunPos": [-8, 26, 10], "cam": [0, 8, 9.5], "look": [0, 0, 0.5], "fov": 58, "fovP": 72, "target": 10, "maxe": 3, "total": 100, "bgA": "#0e2335", "bgB": "#050b12"};
    var HEAD = typeof document === 'undefined', ls = HEAD ? 2 : 0;
    var TH = null, R = null, scene = null, camera = null, sun = null, snap = null, endT = 0, sceneT = 0;
    var cvEl = HEAD ? null : document.getElementById('jogo-ilmarinen');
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
      var N = 12, A = 5.0, B = 2.6, th = 0, tg = 0, filled = [], slots = [], mk, pil, cd = 0, P = [];
      function ax(i) { return Math.cos(i * 6.283 / N) * A; }
      function az(i) { return Math.sin(i * 6.283 / N) * B; }
      function wrap(a) { while (a > Math.PI) a -= 6.283; while (a < -Math.PI) a += 6.283; return a; }
      function diff() { return wrap(th - tg * 6.283 / N); }
      function om() { return 1.7 + Math.min(score, 10) * 0.1; }
      function pick() { var f = []; for (var i = 0; i < N; i++) if (!filled[i]) f.push(i); tg = f[Math.floor(Math.random() * f.length)]; }
      function scr() { var o = []; for (var i = 0; i < N; i++) o.push(toScr(ax(i), 0.6, az(i))); return o; }
      function tap() {
        if (cd > 0) return; cd = 0.2;
        if (Math.abs(diff()) <= 0.3) { filled[tg] = true; burst(ax(tg), 0.8, az(tg), 18, 2.8, 1, 0.9, 0.5, 3); good(); if (st === 'play') pick(); }
        else bad();
      }
      return {
        init: function () {
          var i, m;
          m = new TH.Mesh(new TH.PlaneGeometry(70, 50), mat(0x3a2a24)); m.rotation.x = -Math.PI / 2; m.position.set(0, -0.05, -6); scene.add(m);
          m = new TH.Mesh(new TH.PlaneGeometry(60, 20), mat(0x1c1410)); m.rotation.x = -Math.PI / 2; m.position.set(0, -0.04, -24); scene.add(m);
          for (i = 0; i < N; i++) { m = new TH.Mesh(new TH.BoxGeometry(0.9, 0.2, 0.9), mat(0x5a4038, { emissive: 0x000000 })); m.position.set(ax(i), 0.1, az(i)); scene.add(m); slots.push(m); var s = new TH.Mesh(new TH.BoxGeometry(1.0, 0.5, 0.55), mat(0xf0c040, { emissive: 0x604808 })); s.position.set(ax(i), 0.45, az(i)); s.visible = false; scene.add(s); filled.push(false); slots[i].st = s; }
          mk = new TH.Mesh(new TH.SphereGeometry(0.4, 10, 8), mat(0xd8e8ff, { emissive: 0x405880 })); mk.position.set(A, 1.4, 0); scene.add(mk);
        },
        start: function () { for (var i = 0; i < N; i++) filled[i] = false; th = 0; cd = 0; pick(); P = scr(); },
        logic: function (dt) { if (cd > 0) cd -= dt; th += om() * dt; if (th > 6.283) th -= 6.283; },
        down: function () { tap(); },
        key: function (c, d) { if (d && c === 'Space') tap(); },
        cam: function (sk) { var f = fit() > 1 ? 1.65 : 1; setCam(sk, 8 + 3 * (f - 1), 9.5 * f, 0, 0, 0.5); },
        anim: function (dt) {
          mk.position.set(Math.cos(th) * A, 1.4 + Math.sin(sceneT * 8) * 0.1, Math.sin(th) * B);
          for (var i = 0; i < N; i++) { slots[i].st.visible = filled[i]; var on = i === tg && !filled[i]; slots[i].material.emissive.setHex(on ? 0xc84a10 : 0x000000); slots[i].material.color.setHex(on ? 0xff9a30 : 0x5a4038); slots[i].scale.y = on ? 1 + Math.sin(sceneT * 10) * 0.4 : 1; }
          this.cam(camShake(dt)); P = scr();
        },
        dbg: function () { return { df: diff(), pos: scr() }; }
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
