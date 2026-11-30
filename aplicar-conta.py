#!/usr/bin/env python3
# Liga a conta do álbum no site: API, avatar no topo, aviso 13+, ES, privacidade e termos. Idempotente.
import re, sys
from pathlib import Path
R = Path('.')
feitos, pulados, erros = [], [], []

def ler(p):
    return (R / p).read_text(encoding='utf-8')

def gravar(p, t):
    (R / p).write_text(t, encoding='utf-8')

def trocar(p, velho, novo, marca, uma=True):
    try:
        t = ler(p)
    except FileNotFoundError:
        erros.append(f'{p}: arquivo não existe'); return
    if marca in t:
        pulados.append(p + ' · ' + marca[:30]); return
    if velho not in t:
        erros.append(f'{p}: trecho não encontrado: {velho[:50]}'); return
    if uma and t.count(velho) != 1:
        erros.append(f'{p}: trecho aparece {t.count(velho)}x: {velho[:50]}'); return
    gravar(p, t.replace(velho, novo, 1)); feitos.append(p + ' · ' + marca[:30])

# 1) yaml: API do álbum
t = ler('boreal.yaml')
if re.search(r'(?m)^album:', t):
    pulados.append('boreal.yaml · album')
else:
    m = re.search(r'(?m)^idiomas:', t)
    if not m: erros.append('boreal.yaml: bloco idiomas: não achado')
    else:
        gravar('boreal.yaml', t[:m.start()] + 'album:\n  api: "https://api.dsnorge.com/boreal"\n\n' + t[m.start():]); feitos.append('boreal.yaml · album.api')

# 2) avatar no topo
av = ('    <a class="conta-avatar" href="{{ idioma.prefixo }}/{{ t.paginas.album }}/#conta" aria-label="{{ conta_rotulo }}" title="{{ conta_rotulo }}">'
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c.6-4 3.6-6 7.5-6s6.9 2 7.5 6"/></svg></a>'
      '<script>try{if(localStorage.getItem("bt_alb_conta"))document.querySelector(".conta-avatar").classList.add("on")}catch(e){}</script>\n')
trocar('temas/boreal/base.html', '    <a class="assine"', av + '    <a class="assine"', 'conta-avatar')
trocar('temas/boreal/base.html',
       "{% set loja_rotulo = {'pt':'Loja','en':'Shop','no':'Butikk','es':'Tienda'}.get(idioma.curto, 'Shop') %}",
       "{% set loja_rotulo = {'pt':'Loja','en':'Shop','no':'Butikk','es':'Tienda'}.get(idioma.curto, 'Shop') %}\n{% set conta_rotulo = {'pt':'Conta e álbum','en':'Account and album','no':'Konto og album','es':'Cuenta y álbum'}.get(idioma.curto, 'Account') %}",
       'conta_rotulo =')

# 3) css
css = 'temas/boreal/estatico/css/boreal.css'
t = ler(css)
if 'conta-avatar' in t: pulados.append('boreal.css · avatar')
else:
    gravar(css, t.rstrip('\n') + '\n.conta-avatar{display:inline-flex;align-items:center;vertical-align:middle;margin-right:.7rem;color:inherit;line-height:1}.conta-avatar:hover{opacity:.75}.faixa-topo a.conta-avatar{color:#fff;border-bottom:0}.faixa-topo a.conta-avatar.on{color:#f4c542}\n'); feitos.append('boreal.css · avatar')

