/* Som ambiente do Boreal Saga Play: vento e um zumbido grave, sintetizados no aparelho (sem arquivo de áudio).
   Começa desligado. Quem liga, fica ligado nas próximas páginas (depois do primeiro toque na tela). */
(function () {
  'use strict';
  if (window.BTAmb || document.querySelector('canvas')) return;
  window.BTAmb = 1;
  var P = location.pathname, L = P.indexOf('/pt/') === 0 ? 'pt' : P.indexOf('/no/') === 0 ? 'no' : P.indexOf('/es/') === 0 ? 'es' : 'en';
  var R = { pt: 'Som ambiente (vento do norte)', en: 'Ambient sound (northern wind)', no: 'Omgivelseslyd (nordavind)', es: 'Sonido ambiente (viento del norte)' }[L];
  var KEY = 'bt_amb', ctx = null, mestre = null, on = false;
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  var st = document.createElement('style');
  st.textContent = '.amb-bt{position:fixed;left:14px;bottom:14px;z-index:2147482000;width:44px;height:44px;border-radius:50%;border:2px solid #f5a800;background:#2a1a55;color:#fff;font-size:20px;line-height:1;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.4);opacity:.85}.amb-bt:hover{opacity:1}.amb-bt[aria-pressed=true]{background:#d4208f}';
  document.head.appendChild(st);
  var bt = document.createElement('button'); bt.type = 'button'; bt.className = 'amb-bt'; bt.setAttribute('aria-label', R); bt.title = R; bt.setAttribute('aria-pressed', 'false'); bt.textContent = '🌬️';
  function montar() {
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    ctx = new AC(); mestre = ctx.createGain(); mestre.gain.value = 0; mestre.connect(ctx.destination);
    var n = ctx.sampleRate * 4, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), u = 0;
    for (var i = 0; i < n; i++) { var w = Math.random() * 2 - 1; u = (u + 0.02 * w) / 1.02; d[i] = u * 3.2; }
    var ruido = ctx.createBufferSource(); ruido.buffer = b; ruido.loop = true;
    var f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520; f.Q.value = 0.7;
    var g = ctx.createGain(); g.gain.value = 0.55;
    var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.09; lg.gain.value = 0.25; lfo.connect(lg); lg.connect(g.gain);
    var lf2 = ctx.createOscillator(), lg2 = ctx.createGain(); lf2.frequency.value = 0.05; lg2.gain.value = 260; lf2.connect(lg2); lg2.connect(f.frequency);
    ruido.connect(f); f.connect(g); g.connect(mestre);
    [55, 82.4].forEach(function (fr, k) { var o = ctx.createOscillator(), og = ctx.createGain(); o.type = 'sine'; o.frequency.value = fr; og.gain.value = k ? 0.012 : 0.02; o.connect(og); og.connect(mestre); o.start(); });
    ruido.start(); lfo.start(); lf2.start(); return true;
  }
  function ligar(v) {
    on = v; bt.setAttribute('aria-pressed', v ? 'true' : 'false'); set(v ? '1' : '0');
    if (v) { if (!ctx && !montar()) return; ctx.resume && ctx.resume(); mestre.gain.cancelScheduledValues(ctx.currentTime); mestre.gain.setTargetAtTime(0.5, ctx.currentTime, 1.2); }
    else if (ctx) { mestre.gain.setTargetAtTime(0, ctx.currentTime, 0.4); setTimeout(function () { if (!on && ctx && ctx.suspend) ctx.suspend(); }, 1500); }
  }
  bt.onclick = function () { ligar(!on); };
  document.body.appendChild(bt);
  document.addEventListener('visibilitychange', function () { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (on) ctx.resume(); });
  if (get() === '1') { bt.setAttribute('aria-pressed', 'true'); var primeiro = function () { document.removeEventListener('pointerdown', primeiro); document.removeEventListener('keydown', primeiro); if (get() === '1') ligar(true); }; document.addEventListener('pointerdown', primeiro); document.addEventListener('keydown', primeiro); }
})();
