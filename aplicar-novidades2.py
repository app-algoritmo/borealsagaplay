#!/usr/bin/env python3
# Acrescenta novidades (conta, 3D/AR, VR, páginas novas, loja, apoio) nas 4 páginas de Novidades. Idempotente.
import sys
from pathlib import Path
import yaml

ARQ = {'pt': 'conteudo/pt/paginas/novidades.md', 'en': 'conteudo/en/paginas/news.md',
       'no': 'conteudo/no/paginas/nyheter.md', 'es': 'conteudo/es/paginas/novedades.md'}
PRE = {'pt': '/pt/', 'en': '/', 'no': '/no/', 'es': '/es/'}
SL = {  # slugs das páginas por idioma
 'pt': dict(album='album', galeria='galeria', vr='vr', reinos='reinos', pers='personagens', glos='glossario', prog='meu-progresso', apoio='apoie', jogos='jogos'),
 'en': dict(album='album', galeria='gallery', vr='vr', reinos='realms', pers='characters', glos='glossary', prog='my-progress', apoio='support', jogos='games'),
 'no': dict(album='album', galeria='galleri', vr='vr', reinos='rikene', pers='skikkelser', glos='ordliste', prog='min-fremgang', apoio='stott', jogos='spill'),
 'es': dict(album='album', galeria='galeria', vr='vr', reinos='reinos', pers='personajes', glos='glosario', prog='mi-progreso', apoio='apoya', jogos='juegos'),
}
DATA = {'pt': '30 de novembro de 2026', 'en': 'November 30, 2026', 'no': '30. november 2026', 'es': '30 de noviembre de 2026'}
SHOP = 'https://shop.borealsagaplay.com'
# (id, tag, titulo, texto, rotulo) por idioma; link é montado em LINK
T = {
 'pt': {
  'conta': ('Recurso', 'Conta opcional para levar o álbum a outros aparelhos', 'Agora você pode entrar com o seu e-mail, sem senha (um link chega à sua caixa de entrada), e levar o álbum e o progresso a outros aparelhos. É opcional, para pessoas com 13 anos ou mais, e dá para apagar tudo quando quiser.', 'Abrir o Álbum'),
  '3d-ar': ('Recurso', 'Figurinhas em 3D e realidade aumentada', 'Na Galeria e no Álbum, abra uma figurinha e toque em "Ver em 3D e AR": gire a figurinha com o dedo e, em celulares compatíveis, veja-a sobre a sua mesa. Os jogos do site também são em 3D.', 'Ver a Galeria'),
  'vr': ('Recurso', 'Cinema VR Boreal', 'Assista às histórias numa tela gigante, com profundidade 3D e narração, no celular ou num óculos de celular.', 'Entrar no cinema VR'),
  'reinos': ('Página', 'Os Quatro Reinos', 'Asgard, Jotunheim, Muspelheim e Niflheim: a história de cada reino, com o seu brasão.', 'Ver os reinos'),
  'personagens': ('Página', 'Personagens', 'Deuses, gigantes, trolls, bruxas, anões, criaturas e heróis das histórias do Boreal Saga Play num só lugar.', 'Ver os personagens'),
  'glossario': ('Página', 'Glossário', 'As palavras do mundo nórdico explicadas de forma simples: deuses, lugares, seres e costumes.', 'Abrir o glossário'),
  'progresso': ('Página', 'Meu progresso', 'Veja quantos jogos você já venceu, com medalhas por dificuldade. O progresso fica salvo neste aparelho e acompanha você se usar a conta do álbum.', 'Ver meu progresso'),
  'loja': ('Loja', 'A loja do Boreal Saga Play', 'A loja online tem endereço próprio, shop.borealsagaplay.com. Você chega a ela pela sacola no topo do site ou pelo rodapé.', 'Visitar a loja'),
  'apoie': ('Apoio', 'Apoie o site', 'O Boreal Saga Play é gratuito. Se quiser ajudar, pode doar o quanto desejar.', 'Apoiar o site'),
  'trocas': ('Em preparo', 'Troca de figurinhas repetidas', 'Estamos preparando a troca de figurinhas repetidas entre jogadores. Ainda não há data. Por enquanto, as repetidas viram brasas.', None),
 },
 'en': {
  'conta': ('Feature', 'Optional account to take your album to other devices', 'You can now sign in with your email, no password (a link arrives in your inbox), and take your album and progress to other devices. It is optional, for people aged 13 or older, and you can delete everything whenever you like.', 'Open the Album'),
  '3d-ar': ('Feature', 'Stickers in 3D and augmented reality', 'In the Gallery and the Album, open a sticker and tap "View in 3D and AR": turn it with your finger and, on supported phones, see it on your table. The games on the site are 3D too.', 'See the Gallery'),
  'vr': ('Feature', 'Boreal VR Cinema', 'Watch the stories on a giant screen, with 3D depth and narration, on your phone or in a phone headset.', 'Enter the VR cinema'),
  'reinos': ('Page', 'The Four Realms', 'Asgard, Jotunheim, Muspelheim and Niflheim: the story of each realm, with its crest.', 'See the realms'),
  'personagens': ('Page', 'Characters', 'Gods, giants, trolls, witches, dwarfs, creatures and heroes from the Boreal Saga Play stories in one place.', 'See the characters'),
  'glossario': ('Page', 'Glossary', 'The words of the Norse world explained simply: gods, places, beings and customs.', 'Open the glossary'),
  'progresso': ('Page', 'My progress', 'See how many games you have won, with medals by difficulty. Your progress is saved on this device and goes with you if you use the album account.', 'See my progress'),
  'loja': ('Shop', 'The Boreal Saga Play shop', 'The online shop has its own address, shop.borealsagaplay.com. Reach it from the bag at the top of the site or from the footer.', 'Visit the shop'),
  'apoie': ('Support', 'Support the site', 'Boreal Saga Play is free. If you want to help, you can donate as much as you like.', 'Support the site'),
  'trocas': ('In the works', 'Swapping duplicate stickers', 'We are preparing swaps of duplicate stickers between players. There is no date yet. For now, duplicates turn into embers.', None),
 },
 'no': {
  'conta': ('Funksjon', 'Valgfri konto for å ta albumet med til andre enheter', 'Nå kan du logge inn med e-posten din, uten passord (en lenke kommer i innboksen), og ta albumet og fremgangen med til andre enheter. Det er valgfritt, for personer som er 13 år eller eldre, og du kan slette alt når du vil.', 'Åpne albumet'),
  '3d-ar': ('Funksjon', 'Klistremerker i 3D og utvidet virkelighet', 'I galleriet og albumet kan du åpne et klistremerke og trykke «Se i 3D og AR»: drei det med fingeren, og på støttede mobiler kan du se det på bordet ditt. Spillene på nettstedet er også i 3D.', 'Se galleriet'),
  'vr': ('Funksjon', 'Boreal VR-kino', 'Se historiene på en gigantisk skjerm, med 3D-dybde og fortellerstemme, på mobilen eller i et mobilbrille.', 'Gå inn i VR-kinoen'),
  'reinos': ('Side', 'De fire rikene', 'Asgard, Jotunheim, Muspelheim og Niflheim: historien om hvert rike, med våpenskjoldet sitt.', 'Se rikene'),
  'personagens': ('Side', 'Skikkelser', 'Guder, jotner, troll, hekser, dverger, skapninger og helter fra historiene i Boreal Saga Play på ett sted.', 'Se skikkelsene'),
  'glossario': ('Side', 'Ordliste', 'Ordene fra den nordiske verdenen forklart enkelt: guder, steder, vesener og skikker.', 'Åpne ordlisten'),
  'progresso': ('Side', 'Min fremgang', 'Se hvor mange spill du har vunnet, med medaljer etter vanskelighetsgrad. Fremgangen lagres på denne enheten og følger deg hvis du bruker albumkontoen.', 'Se fremgangen min'),
  'loja': ('Butikk', 'Boreal Saga Play-butikken', 'Nettbutikken har sin egen adresse, shop.borealsagaplay.com. Du kommer dit fra posen øverst på nettstedet eller fra bunnteksten.', 'Besøk butikken'),
  'apoie': ('Støtte', 'Støtt nettstedet', 'Boreal Saga Play er gratis. Hvis du vil hjelpe, kan du gi så mye du ønsker.', 'Støtt nettstedet'),
  'trocas': ('Under arbeid', 'Bytte av dobbelte klistremerker', 'Vi forbereder bytte av dobbelte klistremerker mellom spillere. Det finnes ingen dato ennå. Foreløpig blir dobbelte til glør.', None),
 },
 'es': {
  'conta': ('Función', 'Cuenta opcional para llevar el álbum a otros dispositivos', 'Ahora puedes entrar con tu correo, sin contraseña (te llega un enlace a la bandeja de entrada), y llevar el álbum y el progreso a otros dispositivos. Es opcional, para personas de 13 años o más, y puedes borrarlo todo cuando quieras.', 'Abrir el Álbum'),
  '3d-ar': ('Función', 'Cromos en 3D y realidad aumentada', 'En la Galería y en el Álbum, abre un cromo y toca «Ver en 3D y RA»: gíralo con el dedo y, en móviles compatibles, míralo sobre tu mesa. Los juegos del sitio también son en 3D.', 'Ver la Galería'),
  'vr': ('Función', 'Cine VR Boreal', 'Mira las historias en una pantalla gigante, con profundidad 3D y narración, en el móvil o con unas gafas para móvil.', 'Entrar en el cine VR'),
  'reinos': ('Página', 'Los Cuatro Reinos', 'Asgard, Jotunheim, Muspelheim y Niflheim: la historia de cada reino, con su escudo.', 'Ver los reinos'),
  'personagens': ('Página', 'Personajes', 'Dioses, gigantes, trolls, brujas, enanos, criaturas y héroes de las historias de Boreal Saga Play en un solo lugar.', 'Ver los personajes'),
  'glossario': ('Página', 'Glosario', 'Las palabras del mundo nórdico explicadas de forma sencilla: dioses, lugares, seres y costumbres.', 'Abrir el glosario'),
  'progresso': ('Página', 'Mi progreso', 'Mira cuántos juegos has ganado, con medallas por dificultad. El progreso se guarda en este dispositivo y te acompaña si usas la cuenta del álbum.', 'Ver mi progreso'),
  'loja': ('Tienda', 'La tienda de Boreal Saga Play', 'La tienda online tiene su propia dirección, shop.borealsagaplay.com. Llegas a ella desde la bolsa de la parte superior del sitio o desde el pie de página.', 'Visitar la tienda'),
  'apoie': ('Apoyo', 'Apoya el sitio', 'Boreal Saga Play es gratuito. Si quieres ayudar, puedes donar lo que desees.', 'Apoyar el sitio'),
  'trocas': ('En preparación', 'Intercambio de cromos repetidos', 'Estamos preparando el intercambio de cromos repetidos entre jugadores. Todavía no hay fecha. Por ahora, los repetidos se convierten en brasas.', None),
 },
}
ORDEM = ['conta', '3d-ar', 'vr', 'reinos', 'personagens', 'glossario', 'progresso', 'loja', 'apoie']

