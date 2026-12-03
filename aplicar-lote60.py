#!/usr/bin/env python3
# Aplica o lote 60: entradas jogo_<chave> no boreal.yaml (pt, en, no, es) e temas em jogos/tela.js.
# Rode dentro de ~/Documents/borealsagaplay, depois de descompactar o zip. Pode rodar mais de uma vez.
import json, re, sys
from pathlib import Path
D = json.loads('{"old_es": {"rindr": "juego-el-camino-hasta-rindr", "svarfdaela": "juego-las-piezas-del-valle", "thorkell": "juego-los-sellos-de-plata", "vittra": "juego-la-leche-de-la-vittra", "bravellir": "juego-la-flota-de-bravellir", "nesjar": "juego-el-fiordo-tomado", "bjarnar": "juego-el-mensaje-falsificado", "finfolk": "juego-las-monedas-de-los-finfolk", "gullthoris": "juego-las-monedas-del-dragon", "hogboon": "juego-la-puerta-del-monticulo", "vinland": "juego-el-mapa-y-la-copia", "nott": "juego-dia-y-noche", "papar": "juego-los-odres-de-los-papar"}, "keys": ["skogafoss", "dimmuborgir", "asbyrgi", "grimsey", "heddal", "tinganes", "reynisdrangar", "seljalandsfoss", "latrabjarg", "gullfoss", "trolltunga", "hornstrandir", "thrihnukagigur"], "stems": {"pt": {"skogafoss": "jogo-o-bau-de-thrasi", "dimmuborgir": "jogo-as-chamas-do-campo-de-lava", "asbyrgi": "jogo-as-runas-da-ferradura", "grimsey": "jogo-as-pecas-de-fiske", "heddal": "jogo-as-pedras-da-fundacao", "tinganes": "jogo-as-pedras-do-ting", "reynisdrangar": "jogo-os-trolls-de-pedra", "seljalandsfoss": "jogo-a-bacia-sob-a-queda", "latrabjarg": "jogo-a-corda-no-ritmo", "gullfoss": "jogo-cada-frase-na-sua-fonte", "trolltunga": "jogo-a-trilha-ate-a-ponta", "hornstrandir": "jogo-as-pegadas-da-raposa", "thrihnukagigur": "jogo-a-cabine-na-camara"}, "en": {"skogafoss": "game-thrasi-s-chest", "dimmuborgir": "game-the-flames-of-the-lava-field", "asbyrgi": "game-the-runes-of-the-horseshoe", "grimsey": "game-fiske-s-chess-pieces", "heddal": "game-the-stones-of-the-foundation", "tinganes": "game-the-stones-of-the-ting", "reynisdrangar": "game-the-stone-trolls", "seljalandsfoss": "game-the-basin-under-the-fall", "latrabjarg": "game-the-rope-in-rhythm", "gullfoss": "game-every-phrase-in-its-source", "trolltunga": "game-the-trail-to-the-tip", "hornstrandir": "game-the-fox-tracks", "thrihnukagigur": "game-the-cabin-in-the-chamber"}, "no": {"skogafoss": "spill-thrasis-kiste", "dimmuborgir": "spill-flammene-i-lavafeltet", "asbyrgi": "spill-runene-i-hesteskoen", "grimsey": "spill-fiskes-sjakkbrikker", "heddal": "spill-steinene-i-grunnmuren", "tinganes": "spill-tingets-steiner", "reynisdrangar": "spill-steintrollene", "seljalandsfoss": "spill-bassenget-under-fallet", "latrabjarg": "spill-tauet-i-takt", "gullfoss": "spill-hver-setning-i-sin-kilde", "trolltunga": "spill-stien-ut-til-tuppen", "hornstrandir": "spill-revesporene", "thrihnukagigur": "spill-kabinen-i-kammeret"}, "es": {"skogafoss": "juego-el-cofre-de-thrasi", "dimmuborgir": "juego-las-llamas-del-campo-de-lava", "asbyrgi": "juego-las-runas-de-la-herradura", "grimsey": "juego-las-piezas-de-fiske", "heddal": "juego-las-piedras-de-los-cimientos", "tinganes": "juego-las-piedras-del-ting", "reynisdrangar": "juego-los-trols-de-piedra", "seljalandsfoss": "juego-la-cuenca-bajo-la-caida", "latrabjarg": "juego-la-cuerda-al-ritmo", "gullfoss": "juego-cada-frase-en-su-fuente", "trolltunga": "juego-el-sendero-hasta-la-punta", "hornstrandir": "juego-las-huellas-del-zorro", "thrihnukagigur": "juego-la-cabina-en-la-camara"}}, "cor": {"skogafoss": "contos", "dimmuborgir": "contos", "asbyrgi": "contos", "grimsey": "viking", "heddal": "viking", "tinganes": "viking", "reynisdrangar": "contos", "seljalandsfoss": "contos", "latrabjarg": "viking", "gullfoss": "viking", "trolltunga": "contos", "hornstrandir": "contos", "thrihnukagigur": "viking"}}')
Y = Path('boreal.yaml'); T = Path('jogos/tela.js')
if not Y.exists() or not T.exists():
    sys.exit('Rode este script dentro de ~/Documents/borealsagaplay')
