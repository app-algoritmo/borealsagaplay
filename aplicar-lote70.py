#!/usr/bin/env python3
# Aplica o lote 70: entradas jogo_<chave> no boreal.yaml (pt, en, no, es) e temas em jogos/tela.js.
# Rode dentro de ~/Documents/borealsagaplay, depois de descompactar o zip. Pode rodar mais de uma vez.
import json, re, sys
from pathlib import Path
D = json.loads('{"keys": ["gunrod", "flugumyri", "ormung", "hygelac", "svadilfari", "marskstig", "lonbridge", "sigurdjor", "ongentheow", "klaufi", "diassemana", "einherjar", "ramund"], "stems": {"pt": {"gunrod": "jogo-as-tochas-da-costa-da-galiza", "flugumyri": "jogo-os-baldes-de-soro-de-flugumyri", "ormung": "jogo-as-runas-da-espada-birting", "hygelac": "jogo-os-fardos-do-saque-da-frisia", "svadilfari": "jogo-as-pedras-da-muralha-de-asgard", "marskstig": "jogo-os-barris-de-hjelm", "lonbridge": "jogo-o-telhado-de-vime-sob-a-ponte", "sigurdjor": "jogo-os-tesouros-da-caverna-de-formentera", "ongentheow": "jogo-os-suecos-de-hrefnesholt", "klaufi": "jogo-as-tochas-de-svarfadardalur", "diassemana": "jogo-os-dias-dos-deuses", "einherjar": "jogo-as-espadas-do-patio-de-valholl", "ramund": "jogo-as-espadas-do-jovem-ramund"}, "en": {"gunrod": "game-the-torches-of-the-galician-coast", "flugumyri": "game-the-buckets-of-whey-at-flugumyri", "ormung": "game-the-runes-of-the-sword-birting", "hygelac": "game-the-bundles-of-the-frisian-loot", "svadilfari": "game-the-stones-of-the-wall-of-asgard", "marskstig": "game-the-barrels-of-hjelm", "lonbridge": "game-the-wicker-roof-under-the-bridge", "sigurdjor": "game-the-treasures-of-the-cave-of-formentera", "ongentheow": "game-the-swedes-of-hrefnesholt", "klaufi": "game-the-torches-of-svarfadardalur", "diassemana": "game-the-days-of-the-gods", "einherjar": "game-the-swords-of-the-courtyard-of-valholl", "ramund": "game-the-swords-of-young-ramund"}, "no": {"gunrod": "spill-faklene-pa-kysten-av-galicia", "flugumyri": "spill-mysebottene-pa-flugumyri", "ormung": "spill-runene-pa-sverdet-birting", "hygelac": "spill-byttet-fra-frisland", "svadilfari": "spill-steinene-i-muren-rundt-asgard", "marskstig": "spill-tonnene-pa-hjelm", "lonbridge": "spill-vimetaket-under-broen", "sigurdjor": "spill-skattene-i-hulen-pa-formentera", "ongentheow": "spill-svearne-ved-hrefnesholt", "klaufi": "spill-faklene-i-svarfadardalur", "diassemana": "spill-gudenes-dager", "einherjar": "spill-sverdene-pa-tunet-i-valhall", "ramund": "spill-sverdene-til-unge-ramund"}, "es": {"gunrod": "juego-las-antorchas-de-la-costa-de-galicia", "flugumyri": "juego-los-cubos-de-suero-de-flugumyri", "ormung": "juego-las-runas-de-la-espada-birting", "hygelac": "juego-los-fardos-del-botin-de-frisia", "svadilfari": "juego-las-piedras-de-la-muralla-de-asgard", "marskstig": "juego-los-barriles-de-hjelm", "lonbridge": "juego-el-techo-de-mimbre-bajo-el-puente", "sigurdjor": "juego-los-tesoros-de-la-cueva-de-formentera", "ongentheow": "juego-los-suecos-de-hrefnesholt", "klaufi": "juego-las-antorchas-de-svarfadardalur", "diassemana": "juego-los-dias-de-los-dioses", "einherjar": "juego-las-espadas-del-patio-de-valholl", "ramund": "juego-las-espadas-del-joven-ramund"}}, "cor": {"gunrod": "viking", "flugumyri": "sagas", "ormung": "contos", "hygelac": "sagas", "svadilfari": "mitos", "marskstig": "contos", "lonbridge": "viking", "sigurdjor": "viking", "ongentheow": "sagas", "klaufi": "sagas", "diassemana": "mitos", "einherjar": "mitos", "ramund": "contos"}}')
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