# 4) album.js
J = 'jogos/album.js'
trocar(J, "c_aceite: 'Aceito que o Boreal Saga Play", "c_aceite: 'Tenho 13 anos ou mais e aceito que o Boreal Saga Play", '13 anos ou mais')
trocar(J, "c_aceite: 'I agree that Boreal Saga Play", "c_aceite: 'I am 13 or older and I agree that Boreal Saga Play", 'I am 13 or older')
trocar(J, "c_aceite: 'Jeg samtykker til at Boreal Saga Play", "c_aceite: 'Jeg er 13 år eller eldre og samtykker til at Boreal Saga Play", '13 år eller eldre')
es = ("jogar: 'Jugar', fechar: 'Cerrar', "
 "c_txt: 'Entra con tu correo para llevar el álbum a otros dispositivos. Sin contraseña: recibes un enlace.', c_email: 'Tu correo', "
 "c_aceite: 'Tengo 13 años o más y acepto que Boreal Saga Play guarde mi correo y el progreso de mi álbum para sincronizar entre dispositivos. Puedo salir y borrar todo cuando quiera.', "
 "c_enviar: 'Enviar enlace de acceso', c_enviado: 'Si el correo es correcto, el enlace ya llegó. Vale 15 minutos.', c_con: function (e) { return 'Conectado como ' + e; }, "
 "c_sync: 'Sincronizar ahora', c_sync_ok: 'Álbum sincronizado.', c_sair: 'Cerrar sesión', c_apagar: 'Borrar cuenta y datos', c_apagou: 'Cuenta y datos borrados del servidor.', "
 "c_erro: 'No se pudo contactar con el servidor. Inténtalo más tarde.', c_link_inv: 'Ese enlace caducó o ya se usó. Pide otro.', c_ent: 'Has entrado. Tu álbum se sincronizó.', c_email_inv: 'Revisa el correo y marca la aceptación.'")
trocar(J, "jogar: 'Jugar', fechar: 'Cerrar'", es, 'Entra con tu correo')
trocar(J, "'<form class=\"sg-conta\" novalidate>", "'<form class=\"sg-conta\" id=\"conta\" novalidate>", 'id=\\"conta\\" novalidate' if False else 'id="conta" novalidate')
trocar(J, "'<div class=\"sg-conta\">", "'<div class=\"sg-conta\" id=\"conta\">", 'class="sg-conta" id="conta">')
trocar(J, "entrarPorLink(); if (API && conta()) sincronizar();",
       "entrarPorLink(); if (API && conta()) sincronizar();\n    if (location.hash === '#conta') setTimeout(function () { var c = document.getElementById('conta'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 500);",
       "location.hash === '#conta'")
trocar('temas/boreal/saga.html', 'album.js?v=4', 'album.js?v=5', 'album.js?v=5')

