/* Porta do Clube: os botoes 3D/AR (cubo) e VR (oculos) so abrem para membros do Clube (inclui os dias gratis).
   Porta de cortesia no navegador: leva quem nao e membro ao Clube. */
(function () {
  var tag = document.querySelector('script[data-api][data-lang]');
  var API = tag ? tag.getAttribute('data-api') : '', L = tag ? tag.getAttribute('data-lang') : 'en';
  var TX = {
    pt: { t: 'Recurso do Clube Boreal', p: 'Divirta-se com imagens 3D, realidade aumentada ou modo VR no Clube Boreal Saga Play. Crie a sua conta e experimente 7 dias gr\u00e1tis.', b: 'Conhecer o Clube', f: 'Agora n\u00e3o', u: '/pt/clube/' },
    en: { t: 'Boreal Club feature', p: 'Have fun with 3D images, augmented reality or VR mode in the Boreal Saga Play Club. Create your account and try it free for 7 days.', b: 'See the Club', f: 'Not now', u: '/club/' },
    no: { t: 'Funksjon i Boreal-klubben', p: 'Ha det g\u00f8y med 3D-bilder, utvidet virkelighet eller VR-modus i Boreal Saga Play-klubben. Opprett konto og pr\u00f8v gratis i 7 dager.', b: 'Se klubben', f: 'Ikke n\u00e5', u: '/no/klubb/' },
    es: { t: 'Funci\u00f3n del Club Boreal', p: 'Divi\u00e9rtase con im\u00e1genes 3D, realidad aumentada o modo VR en el Club Boreal Saga Play. Cree su cuenta y pru\u00e9belo 7 d\u00edas gratis.', b: 'Conocer el Club', f: 'Ahora no', u: '/es/club/' }
  }[L] || null;
  if (!TX) TX = { t: 'Boreal Club feature', p: 'Have fun with 3D images, augmented reality or VR mode in the Boreal Saga Play Club. Create your account and try it free for 7 days.', b: 'See the Club', f: 'Not now', u: '/club/' };

  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function acesso() {
    var c = null, ch = null;
    try { c = JSON.parse(ls('bt_alb_conta') || 'null'); ch = JSON.parse(ls('bt_clube') || 'null'); } catch (e) {}
    if (!c || !c.s || !API) return Promise.resolve(false);
    if (ch && ch.m && Date.now() - ch.t < 6e5) return Promise.resolve(true);
    var f = new URLSearchParams(); f.set('acao', 'clube_estado'); f.set('sessao', c.s);
    return fetch(API + '/album.php', { method: 'POST', body: f }).then(function (r) { return r.json(); }).then(function (r) {
      try { if (r && r.membro) localStorage.setItem('bt_clube', JSON.stringify({ m: 1, t: Date.now() })); else localStorage.removeItem('bt_clube'); } catch (e) {}
      return !!(r && r.membro);
    }).catch(function () { return false; });
  }

  function estilo() {
    if (document.getElementById('portao-css')) return;
    var s = document.createElement('style'); s.id = 'portao-css';
    s.textContent = '.portao{position:fixed;inset:0;z-index:400;background:rgba(10,8,6,.78);display:flex;align-items:center;justify-content:center;padding:16px}' +
      '.portao-c{max-width:420px;width:100%;background:#fbf3df;color:#2a1a10;border-radius:14px;padding:26px 24px 22px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.5);border:2px solid #e5b64a}' +
      '.portao-c h2{margin:0 0 10px;font-size:22px;line-height:1.2}.portao-c p{margin:0 0 20px;font-size:16px;line-height:1.5}' +
      '.portao-b{display:block;width:100%;padding:13px 18px;border-radius:10px;border:0;background:#8a2a1b;color:#fff;font-weight:800;font-size:16px;text-decoration:none;cursor:pointer;box-sizing:border-box}' +
      '.portao-f{display:block;width:100%;margin-top:10px;padding:10px;border:0;background:transparent;color:#5a4636;font-size:15px;cursor:pointer}';
    document.head.appendChild(s);
  }
  function mostrar(origem) {
    estilo();
    var box = document.createElement('div'); box.className = 'portao'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    var c = document.createElement('div'); c.className = 'portao-c';
    var h = document.createElement('h2'); h.textContent = TX.t;
    var p = document.createElement('p'); p.textContent = TX.p;
    var a = document.createElement('a'); a.className = 'portao-b'; a.href = TX.u; a.textContent = TX.b;
    var f = document.createElement('button'); f.type = 'button'; f.className = 'portao-f'; f.textContent = TX.f;
    c.appendChild(h); c.appendChild(p); c.appendChild(a); c.appendChild(f); box.appendChild(c);
    function fechar() { document.removeEventListener('keydown', k); box.remove(); if (origem && origem.focus) origem.focus(); }
    function k(e) { if (e.key === 'Escape') fechar(); }
    f.onclick = fechar; box.onclick = function (e) { if (e.target === box) fechar(); }; document.addEventListener('keydown', k);
    document.body.appendChild(box); a.focus();
  }

  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('.btn-3d, .btn-vr') : null; if (!el) return;
    if (el._ok) { el._ok = false; return; }
    e.preventDefault(); e.stopImmediatePropagation();
    acesso().then(function (ok) {
      if (!ok) { mostrar(el); return; }
      if (el.tagName === 'A') { location.href = el.href; return; }
      el._ok = true; el.click();
    });
  }, true);
})();
