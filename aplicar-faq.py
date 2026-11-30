#!/usr/bin/env python3
# Cria a página de Perguntas frequentes (4 idiomas, fundo papiro, acordeão), dá fundo papiro às Novidades,
# liga a FAQ no rodapé e nas Novidades. Idempotente.
import re, sys
from pathlib import Path
import yaml

R = Path('.')
feitos, pulados, erros = [], [], []
def ler(p): return (R / p).read_text(encoding='utf-8')
def gravar(p, t): (R / p).write_text(t, encoding='utf-8')

SLUG = {'pt': 'perguntas-frequentes', 'en': 'faq', 'no': 'sporsmal-og-svar', 'es': 'preguntas-frecuentes'}
PRE = {'pt': '/pt/', 'en': '/', 'no': '/no/', 'es': '/es/'}
LK = {  # slugs de outras páginas
 'pt': dict(album='album', gal='galeria', vr='vr', apoio='apoie', priv='privacidade', cook='cookies', cont='contato'),
 'en': dict(album='album', gal='gallery', vr='vr', apoio='support', priv='privacy', cook='cookies', cont='contact'),
 'no': dict(album='album', gal='galleri', vr='vr', apoio='stott', priv='personvern', cook='informasjonskapsler', cont='kontakt'),
 'es': dict(album='album', gal='galeria', vr='vr', apoio='apoya', priv='privacidad', cook='cookies', cont='contacto'),
}
def u(lg, k): return PRE[lg] + LK[lg][k] + '/'

