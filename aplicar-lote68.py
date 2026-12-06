#!/usr/bin/env python3
# Aplica o lote 68: entradas jogo_<chave> no boreal.yaml (pt, en, no, es) e temas em jogos/tela.js.
# Rode dentro de ~/Documents/borealsagaplay, depois de descompactar o zip. Pode rodar mais de uma vez.
import json, re, sys
from pathlib import Path
D = json.loads('{"keys": ["utilegumenn", "cudit", "ljungby", "haltija", "johan", "katrineholm", "nattroll", "ahti", "sjora", "mielikki", "julebukk", "tungustapi", "kveldulf"], "stems": {"pt": {"utilegumenn": "jogo-as-ovelhas-do-vale-escondido", "cudit": "jogo-os-bens-escondidos", "ljungby": "jogo-os-pilares-dourados", "haltija": "jogo-as-oferendas-da-terra-nova", "johan": "jogo-as-roupas-de-johan", "katrineholm": "jogo-as-caixas-de-joias-da-rainha", "nattroll": "jogo-a-corrida-contra-o-sol", "ahti": "jogo-a-rede-de-ahti", "sjora": "jogo-as-conchas-da-dona-do-mar", "mielikki": "jogo-as-bagas-da-floresta", "julebukk": "jogo-cabeca-de-bode-disfarces-e-visitas", "tungustapi": "jogo-a-missa-dos-elfos", "kveldulf": "jogo-o-conves-de-hallvardr"}, "en": {"utilegumenn": "game-the-sheep-of-the-hidden-valley", "cudit": "game-the-hidden-goods", "ljungby": "game-the-golden-pillars", "haltija": "game-the-offerings-for-the-new-land", "johan": "game-johan-s-clothes", "katrineholm": "game-the-queen-s-boxes-of-jewels", "nattroll": "game-the-race-against-the-sun", "ahti": "game-ahti-s-net", "sjora": "game-the-shells-of-the-lady-of-the-sea", "mielikki": "game-the-berries-of-the-forest", "julebukk": "game-goat-head-disguises-and-visits", "tungustapi": "game-the-elves-mass", "kveldulf": "game-hallvardr-s-deck"}, "no": {"utilegumenn": "spill-sauene-i-den-skjulte-dalen", "cudit": "spill-de-skjulte-eiendelene", "ljungby": "spill-de-gylne-pilarene", "haltija": "spill-offergavene-til-den-nye-jorda", "johan": "spill-johans-klaer", "katrineholm": "spill-dronningens-juvelskrin", "nattroll": "spill-lopet-mot-sola", "ahti": "spill-ahtis-garn", "sjora": "spill-skjellene-til-havets-frue", "mielikki": "spill-baerene-i-skogen", "julebukk": "spill-bukkehode-utkledning-og-besok", "tungustapi": "spill-alvenes-messe", "kveldulf": "spill-hallvardrs-dekk"}, "es": {"utilegumenn": "juego-las-ovejas-del-valle-escondido", "cudit": "juego-los-bienes-escondidos", "ljungby": "juego-los-pilares-dorados", "haltija": "juego-las-ofrendas-de-la-tierra-nueva", "johan": "juego-la-ropa-de-johan", "katrineholm": "juego-las-cajas-de-joyas-de-la-reina", "nattroll": "juego-la-carrera-contra-el-sol", "ahti": "juego-la-red-de-ahti", "sjora": "juego-las-conchas-de-la-senora-del-mar", "mielikki": "juego-las-bayas-del-bosque", "julebukk": "juego-cabeza-de-cabra-disfraces-y-visitas", "tungustapi": "juego-la-misa-de-los-elfos", "kveldulf": "juego-la-cubierta-de-hallvardr"}}, "cor": {"utilegumenn": "contos", "cudit": "contos", "ljungby": "contos", "haltija": "contos", "johan": "contos", "katrineholm": "contos", "nattroll": "contos", "ahti": "mitos", "sjora": "contos", "mielikki": "mitos", "julebukk": "contos", "tungustapi": "contos", "kveldulf": "sagas"}}')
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