y = Y.read_text(encoding='utf-8')
if ('    jogo_%s:' % D['keys'][0]) in y:
    print('boreal.yaml: ja aplicado')
else:
    ancoras = {'pt': '    jogo_tratado: jogo-pergaminho-selo-e-pena\n', 'en': '    jogo_tratado: game-scroll-seal-and-quill\n', 'no': '    jogo_tratado: spill-pergament-segl-og-fjaerpenn\n'}
    for l, a in ancoras.items():
        assert y.count(a) == 1, 'ancora nao encontrada: ' + l
        y = y.replace(a, a + ''.join('    jogo_%s: %s\n' % (k, D['stems'][l][k]) for k in D['keys']))
    i = y.index('\nes:\n'); j = y.index('  curiosidades: []', i)
    y = y[:j] + ''.join('    jogo_%s: %s\n' % (k, D['stems']['es'][k]) for k in D['keys']) + y[j:]
    Y.write_text(y, encoding='utf-8'); print('boreal.yaml: %d jogos x 4 idiomas' % len(D['keys']))
y = Y.read_text(encoding='utf-8')
primeira = list(D['old_es'])[0] if D['old_es'] else None
i = y.index('\nes:\n'); j = y.index('  curiosidades: []', i)
if not primeira or ('    jogo_%s:' % primeira) in y[i:j]:
    print('boreal.yaml (es dos jogos antigos): ja aplicado')
else:
    y = y[:j] + ''.join('    jogo_%s: %s\n' % (k, v) for k, v in D['old_es'].items()) + y[j:]
    Y.write_text(y, encoding='utf-8'); print('boreal.yaml: %d jogos antigos em es' % len(D['old_es']))
# --- tela.js: instala a versao nova (suporte a controle/joystick) preservando os TEMAS atuais e acrescentando os novos
NOVO = Path('lote60-dados/tela.js')
t = T.read_text(encoding='utf-8')
m = re.search(r'var TEMAS = (\{.*?\});', t)
temas = json.loads(m.group(1))
novos = {'jogo-' + k: D['cor'][k] for k in D['keys']}
if NOVO.exists():
    n = NOVO.read_text(encoding='utf-8')
    assert 'lerControle' in n, 'tela.js novo invalido'
    mn = re.search(r'var TEMAS = (\{.*?\});', n)
    temas.update(novos)
    n = n.replace(mn.group(0), 'var TEMAS = ' + json.dumps(dict(sorted(temas.items())), separators=(',', ':')) + ';')
    T.write_text(n, encoding='utf-8'); NOVO.unlink()
    try: NOVO.parent.rmdir()
    except OSError: pass
    print('tela.js: versao com suporte a controle instalada, %d temas novos' % len(novos))
elif all(temas.get(k) == v for k, v in novos.items()):
    print('tela.js: ja aplicado')
else:
    temas.update(novos)
    t = t.replace(m.group(0), 'var TEMAS = ' + json.dumps(dict(sorted(temas.items())), separators=(',', ':')) + ';')
    T.write_text(t, encoding='utf-8'); print('tela.js: %d temas' % len(novos))