def conteudo(lg):
    A = lambda k, t: f'<a href="{u(lg, k)}">{t}</a>'
    if lg == 'pt': return dict(
      titulo='Perguntas frequentes', resumo='Respostas rápidas sobre os jogos, o Álbum de figurinhas, a conta, AR e VR, a loja e a privacidade.', olho='Ajuda', atualizado='novembro de 2026',
      grupos=[
       ('Jogos', [
        ('Os jogos são gratuitos?', 'Sim. Todos os jogos são gratuitos e rodam no navegador, sem instalar nada e sem cadastro.'),
        ('Posso jogar no celular, no computador e com controle?', 'Sim. No celular, jogue com toque; no computador, com teclado ou mouse. Os jogos também funcionam com controle (joystick): conecte o seu, aperte um botão e jogue.'),
        ('Os jogos contam a história como ela foi?', 'Os jogos são inspirados nas histórias e feitos para entretenimento. Quando um jogo inventa algo, a página dele diz o que é invenção.')]),
       ('Álbum e conta', [
        ('Como funciona o Álbum de figurinhas?', f'Cada história publicada tem uma figurinha. Você ganha um pacote por dia (o site guarda até 3) e um pacote por jogo vencido, uma vez por jogo. Abra o pacote, vire as cartas e cole as figurinhas no {A("album","Álbum")}.'),
        ('O que acontece com as figurinhas repetidas?', 'Elas viram brasas: comum 1, rara 2, épica 4 e lendária 8. A cada 10 brasas, a Fogueira acende um pacote novo.'),
        ('Posso trocar figurinhas com outros jogadores?', 'Ainda não. A troca de repetidas está em preparo, sem data. Por enquanto, as repetidas viram brasas.'),
        ('Preciso de uma conta?', 'Não. Sem conta, o álbum e o progresso ficam salvos só neste aparelho e neste navegador. A conta é opcional e serve para levar o álbum a outros aparelhos.'),
        ('Como entro na conta?', f'Na página do {A("album","Álbum")}, escreva o seu e-mail, marque o aceite e peça o link de acesso. Não há senha: o link chega ao seu e-mail, vale 15 minutos e só pode ser usado uma vez. Se não chegar, veja a caixa de spam e peça outro.'),
        ('Qual é a idade mínima e que dados a conta guarda?', f'A conta é para pessoas com 13 anos ou mais; quem tem menos de 18 deve usá-la com o conhecimento de um responsável. Guardamos o seu e-mail, o idioma, a data de criação, a data do último link e o progresso do álbum. Os detalhes estão na {A("priv","Política de privacidade")}.'),
        ('Como apago a minha conta?', 'Na página do Álbum, entre na conta e use o botão "Apagar conta e dados". O e-mail, o progresso e os códigos de acesso saem do servidor na hora.'),
        ('Meu álbum sumiu. E agora?', 'Sem conta, o progresso fica no navegador e pode sumir se você limpar os dados do site ou usar uma janela privada. Para evitar isso, use a conta ou as opções de exportar e importar a coleção, no Álbum.')]),
       ('AR e VR', [
        ('Como vejo uma figurinha em 3D e AR?', f'Na {A("gal","Galeria")} ou no Álbum, abra uma figurinha e toque em "Ver em 3D e AR". Gire com o dedo. Em celulares compatíveis, toque em "Ver na sua mesa" e aponte o celular para uma superfície.'),
        ('Preciso de óculos para o cinema VR?', f'Não. Sem óculos, toque em "Explorar na tela" e arraste para olhar ao redor. Com um óculos de celular, use o "Modo óculos (VR)". Você precisa de um celular com sensor de movimento: iPhone com Safari ou Android com Chrome. Veja o {A("vr","Cinema VR")}.')]),
       ('Loja e apoio', [
        ('Onde fica a loja?', 'Em <a href="https://shop.borealsagaplay.com" rel="noopener noreferrer">shop.borealsagaplay.com</a>, um serviço à parte do site, com política de privacidade própria. Você chega a ela pela sacola no topo ou pelo rodapé.'),
        ('O site é gratuito? Como posso ajudar?', f'O Boreal Saga Play é gratuito. Quem quiser ajudar pode doar pela página {A("apoio","Apoie o site")}; o pagamento é feito em página do Stripe, e o Boreal Saga Play não vê nem guarda os dados do cartão.')]),
       ('O site e a privacidade', [
        ('Em que idiomas o site está?', 'Em português, inglês, norueguês e espanhol (da Espanha). As traduções para o espanhol crescem a cada semana, então nem todas as histórias antigas estão traduzidas ainda.'),
        ('As histórias são reais?', 'Cada texto indica a sua natureza: história documentada, saga ou fonte medieval, mito ou lenda, ou conto original. Quando há fonte, ela aparece no fim do texto.'),
        ('O site usa cookies e anúncios?', f'A medição de audiência e os anúncios só funcionam depois do seu consentimento, que você escolhe na janela de consentimento. Veja a página {A("cook","Cookies")}.'),
        ('Como falo com vocês?', f'Escreva para post@borealsagaplay.com ou use a página {A("cont","Fale conosco")}.')])])
    if lg == 'en': return dict(
      titulo='Frequently asked questions', resumo='Quick answers about the games, the Sticker Album, the account, AR and VR, the shop and privacy.', olho='Help', atualizado='November 2026',
      grupos=[
       ('Games', [
        ('Are the games free?', 'Yes. All the games are free and run in your browser, with nothing to install and no sign-up.'),
        ('Can I play on my phone, on a computer and with a controller?', 'Yes. On a phone, play by touch; on a computer, with the keyboard or the mouse. The games also work with a game controller: connect yours, press a button and play.'),
        ('Do the games tell the story as it happened?', 'The games are inspired by the stories and made for entertainment. When a game invents something, its page says what is invented.')]),
       ('Album and account', [
        ('How does the Sticker Album work?', f'Every published story has a sticker. You get one pack a day (the site keeps up to 3) and one pack for each game you win, once per game. Open the pack, flip the cards and stick the stickers in the {A("album","Album")}.'),
        ('What happens to duplicate stickers?', 'They turn into embers: common 1, rare 2, epic 4 and legendary 8. Every 10 embers, the Bonfire lights a new pack.'),
        ('Can I swap stickers with other players?', 'Not yet. Swapping duplicates is in the works, with no date. For now, duplicates turn into embers.'),
        ('Do I need an account?', 'No. Without an account, the album and your progress are saved only on this device and in this browser. The account is optional and lets you take the album to other devices.'),
        ('How do I sign in?', f'On the {A("album","Album")} page, type your email, tick the consent box and ask for the access link. There is no password: the link arrives in your email, is valid for 15 minutes and can be used only once. If it does not arrive, check your spam folder and ask for another.'),
        ('What is the minimum age, and what data does the account keep?', f'The account is for people aged 13 or older; if you are under 18, use it with the knowledge of a parent or guardian. We keep your email, the language, the date of creation, the date of the last link and your album progress. The details are in the {A("priv","Privacy policy")}.'),
        ('How do I delete my account?', 'On the Album page, sign in and use the "Delete account and data" button. The email, the progress and the access codes are removed from the server immediately.'),
        ('My album disappeared. What now?', 'Without an account, progress lives in the browser and can vanish if you clear the site data or use a private window. To avoid that, use the account or the export and import collection options in the Album.')]),
       ('AR and VR', [
        ('How do I see a sticker in 3D and AR?', f'In the {A("gal","Gallery")} or the Album, open a sticker and tap "View in 3D and AR". Turn it with your finger. On supported phones, tap "View on your table" and point the phone at a surface.'),
        ('Do I need a headset for the VR cinema?', f'No. Without a headset, tap "Explore on screen" and drag to look around. With a phone headset, use the headset mode. You need a phone with a motion sensor: an iPhone with Safari or an Android with Chrome. See the {A("vr","VR cinema")}.')]),
       ('Shop and support', [
        ('Where is the shop?', 'At <a href="https://shop.borealsagaplay.com" rel="noopener noreferrer">shop.borealsagaplay.com</a>, a service separate from the site, with its own privacy policy. You reach it from the bag at the top or from the footer.'),
        ('Is the site free? How can I help?', f'Boreal Saga Play is free. If you want to help, you can donate on the {A("apoio","Support the site")} page; payment is made on a Stripe page, and Boreal Saga Play neither sees nor stores your card details.')]),
       ('The site and privacy', [
        ('Which languages is the site in?', 'In Portuguese, English, Norwegian and Spanish (from Spain). The Spanish translations grow every week, so not every older story is translated yet.'),
        ('Are the stories real?', 'Each text states its nature: documented history, saga or medieval source, myth or legend, or original tale. When there is a source, it appears at the end of the text.'),
        ('Does the site use cookies and ads?', f'Audience measurement and ads work only after your consent, which you choose in the consent window. See the {A("cook","Cookies")} page.'),
        ('How do I contact you?', f'Write to post@borealsagaplay.com or use the {A("cont","Contact us")} page.')])])
    if lg == 'no': return dict(
      titulo='Vanlige spørsmål', resumo='Raske svar om spillene, klistremerkealbumet, kontoen, AR og VR, butikken og personvern.', olho='Hjelp', atualizado='november 2026',
      grupos=[
       ('Spill', [
        ('Er spillene gratis?', 'Ja. Alle spillene er gratis og kjører i nettleseren, uten installasjon og uten registrering.'),
        ('Kan jeg spille på mobil, på datamaskin og med spillkontroll?', 'Ja. På mobil spiller du med berøring; på datamaskin med tastatur eller mus. Spillene fungerer også med spillkontroll: koble den til, trykk på en knapp og spill.'),
        ('Forteller spillene historien slik den var?', 'Spillene er inspirert av historiene og laget for underholdning. Når et spill dikter opp noe, sier siden at det er diktet opp.')]),
       ('Album og konto', [
        ('Hvordan fungerer klistremerkealbumet?', f'Hver publiserte historie har et klistremerke. Du får én pakke om dagen (nettstedet sparer opptil 3) og én pakke for hvert spill du vinner, én gang per spill. Åpne pakken, snu kortene og lim klistremerkene i {A("album","albumet")}.'),
        ('Hva skjer med dobbelte klistremerker?', 'De blir til glør: vanlig 1, sjelden 2, episk 4 og legendarisk 8. For hver 10. glør tenner Bålet en ny pakke.'),
        ('Kan jeg bytte klistremerker med andre spillere?', 'Ikke ennå. Bytte av dobbelte er under arbeid, uten dato. Foreløpig blir de dobbelte til glør.'),
        ('Trenger jeg en konto?', 'Nei. Uten konto lagres albumet og fremgangen bare på denne enheten og i denne nettleseren. Kontoen er valgfri og lar deg ta albumet med til andre enheter.'),
        ('Hvordan logger jeg inn?', f'På siden for {A("album","albumet")} skriver du e-posten din, huker av for samtykke og ber om tilgangslenken. Det finnes ikke noe passord: lenken kommer til e-posten din, er gyldig i 15 minutter og kan bare brukes én gang. Kommer den ikke, sjekk søppelpostmappen og be om en ny.'),
        ('Hva er aldersgrensen, og hvilke data lagrer kontoen?', f'Kontoen er for personer som er 13 år eller eldre; er du under 18, bør du bruke den med vitende og vilje fra en forelder eller verge. Vi lagrer e-posten din, språket, datoen for opprettelsen, datoen for den siste lenken og albumfremgangen din. Detaljene står i {A("priv","personvernerklæringen")}.'),
        ('Hvordan sletter jeg kontoen min?', 'På albumsiden logger du inn og bruker knappen «Slett konto og data». E-posten, fremgangen og tilgangskodene fjernes fra serveren umiddelbart.'),
        ('Albumet mitt forsvant. Hva nå?', 'Uten konto ligger fremgangen i nettleseren og kan forsvinne hvis du sletter nettstedets data eller bruker et privat vindu. For å unngå det kan du bruke kontoen eller valgene for å eksportere og importere samlingen i albumet.')]),
       ('AR og VR', [
        ('Hvordan ser jeg et klistremerke i 3D og AR?', f'I {A("gal","galleriet")} eller albumet åpner du et klistremerke og trykker «Se i 3D og AR». Drei det med fingeren. På støttede mobiler trykker du «Se på bordet ditt» og retter mobilen mot en flate.'),
        ('Trenger jeg briller for VR-kinoen?', f'Nei. Uten briller kan du utforske på skjermen og dra for å se deg rundt. Med mobilbriller bruker du brillemodus. Du trenger en mobil med bevegelsessensor: iPhone med Safari eller Android med Chrome. Se {A("vr","VR-kinoen")}.')]),
       ('Butikk og støtte', [
        ('Hvor er butikken?', 'På <a href="https://shop.borealsagaplay.com" rel="noopener noreferrer">shop.borealsagaplay.com</a>, en tjeneste atskilt fra nettstedet, med egen personvernerklæring. Du kommer dit fra posen øverst eller fra bunnteksten.'),
        ('Er nettstedet gratis? Hvordan kan jeg hjelpe?', f'Boreal Saga Play er gratis. Vil du hjelpe, kan du gi en gave på siden {A("apoio","Støtt nettstedet")}; betalingen skjer på en Stripe-side, og Boreal Saga Play ser eller lagrer ikke kortopplysningene dine.')]),
       ('Nettstedet og personvern', [
        ('Hvilke språk finnes nettstedet på?', 'På portugisisk, engelsk, norsk og spansk (fra Spania). De spanske oversettelsene vokser hver uke, så ikke alle eldre historier er oversatt ennå.'),
        ('Er historiene virkelige?', 'Hver tekst angir hva slags tekst det er: dokumentert historie, saga eller middelalderkilde, myte eller legende, eller original fortelling. Når det finnes en kilde, står den på slutten av teksten.'),
        ('Bruker nettstedet informasjonskapsler og annonser?', f'Publikumsmåling og annonser virker først etter at du har samtykket, noe du velger i samtykkevinduet. Se siden {A("cook","Informasjonskapsler")}.'),
        ('Hvordan kontakter jeg dere?', f'Skriv til post@borealsagaplay.com eller bruk siden {A("cont","Kontakt oss")}.')])])
    return dict(
      titulo='Preguntas frecuentes', resumo='Respuestas rápidas sobre los juegos, el Álbum de cromos, la cuenta, RA y VR, la tienda y la privacidad.', olho='Ayuda', atualizado='noviembre de 2026',
      grupos=[
       ('Juegos', [
        ('¿Los juegos son gratuitos?', 'Sí. Todos los juegos son gratuitos y funcionan en el navegador, sin instalar nada y sin registro.'),
        ('¿Puedo jugar en el móvil, en el ordenador y con mando?', 'Sí. En el móvil, juega con el tacto; en el ordenador, con el teclado o el ratón. Los juegos también funcionan con mando: conecta el tuyo, pulsa un botón y juega.'),
        ('¿Los juegos cuentan la historia tal como fue?', 'Los juegos están inspirados en las historias y hechos para entretener. Cuando un juego inventa algo, su página indica qué es inventado.')]),
       ('Álbum y cuenta', [
        ('¿Cómo funciona el Álbum de cromos?', f'Cada historia publicada tiene un cromo. Recibes un sobre al día (el sitio guarda hasta 3) y un sobre por cada juego que ganes, una vez por juego. Abre el sobre, da la vuelta a las cartas y pega los cromos en el {A("album","Álbum")}.'),
        ('¿Qué pasa con los cromos repetidos?', 'Se convierten en brasas: común 1, rara 2, épica 4 y legendaria 8. Cada 10 brasas, la Hoguera enciende un sobre nuevo.'),
        ('¿Puedo intercambiar cromos con otros jugadores?', 'Todavía no. El intercambio de repetidos está en preparación, sin fecha. Por ahora, los repetidos se convierten en brasas.'),
        ('¿Necesito una cuenta?', 'No. Sin cuenta, el álbum y el progreso se guardan solo en este dispositivo y en este navegador. La cuenta es opcional y sirve para llevar el álbum a otros dispositivos.'),
        ('¿Cómo entro en la cuenta?', f'En la página del {A("album","Álbum")}, escribe tu correo, marca la aceptación y pide el enlace de acceso. No hay contraseña: el enlace llega a tu correo, vale 15 minutos y solo se puede usar una vez. Si no llega, revisa la carpeta de spam y pide otro.'),
        ('¿Cuál es la edad mínima y qué datos guarda la cuenta?', f'La cuenta es para personas de 13 años o más; si tienes menos de 18, úsala con el conocimiento de un padre, madre o tutor. Guardamos tu correo, el idioma, la fecha de creación, la fecha del último enlace y el progreso del álbum. Los detalles están en la {A("priv","Política de privacidad")}.'),
        ('¿Cómo borro mi cuenta?', 'En la página del Álbum, entra en la cuenta y usa el botón «Borrar cuenta y datos». El correo, el progreso y los códigos de acceso desaparecen del servidor al instante.'),
        ('Mi álbum desapareció. ¿Qué hago?', 'Sin cuenta, el progreso vive en el navegador y puede desaparecer si borras los datos del sitio o usas una ventana privada. Para evitarlo, usa la cuenta o las opciones de exportar e importar la colección en el Álbum.')]),
       ('RA y VR', [
        ('¿Cómo veo un cromo en 3D y RA?', f'En la {A("gal","Galería")} o en el Álbum, abre un cromo y toca «Ver en 3D y RA». Gíralo con el dedo. En móviles compatibles, toca «Verlo en tu mesa» y apunta el móvil a una superficie.'),
        ('¿Necesito gafas para el cine VR?', f'No. Sin gafas, explora en la pantalla y arrastra para mirar alrededor. Con unas gafas para móvil, usa el modo gafas. Necesitas un móvil con sensor de movimiento: iPhone con Safari o Android con Chrome. Mira el {A("vr","cine VR")}.')]),
       ('Tienda y apoyo', [
        ('¿Dónde está la tienda?', 'En <a href="https://shop.borealsagaplay.com" rel="noopener noreferrer">shop.borealsagaplay.com</a>, un servicio aparte del sitio, con su propia política de privacidad. Llegas a ella desde la bolsa de la parte superior o desde el pie de página.'),
        ('¿El sitio es gratuito? ¿Cómo puedo ayudar?', f'Boreal Saga Play es gratuito. Si quieres ayudar, puedes donar en la página {A("apoio","Apoya el sitio")}; el pago se hace en una página de Stripe, y Boreal Saga Play no ve ni guarda los datos de tu tarjeta.')]),
       ('El sitio y la privacidad', [
        ('¿En qué idiomas está el sitio?', 'En portugués, inglés, noruego y español (de España). Las traducciones al español crecen cada semana, así que no todas las historias antiguas están traducidas todavía.'),
        ('¿Las historias son reales?', 'Cada texto indica su naturaleza: historia documentada, saga o fuente medieval, mito o leyenda, o cuento original. Cuando hay fuente, aparece al final del texto.'),
        ('¿El sitio usa cookies y anuncios?', f'La medición de audiencia y los anuncios solo funcionan después de tu consentimiento, que eliges en la ventana de consentimiento. Mira la página de {A("cook","Cookies")}.'),
        ('¿Cómo puedo contactaros?', f'Escribe a post@borealsagaplay.com o usa la página de {A("cont","Contacto")}.')])])

