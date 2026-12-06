#!/usr/bin/env python3
# Aplica o lote 69: entradas jogo_<chave> no boreal.yaml (pt, en, no, es) e temas em jogos/tela.js.
# Rode dentro de ~/Documents/borealsagaplay, depois de descompactar o zip. Pode rodar mais de uma vez.
import json, re, sys
from pathlib import Path
D = json.loads('{"keys": ["jomali", "thorleifr", "bilskirnir", "dnieper", "hnoss", "elveskud", "yngvar", "skuggabaldur", "fostbraedra", "heidarviga", "thidreks", "slidr", "vardtrad"], "stems": {"pt": {"jomali": "jogo-as-moedas-do-recinto", "thorleifr": "jogo-as-runas-de-thingvellir", "bilskirnir": "jogo-as-faiscas-do-salao-de-thor", "dnieper": "jogo-os-fardos-das-corredeiras", "hnoss": "jogo-os-tesouros-da-filha-de-freyja", "elveskud": "jogo-os-presentes-dos-elfos", "yngvar": "jogo-os-aneis-das-serpentes", "skuggabaldur": "jogo-a-corrida-dos-peixes-secos", "fostbraedra": "jogo-os-homens-de-thorarinn", "heidarviga": "jogo-a-compensacao-da-charneca", "thidreks": "jogo-os-remos-de-vilkinus", "slidr": "jogo-o-rio-e-o-salao-dos-mortos", "vardtrad": "jogo-as-jarras-da-arvore-guardia"}, "en": {"jomali": "game-the-coins-of-the-enclosure", "thorleifr": "game-the-runes-of-thingvellir", "bilskirnir": "game-the-sparks-of-thor-s-hall", "dnieper": "game-the-bundles-of-the-rapids", "hnoss": "game-the-treasures-of-freyja-s-daughter", "elveskud": "game-the-gifts-of-the-elves", "yngvar": "game-the-rings-of-the-serpents", "skuggabaldur": "game-the-run-of-the-dried-fish", "fostbraedra": "game-thorarinn-s-men", "heidarviga": "game-the-compensation-of-the-moor", "thidreks": "game-the-oars-of-vilkinus", "slidr": "game-the-river-and-the-hall-of-the-dead", "vardtrad": "game-the-jugs-of-the-guardian-tree"}, "no": {"jomali": "spill-myntene-i-inngjerdingen", "thorleifr": "spill-runene-pa-thingvellir", "bilskirnir": "spill-gnistene-fra-thors-hall", "dnieper": "spill-sekkene-ved-stryene", "hnoss": "spill-skattene-til-freyjas-datter", "elveskud": "spill-gavene-fra-alvene", "yngvar": "spill-ringene-til-ormene", "skuggabaldur": "spill-lopet-med-torrfisken", "fostbraedra": "spill-thorarinns-menn", "heidarviga": "spill-botene-fra-heia", "thidreks": "spill-arene-til-vilkinus", "slidr": "spill-elva-og-hallen-til-de-dode", "vardtrad": "spill-krukkene-til-vokter-treet"}, "es": {"jomali": "juego-las-monedas-del-recinto", "thorleifr": "juego-las-runas-de-thingvellir", "bilskirnir": "juego-las-chispas-del-salon-de-thor", "dnieper": "juego-los-fardos-de-los-rapidos", "hnoss": "juego-los-tesoros-de-la-hija-de-freyja", "elveskud": "juego-los-regalos-de-los-elfos", "yngvar": "juego-los-anillos-de-las-serpientes", "skuggabaldur": "juego-la-carrera-de-los-pescados-secos", "fostbraedra": "juego-los-hombres-de-thorarinn", "heidarviga": "juego-la-compensacion-del-paramo", "thidreks": "juego-los-remos-de-vilkinus", "slidr": "juego-el-rio-y-el-salon-de-los-muertos", "vardtrad": "juego-las-jarras-del-arbol-guardian"}}, "cor": {"jomali": "viking", "thorleifr": "sagas", "bilskirnir": "mitos", "dnieper": "viking", "hnoss": "mitos", "elveskud": "contos", "yngvar": "sagas", "skuggabaldur": "contos", "fostbraedra": "sagas", "heidarviga": "sagas", "thidreks": "sagas", "slidr": "mitos", "vardtrad": "contos"}}')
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
