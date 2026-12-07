#!/usr/bin/env python3
# Aplica o lote 71: entradas jogo_<chave> no boreal.yaml (pt, en, no, es) e temas em jogos/tela.js.
# Rode dentro de ~/Documents/borealsagaplay, depois de descompactar o zip. Pode rodar mais de uma vez.
import json, re, sys
from pathlib import Path
D = json.loads('{"keys": ["svartedauen", "gufihtar", "crovan", "kontor", "runediktet", "cuaran", "gestilren", "birkarlar", "birgitta", "valborg", "paskkarring", "tonttu", "sauna"], "stems": {"pt": {"svartedauen": "jogo-as-tochas-do-cais-deserto", "gufihtar": "jogo-as-luzes-escondidas-nos-montes", "crovan": "jogo-as-tochas-da-colina-de-skyhill", "kontor": "jogo-os-fardos-de-peixe-seco-do-cais", "runediktet": "jogo-as-pedras-de-runas-do-templo", "cuaran": "jogo-a-corrida-do-rei-de-dublin", "gestilren": "jogo-o-escudo-do-campo-de-1210", "birkarlar": "jogo-a-cesta-do-comerciante-da-laponia", "birgitta": "jogo-as-tres-caixas-de-vadstena", "valborg": "jogo-as-fogueiras-nas-colinas", "paskkarring": "jogo-os-cartoes-de-pascoa-na-rua", "tonttu": "jogo-a-tigela-de-mingau-do-tonttu", "sauna": "jogo-as-pedras-quentes-e-o-loyly"}, "en": {"svartedauen": "game-the-torches-of-the-deserted-quay", "gufihtar": "game-the-lights-hidden-in-the-mounds", "crovan": "game-the-torches-of-sky-hill", "kontor": "game-the-bundles-of-dried-fish-on-the-quay", "runediktet": "game-the-rune-stones-of-the-temple", "cuaran": "game-the-run-of-the-king-of-dublin", "gestilren": "game-the-shield-on-the-field-of-1210", "birkarlar": "game-the-merchant-s-basket-of-lapland", "birgitta": "game-the-three-boxes-of-vadstena", "valborg": "game-the-bonfires-on-the-hills", "paskkarring": "game-the-easter-cards-in-the-street", "tonttu": "game-the-tonttu-s-bowl-of-porridge", "sauna": "game-the-hot-stones-and-the-loyly"}, "no": {"svartedauen": "spill-faklene-pa-den-ode-kaia", "gufihtar": "spill-lysene-skjult-i-haugene", "crovan": "spill-faklene-pa-skyhill", "kontor": "spill-torrfiskbyltene-pa-kaia", "runediktet": "spill-runesteinene-i-tempelet", "cuaran": "spill-lopet-til-kongen-av-dublin", "gestilren": "spill-skjoldet-pa-marka-i-1210", "birkarlar": "spill-kjopmannens-kurv-i-lappland", "birgitta": "spill-de-tre-boksene-i-vadstena", "valborg": "spill-balene-pa-asene", "paskkarring": "spill-paskekortene-i-gata", "tonttu": "spill-tonttuens-grotbolle", "sauna": "spill-de-varme-steinene-og-loyly"}, "es": {"svartedauen": "juego-las-antorchas-del-muelle-desierto", "gufihtar": "juego-las-luces-escondidas-en-los-monticulos", "crovan": "juego-las-antorchas-de-skyhill", "kontor": "juego-los-fardos-de-pescado-seco-del-muelle", "runediktet": "juego-las-piedras-de-runas-del-templo", "cuaran": "juego-la-carrera-del-rey-de-dublin", "gestilren": "juego-el-escudo-del-campo-de-1210", "birkarlar": "juego-la-cesta-del-comerciante-de-laponia", "birgitta": "juego-las-tres-cajas-de-vadstena", "valborg": "juego-las-hogueras-en-las-colinas", "paskkarring": "juego-las-tarjetas-de-pascua-en-la-calle", "tonttu": "juego-el-cuenco-de-papilla-del-tonttu", "sauna": "juego-las-piedras-calientes-y-el-loyly"}}, "cor": {"svartedauen": "sagas", "gufihtar": "contos", "crovan": "viking", "kontor": "sagas", "runediktet": "mitos", "cuaran": "viking", "gestilren": "sagas", "birkarlar": "sagas", "birgitta": "sagas", "valborg": "contos", "paskkarring": "contos", "tonttu": "contos", "sauna": "contos"}}')
Y = Path('boreal.yaml'); T = Path('jogos/tela.js')
if not Y.exists() or not T.exists():
    sys.exit('Rode este script dentro de ~/Documents/borealsagaplay')
y = Y.read_text(encoding='utf-8')
if ('    jogo_%s:' % D['keys'][0]) in y:
    print('boreal.yaml: ja aplicado')
else:
    ancoras = {'pt': '    jogo_ljotr: jogo-o-circulo-de-pedras\n', 'en': '    jogo_ljotr: game-the-circle-of-stones\n', 'no': '    jogo_ljotr: spill-steinringen\n'}
    for l, a in ancoras.items():
        assert y.count(a) == 1, 'ancora nao encontrada: ' + l
        y = y.replace(a, a + ''.join('    jogo_%s: %s\n' % (k, D['stems'][l][k]) for k in D['keys']))
    i = y.index('\nes:\n'); j = y.index('  curiosidades: []', i)
    y = y[:j] + ''.join('    jogo_%s: %s\n' % (k, D['stems']['es'][k]) for k in D['keys']) + y[j:]
    Y.write_text(y, encoding='utf-8'); print('boreal.yaml: %d jogos x 4 idiomas' % len(D['keys']))
t = T.read_text(encoding='utf-8')
m = re.search(r'var TEMAS = (\{.*?\});', t)
temas = json.loads(m.group(1))
novos = {'jogo-' + k: D['cor'][k] for k in D['keys']}
if all(temas.get(k) == v for k, v in novos.items()):
    print('tela.js: ja aplicado')
else:
    temas.update(novos)
    t = t.replace(m.group(0), 'var TEMAS = ' + json.dumps(dict(sorted(temas.items())), separators=(',', ':')) + ';')
    T.write_text(t, encoding='utf-8'); print('tela.js: %d temas' % len(novos))
