/* Ratatoskr, o esquilo assistente do Boreal Saga Play.
   Uso: <script src="/g/chat.js" defer data-api="..." data-lang="pt" data-planos="/pt/planos/"></script>
   As respostas entram como texto puro (textContent), nunca como HTML. */
(function () {
  'use strict';
  if (window.__btChat) return; window.__btChat = true;
  var sc = document.currentScript;
  var API = ((sc && sc.getAttribute('data-api')) || '').replace(/\/$/, '');
  var L = (sc && sc.getAttribute('data-lang')) || 'pt';
  var PLANOS = (sc && sc.getAttribute('data-planos')) || '';
  if (!API) return;
  var SK = 'bt_alb_conta', HK = 'bt-chat-' + L;

  var T = {
    pt: { abrir: 'Pergunte ao Ratatoskr', titulo: 'Ratatoskr', sub: 'O esquilo de Yggdrasil', fechar: 'Fechar', enviar: 'Enviar', novo: 'Nova conversa',
      plac: 'Escreva a sua pergunta …', oi: 'Oi! Eu sou o Ratatoskr, o esquilo que corre pela árvore Yggdrasil. Pergunte sobre as histórias, os mitos e a Era Viking do site!',
      sug: ['Quais histórias falam de Thor?', 'O que é o Clube Boreal?', 'Como faço o meu retrato viking?'],
      info: 'Assistente virtual do site. Pode errar. Não escreva dados pessoais.', pens: 'Procurando nas histórias …',
      resta: 'Perguntas de hoje: {r} de {l}', fim: 'Você usou as {l} perguntas de hoje. Membros do Clube Boreal têm até 100 por dia.', fimm: 'Você usou as perguntas de hoje. Volte amanhã!',
      clube: 'Conhecer o Clube', ler: 'Leia também', erro: 'Desculpe, algo deu errado. Tente de novo daqui a pouco.', off: 'O Ratatoskr está descansando agora. Tente mais tarde.', global: 'O Ratatoskr recebeu muitas perguntas hoje. Volte amanhã!' },
    en: { abrir: 'Ask Ratatoskr', titulo: 'Ratatoskr', sub: 'The squirrel of Yggdrasil', fechar: 'Close', enviar: 'Send', novo: 'New chat',
      plac: 'Type your question …', oi: 'Hi! I am Ratatoskr, the squirrel who runs up and down the tree Yggdrasil. Ask about the stories, myths and Viking Age on this site!',
      sug: ['Which stories are about Thor?', 'What is the Boreal Club?', 'How do I make my Viking portrait?'],
      info: 'Virtual assistant of the site. It can make mistakes. Do not type personal data.', pens: 'Searching the stories …',
      resta: 'Questions today: {r} of {l}', fim: 'You have used your {l} questions for today. Boreal Club members get up to 100 a day.', fimm: 'You have used today\'s questions. Come back tomorrow!',
      clube: 'Discover the Club', ler: 'Read also', erro: 'Sorry, something went wrong. Please try again in a moment.', off: 'Ratatoskr is resting right now. Try again later.', global: 'Ratatoskr got a lot of questions today. Come back tomorrow!' },
    no: { abrir: 'Spør Ratatoskr', titulo: 'Ratatoskr', sub: 'Ekornet i Yggdrasil', fechar: 'Lukk', enviar: 'Send', novo: 'Ny samtale',
      plac: 'Skriv spørsmålet ditt …', oi: 'Hei! Jeg er Ratatoskr, ekornet som løper opp og ned verdenstreet Yggdrasil. Spør om historiene, mytene og vikingtiden på nettstedet!',
      sug: ['Hvilke historier handler om Thor?', 'Hva er Boreal-klubben?', 'Hvordan lager jeg vikingportrettet mitt?'],
      info: 'Virtuell assistent for nettstedet. Den kan ta feil. Ikke skriv personopplysninger.', pens: 'Leter i historiene …',
      resta: 'Spørsmål i dag: {r} av {l}', fim: 'Du har brukt de {l} spørsmålene dine i dag. Medlemmer av Boreal-klubben får opptil 100 om dagen.', fimm: 'Du har brukt dagens spørsmål. Kom tilbake i morgen!',
      clube: 'Bli kjent med klubben', ler: 'Les også', erro: 'Beklager, noe gikk galt. Prøv igjen om litt.', off: 'Ratatoskr hviler akkurat nå. Prøv igjen senere.', global: 'Ratatoskr har fått mange spørsmål i dag. Kom tilbake i morgen!' },
    es: { abrir: 'Pregunta a Ratatoskr', titulo: 'Ratatoskr', sub: 'La ardilla de Yggdrasil', fechar: 'Cerrar', enviar: 'Enviar', novo: 'Nueva conversación',
      plac: 'Escribe tu pregunta …', oi: '¡Hola! Soy Ratatoskr, la ardilla que corre por el árbol Yggdrasil. ¡Pregunta por las historias, los mitos y la Era Vikinga del sitio!',
      sug: ['¿Qué historias hablan de Thor?', '¿Qué es el Club Boreal?', '¿Cómo hago mi retrato vikingo?'],
      info: 'Asistente virtual del sitio. Puede equivocarse. No escribas datos personales.', pens: 'Buscando en las historias …',
      resta: 'Preguntas de hoy: {r} de {l}', fim: 'Has usado tus {l} preguntas de hoy. Los miembros del Club Boreal tienen hasta 100 al día.', fimm: 'Has usado las preguntas de hoy. ¡Vuelve mañana!',
      clube: 'Conocer el Club', ler: 'Lee también', erro: 'Perdona, algo salió mal. Inténtalo de nuevo en un momento.', off: 'Ratatoskr está descansando ahora. Inténtalo más tarde.', global: 'Ratatoskr ha recibido muchas preguntas hoy. ¡Vuelve mañana!' }
  };
  var X = T[L] || T.pt;

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ssGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function ssSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function ssDel(k) { try { sessionStorage.removeItem(k); } catch (e) {} }
  function sessao() { try { var c = JSON.parse(lsGet(SK) || 'null'); return c && c.s ? c.s : ''; } catch (e) { return ''; } }

  var css = '.rtk,.rtk *{box-sizing:border-box}'
    + '.rtk-bt{position:fixed;right:16px;bottom:16px;z-index:9000;display:flex;align-items:center;gap:8px;border:0;cursor:pointer;padding:6px 16px 6px 8px;border-radius:999px;font:700 15px/1.1 system-ui,sans-serif;color:#fff;background:linear-gradient(135deg,#8b2fc9,#d63c8e 55%,#f5a800);box-shadow:0 6px 18px rgba(80,20,120,.35)}'
    + '.rtk-bt:hover{filter:brightness(1.08)}.rtk-bt svg{width:44px;height:44px;flex:none}.rtk-bt span{max-width:150px;text-align:left}'
    + '@media(max-width:560px){.rtk-bt span{display:none}.rtk-bt{padding:4px}}'
    + '.rtk-w{position:fixed;right:16px;bottom:16px;z-index:9001;width:min(380px,calc(100vw - 24px));height:min(560px,calc(100vh - 32px));display:flex;flex-direction:column;border-radius:18px;overflow:hidden;background:#fffaf0;color:#2a1a3a;font:15px/1.45 system-ui,sans-serif;box-shadow:0 12px 40px rgba(60,20,100,.4);border:2px solid #f5a800}'
    + '.rtk-w[hidden]{display:none}'
    + '.rtk-h{display:flex;align-items:center;gap:10px;padding:10px 12px;color:#fff;background:linear-gradient(135deg,#8b2fc9,#d63c8e 60%,#f5a800)}'
    + '.rtk-h svg{width:40px;height:40px;flex:none;background:#fff3d6;border-radius:50%}.rtk-h b{display:block;font-size:16px}.rtk-h small{opacity:.9;font-size:12px}'
    + '.rtk-h div{flex:1;min-width:0}.rtk-h button{border:0;background:rgba(255,255,255,.2);color:#fff;border-radius:8px;padding:5px 9px;cursor:pointer;font:600 12px system-ui,sans-serif}'
    + '.rtk-h button:hover{background:rgba(255,255,255,.35)}.rtk-x{font-size:18px!important;line-height:1;padding:3px 9px!important}'
    + '.rtk-m{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px}'
    + '.rtk-m>*{flex:none}'
    + '.rtk-b{max-width:88%;padding:8px 12px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word}'
    + '.rtk-b.a{align-self:flex-start;background:#fff;border:1px solid #ecd9b8}.rtk-b.u{align-self:flex-end;background:#8b2fc9;color:#fff}'
    + '.rtk-b.p{opacity:.7;font-style:italic}'
    + '.rtk-s{display:flex;flex-wrap:wrap;gap:6px}.rtk-s button,.rtk-l a{border:1px solid #8b2fc9;background:#fff;color:#6b1fa5;border-radius:999px;padding:5px 11px;cursor:pointer;font:600 13px system-ui,sans-serif;text-decoration:none}'
    + '.rtk-s button:hover,.rtk-l a:hover{background:#f3e5ff}.rtk-l{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:12px;color:#6b5a7a}'
    + '.rtk-cta{display:inline-block;margin-top:6px;background:linear-gradient(135deg,#8b2fc9,#d63c8e);color:#fff!important;border-radius:999px;padding:7px 14px;font:700 14px system-ui,sans-serif;text-decoration:none}'
    + '.rtk-f{display:flex;gap:8px;padding:10px 12px 4px;border-top:1px solid #ecd9b8;background:#fff6e3}.rtk-f input{flex:1;min-width:0;border:1px solid #cdb68d;border-radius:10px;padding:9px 10px;font:15px system-ui,sans-serif;background:#fff;color:#2a1a3a}'
    + '.rtk-f button{border:0;border-radius:10px;padding:0 14px;color:#fff;font:700 14px system-ui,sans-serif;cursor:pointer;background:linear-gradient(135deg,#8b2fc9,#d63c8e)}.rtk-f button:disabled{opacity:.5;cursor:default}'
    + '.rtk-i{padding:2px 12px 8px;font-size:11px;color:#6b5a7a;background:#fff6e3;display:flex;justify-content:space-between;gap:8px}'
    + '@media(max-width:560px){.rtk-w{right:0;bottom:0;width:100vw;height:min(80vh,620px);border-radius:18px 18px 0 0}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // O esquilo (desenho próprio): corpo, rabo grande, orelhas com pincel.
  var SVG = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#fff3d6"/>'
    + '<path d="M44 52c10-2 14-14 9-24-3-6-1-12 3-14-8-3-17 3-16 13 .6 6 4 8 3 15-.5 4-4 7-8 8z" fill="#d9731a"/>'
    + '<path d="M46 50c7-3 10-11 7-19" fill="none" stroke="#f5a800" stroke-width="3" stroke-linecap="round"/>'
    + '<ellipse cx="27" cy="43" rx="13" ry="14" fill="#e8872c"/><ellipse cx="27" cy="47" rx="7" ry="8" fill="#fde3b5"/>'
    + '<circle cx="26" cy="25" r="12" fill="#e8872c"/><path d="M17 17l-3-10 9 5z" fill="#e8872c"/><path d="M32 14l3-9 5 9z" fill="#e8872c"/><path d="M15 9l1 4 4-2z" fill="#b8560f"/><path d="M34 6l2 5 3-3z" fill="#b8560f"/>'
    + '<ellipse cx="29" cy="29" rx="7" ry="5" fill="#fde3b5"/><circle cx="21" cy="24" r="2.2" fill="#2a1a3a"/><circle cx="30" cy="23" r="2.2" fill="#2a1a3a"/>'
    + '<circle cx="21.6" cy="23.4" r=".7" fill="#fff"/><circle cx="30.6" cy="22.4" r=".7" fill="#fff"/><ellipse cx="26" cy="28" rx="2" ry="1.4" fill="#5a2d0c"/>'
    + '<path d="M23 31q3 3 6 0" fill="none" stroke="#5a2d0c" stroke-width="1.2" stroke-linecap="round"/></svg>';

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  var raiz = el('div', 'rtk');
  var bt = el('button', 'rtk-bt'); bt.type = 'button'; bt.setAttribute('aria-label', X.abrir); bt.innerHTML = SVG; bt.appendChild(el('span', '', X.abrir));
  var w = el('div', 'rtk-w'); w.hidden = true; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', X.titulo);
  var h = el('div', 'rtk-h'); h.innerHTML = SVG;
  var ht = el('div'); ht.appendChild(el('b', '', X.titulo)); ht.appendChild(el('small', '', X.sub)); h.appendChild(ht);
  var bNovo = el('button', '', X.novo); bNovo.type = 'button'; var bX = el('button', 'rtk-x', '×'); bX.type = 'button'; bX.setAttribute('aria-label', X.fechar);
  h.appendChild(bNovo); h.appendChild(bX);
  var m = el('div', 'rtk-m'); m.setAttribute('aria-live', 'polite');
  var f = el('form', 'rtk-f'); var inp = el('input'); inp.type = 'text'; inp.maxLength = 500; inp.placeholder = X.plac; inp.setAttribute('aria-label', X.plac); inp.autocomplete = 'off';
  var env = el('button', '', X.enviar); env.type = 'submit'; f.appendChild(inp); f.appendChild(env);
  var info = el('div', 'rtk-i'); var infoT = el('span', '', X.info), cont = el('span', ''); info.appendChild(infoT); info.appendChild(cont);
  w.appendChild(h); w.appendChild(m); w.appendChild(f); w.appendChild(info);
  raiz.appendChild(bt); raiz.appendChild(w); document.body.appendChild(raiz);

  var hist = []; try { hist = JSON.parse(ssGet(HK) || '[]') || []; } catch (e) { hist = []; }
  var ocupado = false, esgotado = false;

  function rolar() { m.scrollTop = m.scrollHeight; }
  function salvar() { ssSet(HK, JSON.stringify(hist.slice(-16))); }
  function balao(t, tipo) { var b = el('div', 'rtk-b ' + tipo, t); m.appendChild(b); rolar(); return b; }
  function atalhos(links) {
    if (!links || !links.length) return;
    var d = el('div', 'rtk-l'); d.appendChild(el('span', '', X.ler + ':'));
    links.forEach(function (k) { if (typeof k.u === 'string' && k.u.charAt(0) === '/' && k.u.charAt(1) !== '/') { var a = el('a', '', k.t); a.href = k.u; d.appendChild(a); } });
    if (d.children.length > 1) { m.appendChild(d); rolar(); }
  }
  function placar(r, l) { cont.textContent = (r == null) ? '' : X.resta.replace('{r}', r).replace('{l}', l); }
  function convite(membro, l) {
    var b = balao(membro ? X.fimm : X.fim.replace('{l}', l), 'a');
    if (!membro && PLANOS) { var a = el('a', 'rtk-cta', X.clube); a.href = PLANOS; b.appendChild(document.createElement('br')); b.appendChild(a); }
    esgotado = true; inp.disabled = true; env.disabled = true; rolar();
  }
  function desenhar() {
    m.textContent = '';
    balao(X.oi, 'a');
    hist.forEach(function (x) { balao(x.t, x.r === 'u' ? 'u' : 'a'); });
    if (!hist.length) {
      var s = el('div', 'rtk-s'); X.sug.forEach(function (q) { var b = el('button', '', q); b.type = 'button'; b.onclick = function () { perguntar(q); }; s.appendChild(b); }); m.appendChild(s);
    }
    rolar();
  }
  function post(acao, extra) {
    var p = new URLSearchParams(); p.set('acao', acao); p.set('idioma', L); var s = sessao(); if (s) p.set('sessao', s);
    Object.keys(extra || {}).forEach(function (k) { p.set(k, extra[k]); });
    return fetch(API + '/chat.php', { method: 'POST', body: p }).then(function (r) { return r.json().catch(function () { return { ok: false, erro: 'api' }; }); });
  }
  function estado() {
    post('estado').then(function (r) {
      if (!r || !r.ok) return;
      placar(r.restante, r.limite);
      if (r.restante <= 0) convite(r.membro, r.limite); else { esgotado = false; inp.disabled = false; env.disabled = false; }
    }).catch(function () {});
  }
  function perguntar(q) {
    q = (q || '').trim(); if (!q || ocupado || esgotado) return;
    ocupado = true; env.disabled = true; inp.value = '';
    var sug = m.querySelector('.rtk-s'); if (sug) sug.remove();
    hist.push({ r: 'u', t: q }); balao(q, 'u'); var pen = balao(X.pens, 'a p');
    post('perguntar', { mensagens: JSON.stringify(hist.slice(-8)) }).then(function (r) {
      pen.remove(); ocupado = false; env.disabled = esgotado;
      if (r && r.ok) {
        hist.push({ r: 'a', t: r.resposta }); salvar(); balao(r.resposta, 'a'); atalhos(r.links); placar(r.restante, r.limite);
        if (r.restante <= 0) convite(r.membro, r.limite);
      } else {
        hist.pop(); salvar();
        var e = r && r.erro;
        if (e === 'limite' || e === 'limite_membro') convite(e === 'limite_membro', r.limite);
        else balao(e === 'indisponivel' ? X.off : e === 'global' ? X.global : X.erro, 'a');
      }
    }).catch(function () { pen.remove(); ocupado = false; env.disabled = esgotado; hist.pop(); balao(X.erro, 'a'); });
  }
  function abrir() { w.hidden = false; bt.hidden = true; desenhar(); estado(); setTimeout(function () { if (!inp.disabled) inp.focus(); }, 50); }
  function fechar() { w.hidden = true; bt.hidden = false; bt.focus(); }
  bt.onclick = abrir; bX.onclick = fechar;
  bNovo.onclick = function () { hist = []; ssDel(HK); desenhar(); };
  f.onsubmit = function (ev) { ev.preventDefault(); perguntar(inp.value); };
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !w.hidden) fechar(); });
})();
