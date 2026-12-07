#!/usr/bin/env python3
# Aplica o lote 73: entradas jogo_<chave> no boreal.yaml (pt, en, no, es) e temas em jogos/tela.js.
# Rode dentro de ~/Documents/borealsagaplay, depois de descompactar o zip. Pode rodar mais de uma vez.
import json, re, sys
from pathlib import Path
D = json.loads('{"keys": ["confey", "humber1069", "rastarkalv", "buttington", "glenmama", "corbridge", "englefield", "norwich1004", "londres994", "strangford", "hedeby1050", "florvag", "lena"], "stems": {"pt": {"confey": "jogo-as-moedas-do-saque-de-cenn-fuait", "humber1069": "jogo-as-tochas-do-estuario", "rastarkalv": "jogo-os-fogos-de-sinal-de-frei", "buttington": "jogo-os-sacos-de-comida-do-forte", "glenmama": "jogo-o-escudo-do-vau-do-liffey", "corbridge": "jogo-as-tres-caixas-de-918", "englefield": "jogo-a-corrida-dos-sacos-de-graos", "norwich1004": "jogo-a-cesta-dos-graos-da-fome", "londres994": "jogo-o-ritmo-dos-remos-ate-londres", "strangford": "jogo-os-escudos-claros-e-escuros", "hedeby1050": "jogo-as-tochas-do-cais-de-hedeby", "florvag": "jogo-o-escudo-entre-os-navios", "lena": "jogo-as-lancas-na-neve-de-1208"}, "en": {"confey": "game-the-coins-of-the-plunder-at-cenn-fuait", "humber1069": "game-the-torches-of-the-estuary", "rastarkalv": "game-the-signal-fires-of-frei", "buttington": "game-the-food-sacks-of-the-fort", "glenmama": "game-the-shield-at-the-liffey-ford", "corbridge": "game-the-three-boxes-of-918", "englefield": "game-the-run-of-the-grain-sacks", "norwich1004": "game-the-basket-of-the-famine-grain", "londres994": "game-the-rhythm-of-the-oars-to-london", "strangford": "game-the-pale-and-dark-shields", "hedeby1050": "game-the-torches-of-the-quay-of-hedeby", "florvag": "game-the-shield-between-the-ships", "lena": "game-the-spears-in-the-snow-of-1208"}, "no": {"confey": "spill-myntene-fra-plyndringen-ved-cenn-fuait", "humber1069": "spill-faklene-i-elvemunningen", "rastarkalv": "spill-vardene-pa-frei", "buttington": "spill-matsekkene-i-borgen", "glenmama": "spill-skjoldet-ved-liffey-vadet", "corbridge": "spill-de-tre-boksene-fra-918", "englefield": "spill-lopet-med-kornsekkene", "norwich1004": "spill-kurven-med-hungerkornet", "londres994": "spill-arenes-takt-til-london", "strangford": "spill-de-lyse-og-morke-skjoldene", "hedeby1050": "spill-faklene-pa-kaia-i-hedeby", "florvag": "spill-skjoldet-mellom-skipene", "lena": "spill-spydene-i-snoen-i-1208"}, "es": {"confey": "juego-las-monedas-del-saqueo-de-cenn-fuait", "humber1069": "juego-las-antorchas-del-estuario", "rastarkalv": "juego-las-almenaras-de-frei", "buttington": "juego-los-sacos-de-comida-del-fuerte", "glenmama": "juego-el-escudo-del-vado-del-liffey", "corbridge": "juego-las-tres-cajas-de-918", "englefield": "juego-la-carrera-de-los-sacos-de-grano", "norwich1004": "juego-la-cesta-de-los-granos-del-hambre", "londres994": "juego-el-ritmo-de-los-remos-hasta-londres", "strangford": "juego-los-escudos-claros-y-oscuros", "hedeby1050": "juego-las-antorchas-del-muelle-de-hedeby", "florvag": "juego-el-escudo-entre-los-barcos", "lena": "juego-las-lanzas-en-la-nieve-de-1208"}}, "cor": {"confey": "viking", "humber1069": "viking", "rastarkalv": "viking", "buttington": "viking", "glenmama": "viking", "corbridge": "viking", "englefield": "viking", "norwich1004": "viking", "londres994": "viking", "strangford": "viking", "hedeby1050": "viking", "florvag": "viking", "lena": "viking"}}')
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