def link(lg, k):
    s, p = SL[lg], PRE[lg]
    return {'conta': p + s['album'] + '/#conta', '3d-ar': p + s['galeria'] + '/', 'vr': p + s['vr'] + '/',
            'reinos': p + s['reinos'] + '/', 'personagens': p + s['pers'] + '/', 'glossario': p + s['glos'] + '/',
            'progresso': p + s['prog'] + '/', 'loja': SHOP, 'apoie': p + s['apoio'] + '/'}.get(k)

erros = []
for lg, arq in ARQ.items():
    p = Path(arq)
    if not p.exists():
        erros.append(arq + ': não existe'); continue
    txt = p.read_text(encoding='utf-8')
    partes = txt.split('---', 2)
    if len(partes) < 3:
        erros.append(arq + ': frontmatter não achado'); continue
    fm = yaml.safe_load(partes[1]); corpo = partes[2]
    itens = fm.get('itens') or []
    if any(i.get('id') == 'vr' for i in itens):
        print(lg, '· já estava'); continue
    novos = []
    for k in ORDEM:
        tag, tit, tx, rot = T[lg][k]
        it = {'id': k, 'iso': '2026-11-30', 'data': DATA[lg], 'tag': tag, 'titulo': tit, 'texto': tx}
        it['link'] = link(lg, k); it['rotulo'] = rot
        novos.append(it)
    resto = []
    for i in itens:
        if i.get('id') in ('conta-e-trocas', 'account-and-swaps', 'konto-og-bytte', 'cuenta-e-intercambios'):
            tag, tit, tx, _ = T[lg]['trocas']
            i = {'id': 'trocas', 'iso': '2026-11-30', 'data': DATA[lg], 'tag': tag, 'titulo': tit, 'texto': tx}
        resto.append(i)
    fm['itens'] = novos + resto
    novo = '---\n' + yaml.safe_dump(fm, allow_unicode=True, sort_keys=False, width=100000) + '---' + corpo
    p.write_text(novo, encoding='utf-8')
    print(lg, '· ok,', len(fm['itens']), 'itens')
if erros:
    print('ERROS:'); [print('  !', e) for e in erros]; sys.exit(1)
print('OK. Próximo: python3 publicar.py construir')