# 5) privacidade e termos
P = {
 'pt': ('conteudo/pt/paginas/privacidade.md', 'conteudo/pt/paginas/termos.md'),
 'en': ('conteudo/en/paginas/privacy.md', 'conteudo/en/paginas/terms.md'),
 'no': ('conteudo/no/paginas/personvern.md', 'conteudo/no/paginas/vilkar.md'),
 'es': ('conteudo/es/paginas/privacidad.md', 'conteudo/es/paginas/terminos.md'),
}
L = {
 'pt': dict(
  v1='Ler as histórias e jogar os jogos não exige cadastro. Os jogos funcionam no seu navegador e não gravam nem enviam dados.',
  n1='Ler as histórias e jogar os jogos não exige cadastro. Os jogos funcionam no seu navegador. O progresso do álbum de figurinhas fica salvo só no seu aparelho (armazenamento local do navegador), a menos que você crie a conta opcional descrita abaixo.\n\n**Conta do álbum (opcional).** Se você entra com o seu e-mail para levar o álbum a outros aparelhos, guardamos o seu e-mail, o idioma, a data de criação, a data do último link de acesso e o progresso do álbum (figurinhas coladas, pacotes, brasas e dados semelhantes), além de códigos de acesso guardados apenas em forma de hash. Não há senha: o acesso é por um link enviado ao seu e-mail, válido por 15 minutos. A conta é para pessoas com 13 anos ou mais; quem tem menos de 18 deve usá-la com o conhecimento de um responsável. Você pode sair a qualquer momento e apagar a conta e todos os dados pelo botão "Apagar conta e dados" na página do Álbum.',
  v3='A medição de audiência e a publicidade personalizada também dependem do seu consentimento.',
  n3='A conta do álbum, a medição de audiência e a publicidade personalizada também dependem do seu consentimento.',
  v4='A lista de assinantes fica em um banco de dados na Noruega', n4='A lista de assinantes e as contas do álbum ficam em um banco de dados na Noruega',
  h6='## 6. Por quanto tempo guardamos\n\n',
  p6='Contas do álbum ficam até você apagá-las. Ao apagar a conta, o e-mail, o progresso e os códigos de acesso saem do servidor na hora. Links de acesso vencem em 15 minutos e são apagados em seguida.\n\n',
  vt='Os jogos rodam no seu navegador e não coletam dados.',
  nt='Os jogos rodam no seu navegador e não coletam dados. O álbum de figurinhas só envia dados ao servidor se você criar a conta opcional, descrita na Política de privacidade; a conta é para maiores de 13 anos e pode ser apagada a qualquer momento. As figurinhas são itens do jogo, sem valor em dinheiro.'),
 'en': dict(
  v1='Reading the stories and playing the games needs no sign-up. The games run in your browser and neither store nor send data.',
  n1='Reading the stories and playing the games needs no sign-up. The games run in your browser. The progress of the sticker album is stored only on your device (the browser\'s local storage) unless you create the optional account described below.\n\n**Album account (optional).** If you sign in with your email to take the album to other devices, we keep your email address, the language, the date of creation, the date of the last access link and your album progress (stuck stickers, packs, embers and similar), plus access codes stored only in hashed form. There is no password: access is through a link sent to your email, valid for 15 minutes. The account is for people aged 13 or older; if you are under 18, use it with the knowledge of a parent or guardian. You can sign out at any time and delete the account and all its data with the "Delete account and data" button on the Album page.',
  v3='Audience measurement and personalised advertising also depend on your consent.',
  n3='The album account, audience measurement and personalised advertising also depend on your consent.',
  v4='The subscriber list is held in a database in Norway', n4='The subscriber list and the album accounts are held in a database in Norway',
  h6='## 6. How long we keep it\n\n',
  p6='Album accounts stay until you delete them. When you delete an account, the email, the progress and the access codes are removed from the server immediately. Access links expire after 15 minutes and are then deleted.\n\n',
  vt='The games run in your browser and collect no data.',
  nt='The games run in your browser and collect no data. The sticker album only sends data to the server if you create the optional account described in the Privacy policy; the account is for people aged 13 or older and can be deleted at any time. Stickers are in-game items with no monetary value.'),
 'no': dict(
  v1='Å lese historiene og spille spillene krever ingen registrering. Spillene kjører i nettleseren din og verken lagrer eller sender data.',
  n1='Å lese historiene og spille spillene krever ingen registrering. Spillene kjører i nettleseren din. Fremgangen i klistremerkealbumet lagres bare på enheten din (nettleserens lokale lagring), med mindre du oppretter den valgfrie kontoen som er beskrevet nedenfor.\n\n**Albumkonto (valgfri).** Hvis du logger inn med e-posten din for å ta albumet med til andre enheter, lagrer vi e-postadressen din, språket, datoen for opprettelsen, datoen for den siste tilgangslenken og albumfremgangen din (limte klistremerker, pakker, glør og lignende), i tillegg til tilgangskoder som bare lagres i hashet form. Det finnes ikke noe passord: tilgangen skjer via en lenke sendt til e-posten din, gyldig i 15 minutter. Kontoen er for personer som er 13 år eller eldre; er du under 18, bør du bruke den med vitende og vilje fra en forelder eller verge. Du kan logge ut når som helst og slette kontoen og alle dataene med knappen «Slett konto og data» på albumsiden.',
  v3='Publikumsmåling og tilpasset annonsering avhenger også av samtykket ditt.',
  n3='Albumkontoen, publikumsmåling og tilpasset annonsering avhenger også av samtykket ditt.',
  v4='Abonnentlisten ligger i en database i Norge', n4='Abonnentlisten og albumkontoene ligger i en database i Norge',
  h6='## 6. Hvor lenge vi lagrer dem\n\n',
  p6='Albumkontoer blir liggende til du sletter dem. Når du sletter en konto, fjernes e-posten, fremgangen og tilgangskodene fra serveren umiddelbart. Tilgangslenker utløper etter 15 minutter og slettes deretter.\n\n',
  vt='Spillene kjører i nettleseren din og samler ikke inn data.',
  nt='Spillene kjører i nettleseren din og samler ikke inn data. Klistremerkealbumet sender bare data til serveren hvis du oppretter den valgfrie kontoen som er beskrevet i personvernerklæringen; kontoen er for personer som er 13 år eller eldre og kan slettes når som helst. Klistremerkene er gjenstander i spillet uten pengeverdi.'),
 'es': dict(
  v1='Leer las historias y jugar a los juegos no requiere registro. Los juegos se ejecutan en tu navegador y no guardan ni envían datos.',
  n1='Leer las historias y jugar a los juegos no requiere registro. Los juegos se ejecutan en tu navegador. El progreso del álbum de cromos se guarda solo en tu dispositivo (el almacenamiento local del navegador), salvo que crees la cuenta opcional descrita a continuación.\n\n**Cuenta del álbum (opcional).** Si entras con tu correo para llevar el álbum a otros dispositivos, guardamos tu dirección de correo, el idioma, la fecha de creación, la fecha del último enlace de acceso y el progreso de tu álbum (cromos pegados, sobres, brasas y datos similares), además de códigos de acceso guardados solo en forma de hash. No hay contraseña: el acceso es mediante un enlace enviado a tu correo, válido durante 15 minutos. La cuenta es para personas de 13 años o más; si tienes menos de 18, úsala con el conocimiento de un padre, madre o tutor. Puedes salir en cualquier momento y borrar la cuenta y todos sus datos con el botón «Borrar cuenta y datos» de la página del Álbum.',
  v3='La medición de audiencia y la publicidad personalizada también dependen de tu consentimiento.',
  n3='La cuenta del álbum, la medición de audiencia y la publicidad personalizada también dependen de tu consentimiento.',
  v4='La lista de suscriptores se guarda en una base', n4='La lista de suscriptores y las cuentas del álbum se guardan en una base',
  h6='## 6. Cuánto tiempo los conservamos\n\n',
  p6='Las cuentas del álbum se conservan hasta que las borres. Al borrar la cuenta, el correo, el progreso y los códigos de acceso desaparecen del servidor al instante. Los enlaces de acceso caducan a los 15 minutos y luego se borran.\n\n',
  vt='Los juegos se ejecutan en tu navegador y no recogen datos.',
  nt='Los juegos se ejecutan en tu navegador y no recogen datos. El álbum de cromos solo envía datos al servidor si creas la cuenta opcional descrita en la Política de privacidad; la cuenta es para personas de 13 años o más y puede borrarse en cualquier momento. Los cromos son objetos del juego, sin valor monetario.'),
}
for lg, (pp, tt) in P.items():
    d = L[lg]
    trocar(pp, d['v1'], d['n1'], {'pt':'**Conta do álbum (opcional).**','en':'**Album account (optional).**','no':'**Albumkonto (valgfri).**','es':'**Cuenta del álbum (opcional).**'}[lg])
    trocar(pp, d['v3'], d['n3'], d['n3'][:40])
    trocar(pp, d['v4'], d['n4'], d['n4'][:40])
    trocar(pp, d['h6'], d['h6'] + d['p6'], d['p6'][:40])
    trocar(tt, d['vt'], d['nt'], d['nt'][len(d['vt']):][:40])

print('\nFEITO:'); [print('  +', x) for x in feitos]
print('JÁ ESTAVA:'); [print('  =', x) for x in pulados]
if erros:
    print('\nERROS:'); [print('  !', x) for x in erros]; sys.exit(1)
print('\nOK. Próximo: python3 publicar.py construir')