PAG = {'pt': 'conteudo/pt/paginas/', 'en': 'conteudo/en/paginas/', 'no': 'conteudo/no/paginas/', 'es': 'conteudo/es/paginas/'}
for lg in SLUG:
    arq = PAG[lg] + SLUG[lg] + '.md'
    if (R / arq).exists(): pulados.append(arq); continue
    c = conteudo(lg)
    fm = {'titulo': c['titulo'], 'resumo': c['resumo'], 'olho': c['olho'], 'template': 'faq', 'fundo': 'papiro', 'atualizado': c['atualizado'],
          'grupos': [{'titulo': g, 'itens': [{'p': p, 'r': r} for p, r in its]} for g, its in c['grupos']]}
    gravar(arq, '---\n' + yaml.safe_dump(fm, allow_unicode=True, sort_keys=False, width=100000) + '---\n'); feitos.append(arq)

# template faq.html
tpl = '''{% extends "base.html" %}
{% block titulo %}{{ pagina.titulo }} — {{ site.nome }}{% endblock %}
{% block descricao %}{{ pagina.resumo|default(t.descricao) }}{% endblock %}
{% block corpo_classe %}pergaminho{% endblock %}

{% block conteudo %}
<article class="materia">
  <div class="cabeca-materia">
    {% if pagina.olho %}<span class="chapeu">{{ pagina.olho }}</span>{% endif %}
    <h1>{{ pagina.titulo }}</h1>
    {% if pagina.resumo %}<p class="linha-fina">{{ pagina.resumo }}</p>{% endif %}
  </div>
  <div class="faq">
    {% for g in pagina.grupos|default([]) %}
    <section class="faq-grupo">
      <h2>{{ g.titulo }}</h2>
      {% for q in g.itens %}
      <details class="faq-item">
        <summary>{{ q.p }}</summary>
        <div class="faq-r"><p>{{ q.r|safe }}</p></div>
      </details>
      {% endfor %}
    </section>
    {% endfor %}
  </div>
</article>
{% endblock %}
'''
tp = 'temas/boreal/faq.html'
if (R / tp).exists(): pulados.append(tp)
else: gravar(tp, tpl); feitos.append(tp)

