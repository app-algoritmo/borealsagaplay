#!/usr/bin/env python3
# Aplica o lote 63: entradas jogo_<chave> no boreal.yaml (pt, en, no, es) e temas em jogos/tela.js.
# Rode dentro de ~/Documents/borealsagaplay, depois de descompactar o zip. Pode rodar mais de uma vez.
import json, re, sys
from pathlib import Path
D = json.loads('{"old_es": {"valemon": "juego-el-laberinto-de-hielo", "scar": "juego-el-recinto-de-piedras", "tanngrisnir": "juego-el-carro-de-los-machos-cabrios", "uunartoq": "juego-el-rumbo-por-el-sol", "barcodepedra": "juego-la-cadena-de-la-reina", "absalon": "juego-piedras-para-havn", "alfheim": "juego-luz-y-sombra", "catoira": "juego-la-defensa-de-las-torres", "grogaldr": "juego-los-nueve-hechizos", "herjolfsnes": "juego-el-tejido-de-lana", "floki": "juego-heno-antes-del-invierno", "dovregato": "juego-la-cena-de-los-trolls", "kylver": "juego-el-orden-del-futhark"}, "keys": ["ismantorp", "gudme", "woodstown", "blomsholm", "westness", "glaumbaer", "hemings", "fotevik", "curonios", "anundshog", "gettlinge", "sparlosa", "ledberg"], "stems": {"pt": {"ismantorp": "jogo-as-marcas-dos-nove-portoes", "gudme": "jogo-o-ouro-do-grande-salao", "woodstown": "jogo-os-vestigios-do-longphort", "blomsholm": "jogo-as-pedras-do-navio", "westness": "jogo-as-pecas-do-tumulo", "glaumbaer": "jogo-a-madeira-da-casa", "hemings": "jogo-as-nozes-do-rei", "fotevik": "jogo-o-escudo-na-praia", "curonios": "jogo-a-prata-do-resgate", "anundshog": "jogo-as-pedras-do-monte", "gettlinge": "jogo-o-granito-e-o-calcario", "sparlosa": "jogo-ler-ver-e-propor", "ledberg": "jogo-inscricao-formula-e-imagem"}, "en": {"ismantorp": "game-the-marks-of-the-nine-gates", "gudme": "game-the-gold-of-the-great-hall", "woodstown": "game-the-traces-of-the-longphort", "blomsholm": "game-the-stones-of-the-ship", "westness": "game-the-pieces-of-the-grave", "glaumbaer": "game-the-timber-of-the-house", "hemings": "game-the-king-s-nuts", "fotevik": "game-the-shield-on-the-beach", "curonios": "game-the-ransom-silver", "anundshog": "game-the-stones-of-the-mound", "gettlinge": "game-the-granite-and-the-limestone", "sparlosa": "game-read-see-and-propose", "ledberg": "game-inscription-formula-and-image"}, "no": {"ismantorp": "spill-merkene-ved-de-ni-portene", "gudme": "spill-gullet-i-den-store-hallen", "woodstown": "spill-sporene-etter-longphorten", "blomsholm": "spill-steinene-i-skipet", "westness": "spill-delene-fra-graven", "glaumbaer": "spill-tommeret-til-huset", "hemings": "spill-kongens-notter", "fotevik": "spill-skjoldet-pa-stranden", "curonios": "spill-losepengene-i-solv", "anundshog": "spill-steinene-i-haugen", "gettlinge": "spill-granitten-og-kalksteinen", "sparlosa": "spill-lese-se-og-foresla", "ledberg": "spill-innskrift-formel-og-bilde"}, "es": {"ismantorp": "juego-las-marcas-de-las-nueve-puertas", "gudme": "juego-el-oro-del-gran-salon", "woodstown": "juego-los-vestigios-del-longphort", "blomsholm": "juego-las-piedras-del-barco", "westness": "juego-las-piezas-de-la-tumba", "glaumbaer": "juego-la-madera-de-la-casa", "hemings": "juego-las-nueces-del-rey", "fotevik": "juego-el-escudo-en-la-playa", "curonios": "juego-la-plata-del-rescate", "anundshog": "juego-las-piedras-del-monticulo", "gettlinge": "juego-el-granito-y-la-caliza", "sparlosa": "juego-leer-ver-y-proponer", "ledberg": "juego-inscripcion-formula-e-imagen"}}, "cor": {"ismantorp": "viking", "gudme": "viking", "woodstown": "viking", "blomsholm": "viking", "westness": "viking", "glaumbaer": "viking", "hemings": "sagas", "fotevik": "sagas", "curonios": "viking", "anundshog": "viking", "gettlinge": "viking", "sparlosa": "viking", "ledberg": "viking"}}')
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
NOVO = Path('lote63-dados/tela.js')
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
