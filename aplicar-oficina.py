#!/usr/bin/env python3
"""Aplica a Oficina Viking, o desafio do dia, os efeitos do álbum, o som ambiente e o app instalável.
Rode na pasta do site (onde está o publicar.py):  python3 aplicar-oficina.py
Seguro para rodar mais de uma vez."""
import hashlib, json, os, re, shutil, sys
BLOCO_BASE = '<script defer src="/g/ambiente.js?v=1"></script>\n<script>\n/* App instalável: o service worker só guarda cópias; as páginas sempre vêm da rede primeiro. */\nwindow.addEventListener(\'beforeinstallprompt\', function (e) { e.preventDefault(); window.__btInstalar = e; document.dispatchEvent(new Event(\'bt:instalar\')); });\nif (\'serviceWorker\' in navigator && location.protocol === \'https:\') window.addEventListener(\'load\', function () { navigator.serviceWorker.register(\'/sw.js\').catch(function () {}); });\n</script>\n'
NOV = {'conteudo/pt/paginas/novidades.md': "- id: desafio-do-dia\n  iso: '2026-12-08'\n  data: 8 de dezembro de 2026\n  tag: Recurso\n  titulo: 'Desafio do dia, sequência e meta da semana'\n  texto: 'Todo dia há um jogo escolhido para todos os leitores (o dia muda à meia-noite da Noruega). Vença-o e ganhe um pacote de figurinhas; a cada 7 dias seguidos, mais dois. Vencer 5 jogos diferentes na semana rende outro pacote. O cartão aparece na vitrine de jogos e na Minha Página.'\n  link: /pt/jogos/\n  rotulo: 'Ver o desafio'\n- id: oficina-viking\n  iso: '2026-12-08'\n  data: 8 de dezembro de 2026\n  tag: Recurso\n  titulo: 'Oficina Viking'\n  texto: 'Escreva seu nome em runas, descubra seu nome viking, veja qual deus nórdico você é, explore o mapa do mundo viking e a linha do tempo das histórias. Dá para baixar e compartilhar a imagem do resultado.'\n  link: /pt/oficina-viking/\n  rotulo: 'Abrir a Oficina'\n- id: descobrir-instalar\n  iso: '2026-12-08'\n  data: 8 de dezembro de 2026\n  tag: Recurso\n  titulo: 'Descobrir jogos, som ambiente e app instalável'\n  texto: 'A vitrine de jogos ganhou os filtros “Novos” e “Para vencer”. As figurinhas raras agora têm efeitos e som ao abrir. Há um botão de som ambiente (vento do norte) e o site pode ser instalado como app no celular. Também há um placar semanal para quem tem conta.'\n  link: /pt/jogos/\n  rotulo: 'Ver os jogos'\n", 'conteudo/en/paginas/news.md': "- id: desafio-do-dia\n  iso: '2026-12-08'\n  data: December 8, 2026\n  tag: Feature\n  titulo: 'Daily challenge, streak and weekly goal'\n  texto: 'Every day one game is picked for all readers (the day changes at midnight in Norway). Win it and get a sticker pack; every 7 days in a row, two more. Winning 5 different games in a week earns another pack. The card appears on the games page and on My Page.'\n  link: /games/\n  rotulo: 'See the challenge'\n- id: oficina-viking\n  iso: '2026-12-08'\n  data: December 8, 2026\n  tag: Feature\n  titulo: 'Viking Workshop'\n  texto: 'Write your name in runes, find your Viking name, see which Norse god you are, and explore the Viking world map and the timeline of stories. You can download and share the result image.'\n  link: /viking-workshop/\n  rotulo: 'Open the Workshop'\n- id: descobrir-instalar\n  iso: '2026-12-08'\n  data: December 8, 2026\n  tag: Feature\n  titulo: 'Discover games, ambient sound and an installable app'\n  texto: 'The games page now has “New” and “Still to win” filters. Rare stickers get effects and sound when opened. There is an ambient sound button (northern wind), and the site can be installed as a phone app. A weekly leaderboard is there for players with an account.'\n  link: /games/\n  rotulo: 'See the games'\n", 'conteudo/no/paginas/nyheter.md': "- id: desafio-do-dia\n  iso: '2026-12-08'\n  data: 8. desember 2026\n  tag: Funksjon\n  titulo: 'Dagens utfordring, rekke og ukens mål'\n  texto: 'Hver dag velges ett spill for alle lesere (dagen skifter ved midnatt i Norge). Vinn det og få en klistremerkepakke; for hver 7. dag på rad kommer to til. Å vinne 5 ulike spill i uka gir en pakke til. Kortet vises på spillsiden og på Min side.'\n  link: /no/spill/\n  rotulo: 'Se utfordringen'\n- id: oficina-viking\n  iso: '2026-12-08'\n  data: 8. desember 2026\n  tag: Funksjon\n  titulo: 'Vikingverksted'\n  texto: 'Skriv navnet ditt i runer, finn vikingnavnet ditt, se hvilken norrøn gud du er, og utforsk vikingverdenens kart og tidslinjen over historiene. Du kan laste ned og dele bildet av resultatet.'\n  link: /no/vikingverksted/\n  rotulo: 'Åpne verkstedet'\n- id: descobrir-instalar\n  iso: '2026-12-08'\n  data: 8. desember 2026\n  tag: Funksjon\n  titulo: 'Oppdag spill, omgivelseslyd og installerbar app'\n  texto: 'Spillsiden har fått filtrene «Nye» og «Ikke vunnet». Sjeldne klistremerker får effekter og lyd når de åpnes. Det finnes en knapp for omgivelseslyd (nordavind), og nettstedet kan installeres som app på telefonen. En ukentlig poengliste er der for spillere med konto.'\n  link: /no/spill/\n  rotulo: 'Se spillene'\n", 'conteudo/es/paginas/novedades.md': "- id: desafio-do-dia\n  iso: '2026-12-08'\n  data: 8 de diciembre de 2026\n  tag: Función\n  titulo: 'Reto del día, racha y meta de la semana'\n  texto: 'Cada día se elige un juego para todos los lectores (el día cambia a medianoche en Noruega). Supéralo y consigue un sobre de cromos; cada 7 días seguidos, dos más. Superar 5 juegos distintos en la semana da otro sobre. La tarjeta aparece en la página de juegos y en Mi página.'\n  link: /es/juegos/\n  rotulo: 'Ver el reto'\n- id: oficina-viking\n  iso: '2026-12-08'\n  data: 8 de diciembre de 2026\n  tag: Función\n  titulo: 'Taller vikingo'\n  texto: 'Escribe tu nombre en runas, descubre tu nombre vikingo, mira qué dios nórdico eres y explora el mapa del mundo vikingo y la línea del tiempo de las historias. Puedes descargar y compartir la imagen del resultado.'\n  link: /es/taller-vikingo/\n  rotulo: 'Abrir el taller'\n- id: descobrir-instalar\n  iso: '2026-12-08'\n  data: 8 de diciembre de 2026\n  tag: Función\n  titulo: 'Descubrir juegos, sonido ambiente y app instalable'\n  texto: 'La página de juegos tiene ahora los filtros «Nuevos» y «Por superar». Los cromos raros tienen efectos y sonido al abrirse. Hay un botón de sonido ambiente (viento del norte) y el sitio se puede instalar como app en el móvil. Hay también una clasificación semanal para quien tiene cuenta.'\n  link: /es/juegos/\n  rotulo: 'Ver los juegos'\n"}
AQUI = os.path.dirname(os.path.abspath(__file__))
PAC = os.path.join(AQUI, "pacote")
RAIZ = os.getcwd()
if not os.path.exists(os.path.join(RAIZ, "publicar.py")):
    sys.exit("Rode este script dentro da pasta do site (a que tem o publicar.py).")
