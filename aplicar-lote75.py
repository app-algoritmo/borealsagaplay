#!/usr/bin/env python3
# Aplica o lote 75: entradas jogo_<chave> no boreal.yaml (pt, en, no, es) e temas em jogos/tela.js.
# Rode dentro de ~/Documents/borealsagaplay, depois de descompactar o zip. Pode rodar mais de uma vez.
import json, re, sys
from pathlib import Path
D = json.loads('{"keys": ["chippenham", "papey", "lihula", "rochester", "landskrona", "meretun", "wilton", "stourmouth", "otford", "raudabjorg", "bokn", "kungahalla", "viborg"], "stems": {"pt": {"chippenham": "jogo-os-caminhos-do-pantano", "papey": "jogo-as-pedras-da-costa-escura", "lihula": "jogo-as-tochas-da-fortaleza-de-madeira", "rochester": "jogo-as-pedras-do-patio", "landskrona": "jogo-as-toras-das-torres", "meretun": "jogo-o-escudo-nas-duas-divisoes", "wilton": "jogo-a-corrida-pela-colina-de-wilton", "stourmouth": "jogo-o-barco-na-foz-do-stour", "otford": "jogo-os-cavalos-fugidos", "raudabjorg": "jogo-o-escudo-no-estreito-de-pentland", "bokn": "jogo-os-escudos-atras-da-ponta-de-rocha", "kungahalla": "jogo-as-tres-caixas-da-saga", "viborg": "jogo-o-ritmo-sobre-o-gelo"}, "en": {"chippenham": "game-the-paths-of-the-marsh", "papey": "game-the-stones-of-the-dark-coast", "lihula": "game-the-torches-of-the-timber-fortress", "rochester": "game-the-stones-of-the-yard", "landskrona": "game-the-logs-of-the-towers", "meretun": "game-the-shield-in-the-two-divisions", "wilton": "game-the-run-along-the-hill-at-wilton", "stourmouth": "game-the-boat-at-the-mouth-of-the-stour", "otford": "game-the-runaway-horses", "raudabjorg": "game-the-shield-in-the-pentland-firth", "bokn": "game-the-shields-behind-the-rocky-point", "kungahalla": "game-the-three-boxes-of-the-saga", "viborg": "game-the-rhythm-on-the-ice"}, "no": {"chippenham": "spill-stiene-i-myra", "papey": "spill-steinene-pa-den-morke-kysten", "lihula": "spill-fakkelene-i-trefestningen", "rochester": "spill-steinene-pa-gardsplassen", "landskrona": "spill-tommerstokkene-til-tarnene", "meretun": "spill-skjoldet-i-de-to-avdelingene", "wilton": "spill-lopet-over-hoyden-ved-wilton", "stourmouth": "spill-baten-ved-munningen-av-stour", "otford": "spill-de-romte-hestene", "raudabjorg": "spill-skjoldet-i-pentland-firth", "bokn": "spill-skjoldene-bak-bergnesset", "kungahalla": "spill-de-tre-boksene-i-sagaen", "viborg": "spill-rytmen-pa-isen"}, "es": {"chippenham": "juego-los-caminos-del-pantano", "papey": "juego-las-piedras-de-la-costa-oscura", "lihula": "juego-las-antorchas-de-la-fortaleza-de-madera", "rochester": "juego-las-piedras-del-patio", "landskrona": "juego-los-troncos-de-las-torres", "meretun": "juego-el-escudo-en-las-dos-divisiones", "wilton": "juego-la-carrera-por-la-colina-de-wilton", "stourmouth": "juego-el-barco-en-la-desembocadura-del-stour", "otford": "juego-los-caballos-huidos", "raudabjorg": "juego-el-escudo-en-el-estrecho-de-pentland", "bokn": "juego-los-escudos-tras-la-punta-de-roca", "kungahalla": "juego-las-tres-cajas-de-la-saga", "viborg": "juego-el-ritmo-sobre-el-hielo"}}, "cor": {"chippenham": "viking", "papey": "viking", "lihula": "viking", "rochester": "viking", "landskrona": "viking", "meretun": "viking", "wilton": "viking", "stourmouth": "viking", "otford": "viking", "raudabjorg": "viking", "bokn": "viking", "kungahalla": "viking", "viborg": "viking"}}')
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

# Figurinhas 3D novas com a moldura fina (igual as 927 anteriores): ajusta ar/gerar_ar.py.
A = Path('ar/gerar_ar.py')
if A.exists():
    s = A.read_text(encoding='utf-8')
    velho = "    W, H, D = 0.32, 0.1888, 0.008\n    iw, ih = 0.30, 0.16875\n    base_h = 0.022\n    cy = base_h + H / 2 - 0.004\n"
    novo = "    iw, ih = 0.30, 0.16875\n    borda = 0.004\n    W, H, D = iw + 2 * borda, ih + 2 * borda, 0.004\n    base_h = 0.012\n    cy = base_h + H / 2 - 0.002\n"
    base_v = "(caixa(0.15, base_h, 0.05, 0, base_h / 2, 0), 3)"
    base_n = "(caixa(0.09, base_h, 0.04, 0, base_h / 2, 0), 3)"
    if velho in s and base_v in s:
        A.write_text(s.replace(velho, novo).replace(base_v, base_n), encoding='utf-8'); print('ar/gerar_ar.py: moldura fina')
    elif novo in s:
        print('ar/gerar_ar.py: ja aplicado')
    else:
        print('ar/gerar_ar.py: trecho nao encontrado (avise o Claude)')
