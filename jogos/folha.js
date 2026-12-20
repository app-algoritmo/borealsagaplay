/* Folha digital do piloto: nada fica guardado. Os dados vivem so nesta pagina; o facilitador baixa e carrega o arquivo. */
(function () {
  var R = document.getElementById('folha'); if (!R) return;
  var L = R.getAttribute('data-lang') || 'pt';
  var PLANOS = R.getAttribute('data-planos') || '/';
  var MAIL = R.getAttribute('data-mail') || '';
  var NS = 8, NQ = 3, NO = 4;
  var TXS = {
    pt: { S: 'S', aviso: 'Nosso sistema não retém ou guarda dado algum sem consentimento prévio do usuário. Baixe a planilha antes de fechar a página e carregue-a na próxima sessão. Para manter os dados guardados, assine o plano para instituições (em breve).', proposta: 'Solicitar proposta', priv: 'Use apelidos ou iniciais e não anote dados de saúde.', carregar: 'Carregar arquivo', baixar: 'Baixar planilha (CSV)', imprimir: 'Imprimir', limpar: 'Limpar tudo', conf: 'Apagar tudo o que está na tela?', inst: 'Instituição', fac: 'Facilitador', per: 'Período', s1: 'Presença', c1: 'Participante (apelido ou iniciais)', ph: 'Apelido ou iniciais', add: '+ Participante', rem: 'Remover', dt: 'Data', s2: 'Satisfação do grupo', i2: 'Ao final de cada sessão, pergunte e anote quantas pessoas responderam sim.', q: ['Gostei da atividade', 'Me senti à vontade para participar', 'Quero jogar de novo'], pres: 'Pessoas presentes', s3: 'Observações do facilitador', o: ['Participação e conversa gerada', 'Jogos e histórias mais pedidos', 'O que podemos melhorar', 'Depoimento (opcional, só com autorização de quem falou)'], res: 'Resumo', ses: 'Sessões realizadas', med: 'Presença média por sessão', vol: 'Participantes que vieram 2 vezes ou mais', sim: 'Respostas sim', ok: 'Arquivo carregado.', erro: 'Não foi possível ler este arquivo.', sair: 'Há dados na tela que ainda não foram baixados.' },
    en: { S: 'S', aviso: 'Our system does not retain or store any data without the user\'s prior consent. Download the spreadsheet before closing the page and load it at the next session. To keep your data stored, subscribe to the plan for institutions (coming soon).', proposta: 'Request a proposal', priv: 'Use nicknames or initials and do not note health data.', carregar: 'Load file', baixar: 'Download spreadsheet (CSV)', imprimir: 'Print', limpar: 'Clear all', conf: 'Erase everything on the screen?', inst: 'Institution', fac: 'Facilitator', per: 'Period', s1: 'Attendance', c1: 'Participant (nickname or initials)', ph: 'Nickname or initials', add: '+ Participant', rem: 'Remove', dt: 'Date', s2: 'Group satisfaction', i2: 'At the end of each session, ask and note how many people answered yes.', q: ['I enjoyed the activity', 'I felt comfortable taking part', 'I want to play again'], pres: 'People present', s3: "Facilitator's notes", o: ['Participation and conversation sparked', 'Games and stories most requested', 'What we can improve', 'Testimonial (optional, only with permission from the speaker)'], res: 'Summary', ses: 'Sessions held', med: 'Average attendance per session', vol: 'Participants who came twice or more', sim: 'Yes answers', ok: 'File loaded.', erro: 'This file could not be read.', sair: 'There is data on the screen that has not been downloaded yet.' },
    no: { S: 'Ø', aviso: 'Systemet vårt beholder eller lagrer ingen data uten brukerens forhåndssamtykke. Last ned regnearket før du lukker siden, og last det inn igjen neste økt. For å få dataene lagret, abonner på planen for institusjoner (kommer snart).', proposta: 'Be om tilbud', priv: 'Bruk kallenavn eller initialer og ikke noter helseopplysninger.', carregar: 'Last inn fil', baixar: 'Last ned regneark (CSV)', imprimir: 'Skriv ut', limpar: 'Tøm alt', conf: 'Slette alt som står på skjermen?', inst: 'Institusjon', fac: 'Veileder', per: 'Periode', s1: 'Oppmøte', c1: 'Deltaker (kallenavn eller initialer)', ph: 'Kallenavn eller initialer', add: '+ Deltaker', rem: 'Fjern', dt: 'Dato', s2: 'Gruppens tilfredshet', i2: 'Spør på slutten av hver økt og noter hvor mange som svarte ja.', q: ['Jeg likte aktiviteten', 'Jeg følte meg komfortabel med å delta', 'Jeg vil spille igjen'], pres: 'Antall til stede', s3: 'Veilederens observasjoner', o: ['Deltakelse og samtalen som oppstod', 'Spill og historier som ble etterspurt mest', 'Hva vi kan forbedre', 'Uttalelse (valgfritt, bare med tillatelse fra den som sa det)'], res: 'Oppsummering', ses: 'Gjennomførte økter', med: 'Gjennomsnittlig oppmøte per økt', vol: 'Deltakere som kom to ganger eller mer', sim: 'Ja-svar', ok: 'Filen er lastet inn.', erro: 'Filen kunne ikke leses.', sair: 'Det er data på skjermen som ikke er lastet ned ennå.' },
    es: { S: 'S', aviso: 'Nuestro sistema no retiene ni guarda ningún dato sin el consentimiento previo del usuario. Descargue la hoja de cálculo antes de cerrar la página y cárguela en la próxima sesión. Para mantener los datos guardados, suscríbase al plan para instituciones (próximamente).', proposta: 'Solicitar propuesta', priv: 'Use apodos o iniciales y no anote datos de salud.', carregar: 'Cargar archivo', baixar: 'Descargar hoja de cálculo (CSV)', imprimir: 'Imprimir', limpar: 'Borrar todo', conf: '¿Borrar todo lo que hay en pantalla?', inst: 'Institución', fac: 'Facilitador', per: 'Período', s1: 'Asistencia', c1: 'Participante (apodo o iniciales)', ph: 'Apodo o iniciales', add: '+ Participante', rem: 'Quitar', dt: 'Fecha', s2: 'Satisfacción del grupo', i2: 'Al final de cada sesión, pregunte y anote cuántas personas respondieron que sí.', q: ['Disfruté la actividad', 'Me sentí a gusto participando', 'Quiero volver a jugar'], pres: 'Personas presentes', s3: 'Observaciones del facilitador', o: ['Participación y conversación generada', 'Juegos e historias más pedidos', 'Qué podemos mejorar', 'Testimonio (opcional, solo con permiso de quien habló)'], res: 'Resumen', ses: 'Sesiones realizadas', med: 'Asistencia media por sesión', vol: 'Participantes que vinieron 2 veces o más', sim: 'Respuestas sí', ok: 'Archivo cargado.', erro: 'No se pudo leer este archivo.', sair: 'Hay datos en pantalla que aún no se han descargado.' }
  };
  var TX = TXS[L] || TXS.pt;
  var S;
  function novo() {
    var o = { inst: '', fac: '', per: '', datas: [], parts: [], sat: [], obs: [], sujo: false }, i;
    for (i = 0; i < NS; i++) o.datas.push('');
    for (i = 0; i < 8; i++) o.parts.push(pessoa(''));
    for (i = 0; i < NQ; i++) { var a = []; for (var j = 0; j < NS; j++) a.push(''); o.sat.push(a); }
    for (i = 0; i < NO; i++) o.obs.push('');
    return o;
  }
  function pessoa(n) { var p = []; for (var i = 0; i < NS; i++) p.push(0); return { n: n, p: p }; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function soma(s) { var n = 0; for (var i = 0; i < S.parts.length; i++) n += S.parts[i].p[s] ? 1 : 0; return n; }
  function sujar() { S.sujo = true; }

  function montar() {
    var h = '';
    h += '<div class="fp-aviso"><p>' + esc(TX.aviso) + '</p><p class="fp-priv">' + esc(TX.priv) + '</p>' + (MAIL ? '<a class="fp-btn fp-ouro" href="' + esc(MAIL) + '">' + esc(TX.proposta) + '</a>' : '') + '</div>';
    h += '<div class="fp-barra"><button type="button" class="fp-btn" data-a="carregar">' + esc(TX.carregar) + '</button><button type="button" class="fp-btn fp-roxo" data-a="baixar">' + esc(TX.baixar) + '</button><button type="button" class="fp-btn" data-a="imprimir">' + esc(TX.imprimir) + '</button><button type="button" class="fp-btn fp-claro" data-a="limpar">' + esc(TX.limpar) + '</button><input type="file" id="fp-arq" accept=".csv,text/csv,text/plain" hidden></div>';
    h += '<div id="fp-msg" class="fp-msg" role="status" aria-live="polite"></div>';
    h += '<div class="fp-campos">' + [['inst', TX.inst], ['fac', TX.fac], ['per', TX.per]].map(function (c) { return '<label>' + esc(c[1]) + '<input type="text" data-k="' + c[0] + '" value="' + esc(S[c[0]]) + '" maxlength="80"></label>'; }).join('') + '</div>';
    h += '<h2>' + esc(TX.s1) + '</h2><div class="fp-rolar"><table class="fp-t"><thead><tr><th class="fp-l">' + esc(TX.c1) + '</th>';
    var s, i, j;
    for (s = 0; s < NS; s++) h += '<th>' + TX.S + (s + 1) + '</th>';
    h += '<th class="fp-col"></th></tr><tr><td class="fp-l"><b>' + esc(TX.dt) + '</b></td>';
    for (s = 0; s < NS; s++) h += '<td><input type="date" class="fp-d" data-d="' + s + '" value="' + esc(S.datas[s]) + '"></td>';
    h += '<td class="fp-col"></td></tr></thead><tbody>';
    for (i = 0; i < S.parts.length; i++) {
      h += '<tr><td class="fp-l"><input type="text" class="fp-n" data-n="' + i + '" placeholder="' + esc(TX.ph) + '" value="' + esc(S.parts[i].n) + '" maxlength="40"></td>';
      for (s = 0; s < NS; s++) h += '<td><input type="checkbox" class="fp-c" data-p="' + i + '" data-s="' + s + '"' + (S.parts[i].p[s] ? ' checked' : '') + '></td>';
      h += '<td class="fp-col"><button type="button" class="fp-x" data-r="' + i + '" aria-label="' + esc(TX.rem) + '" title="' + esc(TX.rem) + '">×</button></td></tr>';
    }
    h += '</tbody><tfoot><tr><td class="fp-l"><b>' + esc(TX.pres) + '</b></td>';
    for (s = 0; s < NS; s++) h += '<td class="fp-tot" data-t="' + s + '">0</td>';
    h += '<td class="fp-col"></td></tr></tfoot></table></div>';
    h += '<p><button type="button" class="fp-btn fp-claro fp-np" data-a="add">' + esc(TX.add) + '</button></p>';
    h += '<h2>' + esc(TX.s2) + '</h2><p class="fp-i">' + esc(TX.i2) + '</p><div class="fp-rolar"><table class="fp-t"><thead><tr><th class="fp-l"></th>';
    for (s = 0; s < NS; s++) h += '<th>' + TX.S + (s + 1) + '</th>';
    h += '</tr></thead><tbody>';
    for (j = 0; j < NQ; j++) {
      h += '<tr><td class="fp-l">' + esc(TX.q[j]) + '</td>';
      for (s = 0; s < NS; s++) h += '<td><input type="number" min="0" max="99" inputmode="numeric" class="fp-q" data-q="' + j + '" data-s="' + s + '" value="' + esc(S.sat[j][s]) + '"></td>';
      h += '</tr>';
    }
    h += '</tbody></table></div>';
    h += '<h2>' + esc(TX.res) + '</h2><div class="fp-res" id="fp-res"></div>';
    h += '<h2>' + esc(TX.s3) + '</h2>';
    for (i = 0; i < NO; i++) h += '<label class="fp-o">' + esc(TX.o[i]) + '<textarea data-o="' + i + '" rows="3" maxlength="1500">' + esc(S.obs[i]) + '</textarea></label>';
    R.innerHTML = h;
    calcular();
  }
  function calcular() {
    var s, i, j, tot = 0, ses = 0;
    for (s = 0; s < NS; s++) {
      var n = soma(s), el = R.querySelector('[data-t="' + s + '"]'); if (el) el.textContent = n;
      if (n > 0) { ses++; tot += n; }
    }
    var vol = 0;
    for (i = 0; i < S.parts.length; i++) { var c = 0; for (s = 0; s < NS; s++) c += S.parts[i].p[s] ? 1 : 0; if (c >= 2) vol++; }
    var h = '<div class="fp-k"><b>' + ses + '</b><span>' + esc(TX.ses) + '</span></div>';
    h += '<div class="fp-k"><b>' + (ses ? (Math.round(tot / ses * 10) / 10) : 0) + '</b><span>' + esc(TX.med) + '</span></div>';
    h += '<div class="fp-k"><b>' + vol + '</b><span>' + esc(TX.vol) + '</span></div>';
    for (j = 0; j < NQ; j++) {
      var y = 0, p = 0;
      for (s = 0; s < NS; s++) { var v = parseInt(S.sat[j][s], 10); if (!isNaN(v) && v >= 0) { y += v; p += soma(s); } }
      h += '<div class="fp-k"><b>' + (p ? Math.min(100, Math.round(y / p * 100)) + '%' : '-') + '</b><span>' + esc(TX.q[j]) + '</span></div>';
    }
    var r = document.getElementById('fp-res'); if (r) r.innerHTML = h;
  }
  function msg(t, erro) { var m = document.getElementById('fp-msg'); if (m) { m.textContent = t || ''; m.className = 'fp-msg' + (erro ? ' fp-err' : ''); } }

  /* CSV: separador ponto e virgula, BOM, chave na 1a coluna (independe do idioma) */
  function cel(v) { v = String(v == null ? '' : v); return /[;"\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function csv() {
    var rows = [['#boreal-folha', '1'], ['inst', TX.inst, S.inst], ['fac', TX.fac, S.fac], ['per', TX.per, S.per], ['datas', TX.dt].concat(S.datas)], i;
    for (i = 0; i < S.parts.length; i++) if (S.parts[i].n || S.parts[i].p.indexOf(1) >= 0) rows.push(['p', S.parts[i].n].concat(S.parts[i].p.map(function (x) { return x ? 1 : 0; })));
    for (i = 0; i < NQ; i++) rows.push(['sat' + (i + 1), TX.q[i]].concat(S.sat[i]));
    for (i = 0; i < NO; i++) rows.push(['obs' + (i + 1), TX.o[i], S.obs[i]]);
    return '\ufeff' + rows.map(function (r) { return r.map(cel).join(';'); }).join('\r\n') + '\r\n';
  }
  function ler(txt) {
    txt = txt.replace(/^\ufeff/, '');
    var d = (txt.split('\n')[0].split(';').length >= txt.split('\n')[0].split(',').length) ? ';' : ',';
    var rows = [], row = [], c = '', q = false, i, ch;
    for (i = 0; i < txt.length; i++) {
      ch = txt.charAt(i);
      if (q) { if (ch === '"') { if (txt.charAt(i + 1) === '"') { c += '"'; i++; } else q = false; } else c += ch; }
      else if (ch === '"') q = true;
      else if (ch === d) { row.push(c); c = ''; }
      else if (ch === '\n') { row.push(c.replace(/\r$/, '')); rows.push(row); row = []; c = ''; }
      else c += ch;
    }
    if (c !== '' || row.length) { row.push(c.replace(/\r$/, '')); rows.push(row); }
    if (!rows.length || rows[0][0] !== '#boreal-folha') return null;
    var o = novo(); o.parts = [];
    rows.forEach(function (r) {
      var k = r[0], m;
      if (k === 'inst' || k === 'fac' || k === 'per') o[k] = (r[2] || '').slice(0, 80);
      else if (k === 'datas') for (var s = 0; s < NS; s++) o.datas[s] = /^\d{4}-\d{2}-\d{2}$/.test(r[2 + s] || '') ? r[2 + s] : '';
      else if (k === 'p') { var p = pessoa((r[1] || '').slice(0, 40)); for (var t = 0; t < NS; t++) p.p[t] = r[2 + t] === '1' ? 1 : 0; o.parts.push(p); }
      else if ((m = /^sat([1-3])$/.exec(k || ''))) for (var u = 0; u < NS; u++) { var v = parseInt(r[2 + u], 10); o.sat[m[1] - 1][u] = isNaN(v) ? '' : Math.max(0, Math.min(99, v)); }
      else if ((m = /^obs([1-4])$/.exec(k || ''))) o.obs[m[1] - 1] = (r[2] || '').slice(0, 1500);
    });
    while (o.parts.length < 8) o.parts.push(pessoa(''));
    return o;
  }
  function baixar() {
    var d = new Date(), nome = 'folha-piloto-' + d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) + '.csv';
    var b = new Blob([csv()], { type: 'text/csv;charset=utf-8' });
    if (window.navigator && navigator.msSaveBlob) { navigator.msSaveBlob(b, nome); }
    else { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nome; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
    S.sujo = false;
  }

  R.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-a],[data-r]') : null; if (!b) return;
    var a = b.getAttribute('data-a');
    if (b.hasAttribute('data-r')) { S.parts.splice(parseInt(b.getAttribute('data-r'), 10), 1); if (!S.parts.length) S.parts.push(pessoa('')); sujar(); montar(); return; }
    if (a === 'add') { S.parts.push(pessoa('')); sujar(); montar(); var n = R.querySelectorAll('.fp-n'); if (n.length) n[n.length - 1].focus(); }
    else if (a === 'baixar') baixar();
    else if (a === 'imprimir') window.print();
    else if (a === 'limpar') { if (window.confirm(TX.conf)) { S = novo(); montar(); } }
    else if (a === 'carregar') document.getElementById('fp-arq').click();
  });
  R.addEventListener('input', function (e) {
    var t = e.target, k;
    if ((k = t.getAttribute('data-k'))) S[k] = t.value;
    else if (t.hasAttribute('data-n')) S.parts[+t.getAttribute('data-n')].n = t.value;
    else if (t.hasAttribute('data-d')) S.datas[+t.getAttribute('data-d')] = t.value;
    else if (t.hasAttribute('data-q')) { var v = parseInt(t.value, 10); S.sat[+t.getAttribute('data-q')][+t.getAttribute('data-s')] = isNaN(v) ? '' : Math.max(0, Math.min(99, v)); }
    else if (t.hasAttribute('data-o')) S.obs[+t.getAttribute('data-o')] = t.value;
    else return;
    sujar(); calcular();
  });
  R.addEventListener('change', function (e) {
    var t = e.target;
    if (t.classList && t.classList.contains('fp-c')) { S.parts[+t.getAttribute('data-p')].p[+t.getAttribute('data-s')] = t.checked ? 1 : 0; sujar(); calcular(); }
    else if (t.id === 'fp-arq' && t.files && t.files[0]) {
      var fr = new FileReader();
      fr.onload = function () { var o = null; try { o = ler(String(fr.result)); } catch (x) { o = null; } if (o) { S = o; montar(); msg(TX.ok); } else msg(TX.erro, true); t.value = ''; };
      fr.readAsText(t.files[0]);
    }
  });
  window.addEventListener('beforeunload', function (e) { if (S && S.sujo) { e.preventDefault(); e.returnValue = TX.sair; return TX.sair; } });
  S = novo(); montar();
})();
