#!/usr/bin/env python3
# Aplica o lote 62: entradas jogo_<chave> no boreal.yaml (pt, en, no, es) e temas em jogos/tela.js.
# Rode dentro de ~/Documents/borealsagaplay, depois de descompactar o zip. Pode rodar mais de uma vez.
import json, re, sys
from pathlib import Path
D = json.loads('{"old_es": {"recitador": "juego-la-roca-de-la-ley", "ramsund": "juego-la-vuelta-de-la-serpiente", "skidbladnir": "juego-el-barco-en-el-bolsillo", "urnes": "juego-las-tablas-del-portal", "contraria": "juego-contra-la-corriente", "aurvandil": "juego-el-rio-de-hielo", "canuto": "juego-la-flota-del-limfjord", "floamanna": "juego-provisiones-en-groenlandia", "fyrkat": "juego-la-excavacion-del-fuerte", "helgo": "juego-donde-esta-el-buda", "hlidskjalf": "juego-el-trono-de-lo-alto", "magnuslyrskov": "juego-el-hacha-hel", "freddy": "juego-el-violin-que-hace-bailar"}, "keys": ["hereward", "dirraquio", "sviatoslav", "khordadbeh", "liutprand", "roger", "helgea", "nisa", "rus1043", "stenkil", "ibnrusta", "caspio", "sveinn"], "stems": {"pt": {"hereward": "jogo-a-calcada-nos-pantanos", "dirraquio": "jogo-as-insignias-do-acampamento", "sviatoslav": "jogo-os-sinais-do-dnieper", "khordadbeh": "jogo-as-peles-do-mercado", "liutprand": "jogo-os-tecidos-de-purpura", "roger": "jogo-os-estandartes-das-cidades", "helgea": "jogo-a-represa-de-turfa", "nisa": "jogo-o-tambor-do-drekinn", "rus1043": "jogo-o-barco-de-tronco", "stenkil": "jogo-cada-afirmacao-no-seu-tema", "ibnrusta": "jogo-cada-frase-na-sua-gaveta", "caspio": "jogo-os-pontos-de-controle", "sveinn": "jogo-os-decretos-do-rei"}, "en": {"hereward": "game-the-causeway-in-the-fens", "dirraquio": "game-the-insignia-of-the-camp", "sviatoslav": "game-the-signs-of-the-dnieper", "khordadbeh": "game-the-furs-of-the-market", "liutprand": "game-the-purple-cloths", "roger": "game-the-banners-of-the-cities", "helgea": "game-the-peat-dam", "nisa": "game-the-drum-of-the-drekinn", "rus1043": "game-the-log-boat", "stenkil": "game-every-claim-in-its-theme", "ibnrusta": "game-every-sentence-in-its-drawer", "caspio": "game-the-checkpoints", "sveinn": "game-the-king-s-decrees"}, "no": {"hereward": "spill-veien-gjennom-myrene", "dirraquio": "spill-insigniene-i-leiren", "sviatoslav": "spill-tegnene-ved-dnepr", "khordadbeh": "spill-pelsene-pa-markedet", "liutprand": "spill-de-purpurfargede-stoffene", "roger": "spill-bannerne-til-byene", "helgea": "spill-torvdemningen", "nisa": "spill-trommen-pa-drekinn", "rus1043": "spill-tommerbaten", "stenkil": "spill-hver-pastand-i-sitt-tema", "ibnrusta": "spill-hver-setning-i-sin-skuff", "caspio": "spill-sjekkpunktene", "sveinn": "spill-kongens-dekreter"}, "es": {"hereward": "juego-la-calzada-en-los-pantanos", "dirraquio": "juego-las-insignias-del-campamento", "sviatoslav": "juego-las-senales-del-dnieper", "khordadbeh": "juego-las-pieles-del-mercado", "liutprand": "juego-los-tejidos-de-purpura", "roger": "juego-los-estandartes-de-las-ciudades", "helgea": "juego-la-represa-de-turba", "nisa": "juego-el-tambor-del-drekinn", "rus1043": "juego-el-barco-de-tronco", "stenkil": "juego-cada-afirmacion-en-su-tema", "ibnrusta": "juego-cada-frase-en-su-cajon", "caspio": "juego-los-puntos-de-control", "sveinn": "juego-los-decretos-del-rey"}}, "cor": {"hereward": "viking", "dirraquio": "viking", "sviatoslav": "sagas", "khordadbeh": "viking", "liutprand": "viking", "roger": "sagas", "helgea": "sagas", "nisa": "sagas", "rus1043": "sagas", "stenkil": "sagas", "ibnrusta": "sagas", "caspio": "viking", "sveinn": "viking"}}')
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
NOVO = Path('lote62-dados/tela.js')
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
