#!/usr/bin/env python3
# Aplica o lote 76: entradas jogo_<chave> no boreal.yaml (pt, en, no, es) e temas em jogos/tela.js.
# Rode dentro de ~/Documents/borealsagaplay, depois de descompactar o zip. Pode rodar mais de uma vez.
import json, re, sys
from pathlib import Path
D = json.loads('{"keys": ["solvendene", "vaerskjegg", "hedalsskogen", "fugldam", "hjelperne", "gamleerik", "buskebrura", "gullslottet", "enkesonnen", "tyrihans", "fanden", "dukken", "harpens"], "stems": {"pt": {"solvendene": "jogo-os-tesouros-do-troll", "vaerskjegg": "jogo-as-tres-penas-do-mestre", "hedalsskogen": "jogo-as-luzes-do-caminho", "fugldam": "jogo-as-coroas-de-ouro", "hjelperne": "jogo-os-barris-do-celeiro", "gamleerik": "jogo-o-balde-na-bomba-do-diabo", "buskebrura": "jogo-a-cesta-no-lago", "gullslottet": "jogo-o-novelo-na-estrada", "enkesonnen": "jogo-a-fuga-com-a-vara-e-a-jarra", "tyrihans": "jogo-as-lascas-de-pinho", "fanden": "jogo-a-noz-furada-do-diabo", "dukken": "jogo-fiar-tecer-e-costurar", "harpens": "jogo-o-ritmo-da-harpa"}, "en": {"solvendene": "game-the-troll-s-treasures", "vaerskjegg": "game-the-master-s-three-feathers", "hedalsskogen": "game-the-lights-on-the-path", "fugldam": "game-the-gold-crowns", "hjelperne": "game-the-casks-of-the-barn", "gamleerik": "game-the-bucket-at-the-devil-s-pump", "buskebrura": "game-the-basket-at-the-lake", "gullslottet": "game-the-ball-of-wool-on-the-road", "enkesonnen": "game-the-flight-with-the-rod-and-the-pitcher", "tyrihans": "game-the-pine-tapers", "fanden": "game-the-devil-s-holed-nut", "dukken": "game-spinning-weaving-and-sewing", "harpens": "game-the-rhythm-of-the-harp"}, "no": {"solvendene": "spill-trollets-skatter", "vaerskjegg": "spill-mesterens-tre-fjaer", "hedalsskogen": "spill-lysene-pa-stien", "fugldam": "spill-gullkronene", "hjelperne": "spill-tonnene-i-laven", "gamleerik": "spill-botta-ved-fandens-pumpe", "buskebrura": "spill-kurven-ved-vannet", "gullslottet": "spill-nostet-pa-veien", "enkesonnen": "spill-flukten-med-kvisten-og-krukka", "tyrihans": "spill-tyrisponene", "fanden": "spill-fandens-hullete-nott", "dukken": "spill-spinne-veve-og-sy", "harpens": "spill-harpens-rytme"}, "es": {"solvendene": "juego-los-tesoros-del-troll", "vaerskjegg": "juego-las-tres-plumas-del-maestro", "hedalsskogen": "juego-las-luces-del-camino", "fugldam": "juego-las-coronas-de-oro", "hjelperne": "juego-los-barriles-del-granero", "gamleerik": "juego-el-balde-en-la-bomba-del-diablo", "buskebrura": "juego-la-cesta-en-el-lago", "gullslottet": "juego-el-ovillo-en-el-camino", "enkesonnen": "juego-la-huida-con-la-vara-y-la-jarra", "tyrihans": "juego-las-astillas-de-pino", "fanden": "juego-la-nuez-agujereada-del-diablo", "dukken": "juego-hilar-tejer-y-coser", "harpens": "juego-el-ritmo-del-arpa"}}, "cor": {"solvendene": "contos", "vaerskjegg": "contos", "hedalsskogen": "contos", "fugldam": "contos", "hjelperne": "contos", "gamleerik": "contos", "buskebrura": "contos", "gullslottet": "contos", "enkesonnen": "contos", "tyrihans": "contos", "fanden": "contos", "dukken": "contos", "harpens": "contos"}}')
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