# novidades.html: fundo papiro
tn = 'temas/boreal/novidades.html'
t = ler(tn)
if 'corpo_classe' in t: pulados.append(tn)
else:
    gravar(tn, t.replace('{% block conteudo %}', '{% block corpo_classe %}pergaminho{% endblock %}\n\n{% block conteudo %}', 1)); feitos.append(tn)

# css
css = 'temas/boreal/estatico/css/boreal.css'
t = ler(css)
if 'faq-item' in t: pulados.append('css faq')
else:
    gravar(css, t.rstrip('\n') + '''
/* faq + novidades em papiro */
.faq{max-width:760px;margin:26px auto 0}
.faq-grupo{margin:0 0 28px}
.faq-grupo h2{margin:0 0 10px;font-family:var(--display);font-size:24px;line-height:1.2}
.faq-item{border-top:1px solid rgba(74,47,23,.28)}
.faq-item:last-child{border-bottom:1px solid rgba(74,47,23,.28)}
.faq-item summary{cursor:pointer;list-style:none;padding:14px 34px 14px 2px;position:relative;font-family:var(--util);font-size:16px;font-weight:600;line-height:1.4}
.faq-item summary::-webkit-details-marker{display:none}
.faq-item summary::after{content:"+";position:absolute;right:6px;top:50%;transform:translateY(-50%);font-size:22px;font-weight:400;line-height:1;transition:transform .2s}
.faq-item[open] summary::after{content:"\\2212"}
.faq-item summary:hover{opacity:.8}
.faq-item summary:focus-visible{outline:2px solid #8a2f14;outline-offset:2px}
.faq-r{padding:0 34px 16px 2px}
.faq-r p{margin:0}
.faq-r a{text-decoration:underline}
body.pergaminho .faq-grupo h2,body.pergaminho .nv-item h2,body.pergaminho .nv-item h2 a{color:#2b1809}
body.pergaminho .faq,body.pergaminho .novidades{color:#33200e}
body.pergaminho .faq-r a,body.pergaminho .nv-link a,body.pergaminho .nv-rss a{color:#8a2f14}
body.pergaminho .faq-item summary{color:#2b1809}
body.pergaminho .nv-item{border-top-color:rgba(74,47,23,.28)}
'''); feitos.append('css faq')