M = json.load(open(os.path.join(AQUI, "manifesto.json")))
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
def ler(p): return open(os.path.join(RAIZ, p), encoding="utf-8").read()
def gravar(p, s): open(os.path.join(RAIZ, p), "w", encoding="utf-8").write(s)
ok = 0; avisos = []

# 1) arquivos novos: sempre copiados
for f in M["novos"]:
    d = os.path.join(RAIZ, f); os.makedirs(os.path.dirname(d), exist_ok=True); shutil.copy(os.path.join(PAC, f), d); ok += 1

# 2) arquivos existentes trocados por inteiro, só se estão como eu esperava (ou já atualizados)
for f, antigo in M["trocar"].items():
    d = os.path.join(RAIZ, f)
    atual = sha(d) if os.path.exists(d) else None
    if atual == M["novo_sha"][f]: ok += 1; continue
    if atual == antigo:
        shutil.copy(os.path.join(PAC, f), d); ok += 1
    else:
        shutil.copy(os.path.join(PAC, f), d + ".novo")
        avisos.append(f + " foi alterado por você depois da minha cópia; salvei a versão nova em " + f + ".novo (não troquei).")

# 3) publicar.py: copiar sw.js para a raiz do site
s = ler("publicar.py")
if '"sw.js"' not in s:
    a = 'for extra in ("_headers", "_redirects"):'
    if s.count(a) != 1: avisos.append("publicar.py: trecho dos arquivos de raiz não encontrado")
    else: gravar("publicar.py", s.replace(a, 'for extra in ("_headers", "_redirects", "sw.js"):')); ok += 1