# --- Novidades
exec(compile('#!/usr/bin/env python3\n# Acrescenta a novidade "Jogos de explorar e de alcançar" nas 4 páginas de Novidades. Idempotente.\nimport sys\nfrom pathlib import Path\nimport yaml\n\nARQ = {\'pt\': \'conteudo/pt/paginas/novidades.md\', \'en\': \'conteudo/en/paginas/news.md\',\n       \'no\': \'conteudo/no/paginas/nyheter.md\', \'es\': \'conteudo/es/paginas/novedades.md\'}\nLINK = {\'pt\': \'/pt/jogos/\', \'en\': \'/games/\', \'no\': \'/no/spill/\', \'es\': \'/es/juegos/\'}\nDATA = {\'pt\': \'3 de dezembro de 2026\', \'en\': \'December 3, 2026\', \'no\': \'3. desember 2026\', \'es\': \'3 de diciembre de 2026\'}\nT = {\n \'pt\': (\'Recurso\', \'Novos jogos: explorar e alcançar\', \'Agora há jogos em que você caminha pelo cenário 3D. Em uns, você explora o lugar atrás de objetos escondidos, fugindo de um perigo que vaga por ali. Em outros, você estica o braço, pega objetos, leva cada um à base certa e abre um portão. Funcionam com o dedo na tela, com o teclado ou com controle, e chegam aos poucos junto das histórias novas.\', \'Ver os jogos\'),\n \'en\': (\'Feature\', \'New games: explore and reach\', \'There are now games where you walk through the 3D scene. In some, you explore the place for hidden objects while fleeing a danger that roams there. In others, you reach out, pick up objects, take each to the right base and open a gate. They work with a finger on the screen, with the keyboard or with a controller, and arrive gradually alongside the new stories.\', \'See the games\'),\n \'no\': (\'Funksjon\', \'Nye spill: utforsk og rekk\', \'Nå finnes det spill der du går rundt i 3D-scenen. I noen utforsker du stedet etter skjulte gjenstander mens du flykter fra en fare som vandrer der. I andre rekker du ut armen, tar gjenstander, bærer hver til riktig sokkel og åpner en port. De fungerer med fingeren på skjermen, med tastaturet eller med spillkontroller, og kommer litt etter litt sammen med de nye historiene.\', \'Se spillene\'),\n \'es\': (\'Función\', \'Juegos nuevos: explorar y alcanzar\', \'Ahora hay juegos en los que caminas por el escenario 3D. En unos, exploras el lugar en busca de objetos escondidos mientras huyes de un peligro que vaga por allí. En otros, estiras el brazo, tomas objetos, llevas cada uno a la base correcta y abres una puerta. Funcionan con el dedo en la pantalla, con el teclado o con mando, y llegan poco a poco junto con las historias nuevas.\', \'Ver los juegos\'),\n}\nerros = []\nfor lg, arq in ARQ.items():\n    p = Path(arq)\n    if not p.exists():\n        erros.append(arq + \': não existe\'); continue\n    partes = p.read_text(encoding=\'utf-8\').split(\'---\', 2)\n    if len(partes) < 3:\n        erros.append(arq + \': frontmatter não achado\'); continue\n    fm = yaml.safe_load(partes[1]); corpo = partes[2]\n    itens = fm.get(\'itens\') or []\n    if any(i.get(\'id\') == \'jogos-explorar-alcancar\' for i in itens):\n        print(lg, \'· já estava\'); continue\n    tag, tit, tx, rot = T[lg]\n    it = {\'id\': \'jogos-explorar-alcancar\', \'iso\': \'2026-12-03\', \'data\': DATA[lg], \'tag\': tag, \'titulo\': tit, \'texto\': tx, \'link\': LINK[lg], \'rotulo\': rot}\n    fm[\'itens\'] = [it] + itens\n    fm[\'atualizado\'] = \'03-12-2026\'\n    p.write_text(\'---\\n\' + yaml.safe_dump(fm, allow_unicode=True, sort_keys=False, width=100000) + \'---\' + corpo, encoding=\'utf-8\')\n    print(lg, \'· ok,\', len(fm[\'itens\']), \'itens\')\nif erros:\n    print(\'ERROS:\'); [print(\'  !\', e) for e in erros]; sys.exit(1)\nprint(\'OK.\')\n', "novidades", "exec"))