# yaml: paginas + rodapé
t = ler('boreal.yaml')
alvo = [('novidades: novidades', 'pt'), ('novidades: news', 'en'), ('novidades: nyheter', 'no'), ('novidades: novedades', 'es')]
if re.search(r'(?m)^    faq:', t): pulados.append('boreal.yaml paginas')
else:
    for k, lg in alvo:
        linha = '    ' + k + '\n'
        if t.count(linha) != 1: erros.append('boreal.yaml: ' + k + ' aparece ' + str(t.count(linha)) + 'x'); continue
        t = t.replace(linha, linha + '    faq: ' + SLUG[lg] + '\n', 1)
    ROT = {'pt': 'Perguntas frequentes', 'en': 'FAQ', 'no': 'Spørsmål og svar', 'es': 'Preguntas frecuentes'}
    for lg, ant in [('pt', '- { rotulo: Novidades, url: /pt/novidades/ }'), ('en', '- { rotulo: News, url: /news/ }'),
                    ('no', '- { rotulo: Nyheter, url: /no/nyheter/ }'), ('es', '- { rotulo: Novedades, url: /es/novedades/ }')]:
        if t.count(ant) != 1: erros.append('boreal.yaml rodapé: ' + ant + ' ' + str(t.count(ant)) + 'x'); continue
        i = t.index(ant); ini = t.rfind('\n', 0, i) + 1; ind = t[ini:i]
        novo = ind + '- { rotulo: ' + ROT[lg] + ', url: ' + PRE[lg] + SLUG[lg] + '/ }\n'
        fim = t.index('\n', i) + 1
        t = t[:fim] + novo + t[fim:]
    if not erros: gravar('boreal.yaml', t); feitos.append('boreal.yaml · faq (paginas e rodapé)')

