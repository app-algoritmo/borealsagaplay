#!/usr/bin/env python3
# Aplica o lote 74: entradas jogo_<chave> no boreal.yaml (pt, en, no, es) e temas em jogos/tela.js.
# Rode dentro de ~/Documents/borealsagaplay, depois de descompactar o zip. Pode rodar mais de uma vez.
import json, re, sys
from pathlib import Path
D = json.loads('{"keys": ["basing", "brissarthe", "grathe", "ilevollene", "sherston", "brentford", "farnham", "alton", "ebstorf", "thimeon", "nordnes", "hova", "sparrsatra"], "stems": {"pt": {"basing": "jogo-as-runas-da-propriedade-real", "brissarthe": "jogo-as-tochas-da-igreja", "grathe": "jogo-as-runas-do-pantano", "ilevollene": "jogo-as-toras-da-palicada-2", "sherston": "jogo-o-escudo-das-colinas-de-wiltshire", "brentford": "jogo-a-corrida-pela-margem-do-tamisa", "farnham": "jogo-a-cesta-do-butim-recuperado", "alton": "jogo-as-tres-caixas-de-1001", "ebstorf": "jogo-a-corrida-pela-charneca-gelada", "thimeon": "jogo-os-escudos-dos-invasores", "nordnes": "jogo-o-ritmo-dos-remos-em-bergen", "hova": "jogo-o-escudo-do-duque-magnus", "sparrsatra": "jogo-os-elmos-dos-cavaleiros"}, "en": {"basing": "game-the-runes-of-the-royal-estate", "brissarthe": "game-the-torches-of-the-church", "grathe": "game-the-runes-of-the-marsh", "ilevollene": "game-the-logs-of-the-palisade-2", "sherston": "game-the-shield-of-the-wiltshire-hills", "brentford": "game-the-run-along-the-thames-bank", "farnham": "game-the-basket-of-the-recovered-plunder", "alton": "game-the-three-boxes-of-1001", "ebstorf": "game-the-run-across-the-frozen-heath", "thimeon": "game-the-invaders-shields", "nordnes": "game-the-rhythm-of-the-oars-at-bergen", "hova": "game-the-shield-of-duke-magnus", "sparrsatra": "game-the-knights-helmets"}, "no": {"basing": "spill-runene-pa-kongsgarden", "brissarthe": "spill-faklene-ved-kirken", "grathe": "spill-runene-i-sumpen", "ilevollene": "spill-tommerstokkene-til-palisaden", "sherston": "spill-skjoldet-pa-asene-i-wiltshire", "brentford": "spill-lopet-langs-themsen", "farnham": "spill-kurven-med-det-gjenvunne-byttet", "alton": "spill-de-tre-boksene-fra-1001", "ebstorf": "spill-lopet-over-den-frosne-heia", "thimeon": "spill-inntrengernes-skjold", "nordnes": "spill-arenes-takt-ved-bergen", "hova": "spill-hertug-magnus-skjold", "sparrsatra": "spill-ridernes-hjelmer"}, "es": {"basing": "juego-las-runas-de-la-finca-real", "brissarthe": "juego-las-antorchas-de-la-iglesia", "grathe": "juego-las-runas-del-pantano", "ilevollene": "juego-los-troncos-de-la-empalizada-2", "sherston": "juego-el-escudo-de-las-colinas-de-wiltshire", "brentford": "juego-la-carrera-por-la-orilla-del-tamesis", "farnham": "juego-la-cesta-del-botin-recuperado", "alton": "juego-las-tres-cajas-de-1001", "ebstorf": "juego-la-carrera-por-el-brezal-helado", "thimeon": "juego-los-escudos-de-los-invasores", "nordnes": "juego-el-ritmo-de-los-remos-en-bergen", "hova": "juego-el-escudo-del-duque-magnus", "sparrsatra": "juego-los-yelmos-de-los-jinetes"}}, "cor": {"basing": "viking", "brissarthe": "viking", "grathe": "viking", "ilevollene": "viking", "sherston": "viking", "brentford": "viking", "farnham": "viking", "alton": "viking", "ebstorf": "viking", "thimeon": "viking", "nordnes": "viking", "hova": "viking", "sparrsatra": "viking"}}')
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