else: ok += 1

# 4) _headers
s = ler("_headers")
if "/sw.js" not in s: gravar("_headers", s.rstrip("\n") + "\n\n/sw.js\n  Cache-Control: no-cache\n"); ok += 1
else: ok += 1

# 5) base.html: som ambiente + service worker
s = ler("temas/boreal/base.html")
if "ambiente.js" not in s:
    if s.count("</body>") != 1: avisos.append("base.html: </body> não encontrado")
    else: gravar("temas/boreal/base.html", s.replace("</body>", BLOCO_BASE + "</body>")); ok += 1
else: ok += 1

# 6) boreal.yaml: páginas da Oficina e links do rodapé
S = {"pt": ["oficina-viking","seu-nome-em-runas","seu-nome-viking","qual-deus-nordico-voce-e","mapa-do-mundo-viking","linha-do-tempo-viking"],
     "en": ["viking-workshop","your-name-in-runes","your-viking-name","which-norse-god-are-you","viking-world-map","viking-timeline"],
     "no": ["vikingverksted","navnet-ditt-i-runer","vikingnavnet-ditt","hvilken-norron-gud-er-du","vikingverdenens-kart","vikingtidens-tidslinje"],
     "es": ["taller-vikingo","tu-nombre-en-runas","tu-nombre-vikingo","que-dios-nordico-eres","mapa-del-mundo-vikingo","linea-del-tiempo-vikinga"]}
KS = ["hub","runas","nome","deus","mapa","linha"]
FOOT = [("      - { rotulo: Minha Página, url: /pt/minha-pagina/ }\n", "      - { rotulo: Oficina Viking, url: /pt/oficina-viking/ }\n"),
        ("      - { rotulo: My Page, url: /my-page/ }\n", "      - { rotulo: Viking Workshop, url: /viking-workshop/ }\n"),
        ("      - { rotulo: Min side, url: /no/min-side/ }\n", "      - { rotulo: Vikingverksted, url: /no/vikingverksted/ }\n"),
        ("      - { rotulo: Mi página, url: /es/mi-pagina/ }\n", "      - { rotulo: Taller vikingo, url: /es/taller-vikingo/ }\n")]
y = ler("boreal.yaml")
if "of_hub:" not in y:
    partes = re.split(r"(?m)^(?=  paginas:\n)", y)
    if len(partes) != 5: avisos.append("boreal.yaml: esperava 4 blocos `paginas`, achei %d; não mexi" % (len(partes) - 1))
    else:
        out = partes[0]
        for L, p in zip(["pt","en","no","es"], partes[1:]):
            add = "".join("    of_%s: %s\n" % (k, v) for k, v in zip(KS, S[L]))
            p = re.sub(r"(?m)^(    album: [^\n]*\n)", lambda m: m.group(1) + add, p, count=1)
            out += p
        for a, b in FOOT:
            if y.count(a) == 1 and b not in out: out = out.replace(a, a + b)
        gravar("boreal.yaml", out); ok += 1
else: ok += 1

# 7) Novidades nos 4 idiomas
for f, bloco in NOV.items():
    if not os.path.exists(os.path.join(RAIZ, f)): avisos.append(f + " não existe"); continue
    s = ler(f)
    if "id: desafio-do-dia" in s: ok += 1; continue
    if s.count("itens:\n") != 1: avisos.append(f + ": lista `itens:` não encontrada"); continue
    s = s.replace("itens:\n", "itens:\n" + bloco, 1)
    s = re.sub(r"(?m)^atualizado: .*$", "atualizado: 08-12-2026", s, count=1)
    gravar(f, s); ok += 1

print("Pronto: %d itens aplicados." % ok)
for a in avisos: print("AVISO:", a)