# Novidades: item FAQ no topo
NV = {'pt': ('conteudo/pt/paginas/novidades.md', 'Ajuda', 'Perguntas frequentes', 'Respostas rápidas sobre os jogos, o Álbum de figurinhas, a conta, AR e VR, a loja e a privacidade, em uma página só.', 'Ver as perguntas', '30 de novembro de 2026'),
      'en': ('conteudo/en/paginas/news.md', 'Help', 'Frequently asked questions', 'Quick answers about the games, the Sticker Album, the account, AR and VR, the shop and privacy, all on one page.', 'See the questions', 'November 30, 2026'),
      'no': ('conteudo/no/paginas/nyheter.md', 'Hjelp', 'Vanlige spørsmål', 'Raske svar om spillene, klistremerkealbumet, kontoen, AR og VR, butikken og personvern, samlet på én side.', 'Se spørsmålene', '30. november 2026'),
      'es': ('conteudo/es/paginas/novedades.md', 'Ayuda', 'Preguntas frecuentes', 'Respuestas rápidas sobre los juegos, el Álbum de cromos, la cuenta, RA y VR, la tienda y la privacidad, en una sola página.', 'Ver las preguntas', '30 de noviembre de 2026')}
for lg, (arq, tag, tit, tx, rot, data) in NV.items():
    p = R / arq
    if not p.exists(): erros.append(arq + ': não existe'); continue
    partes = p.read_text(encoding='utf-8').split('---', 2)
    fm = yaml.safe_load(partes[1])
    if any(i.get('id') == 'faq' for i in fm.get('itens', [])): pulados.append(arq + ' · faq'); continue
    fm['itens'] = [{'id': 'faq', 'iso': '2026-11-30', 'data': data, 'tag': tag, 'titulo': tit, 'texto': tx, 'link': PRE[lg] + SLUG[lg] + '/', 'rotulo': rot}] + fm['itens']
    p.write_text('---\n' + yaml.safe_dump(fm, allow_unicode=True, sort_keys=False, width=100000) + '---' + partes[2], encoding='utf-8'); feitos.append(arq + ' · faq')

print('FEITO:'); [print('  +', x) for x in feitos]
print('JÁ ESTAVA:'); [print('  =', x) for x in pulados]
if erros:
    print('ERROS:'); [print('  !', x) for x in erros]; sys.exit(1)
print('OK. Próximo: python3 publicar.py construir')
