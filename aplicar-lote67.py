#!/usr/bin/env python3
# Aplica o lote 67: entradas jogo_<chave> no boreal.yaml (pt, en, no, es) e temas em jogos/tela.js.
# Rode dentro de ~/Documents/borealsagaplay, depois de descompactar o zip. Pode rodar mais de uma vez.
import json, re, sys
from pathlib import Path
D = json.loads('{"old_es": {"olkofra": "juego-las-chispas-en-el-bosque", "pesta": "juego-la-nina-y-la-escoba", "reykjavik": "juego-la-criba-de-los-hallazgos", "vili": "juego-los-dones-de-los-hermanos"}, "keys": ["sandhaugar", "baejarmagn", "skrimsl", "geirmund", "haddingr", "qiviuq", "cimbros", "gandreid", "lurs", "billingr", "sedna", "hrutr", "ljotr"], "stems": {"pt": {"sandhaugar": "jogo-as-tochas-da-barricada", "baejarmagn": "jogo-os-presentes-do-anao", "skrimsl": "jogo-os-rastros-da-costa", "geirmund": "jogo-os-baus-de-geirmundr", "haddingr": "jogo-as-joias-da-giganta", "qiviuq": "jogo-os-peixes-e-as-peles", "cimbros": "jogo-as-provisoes-do-caminho", "gandreid": "jogo-a-cavalgada-da-noite", "lurs": "jogo-no-compasso-dos-lurs", "billingr": "jogo-as-tochas-do-salao", "sedna": "jogo-os-animais-do-mar", "hrutr": "jogo-noruega-laxardalur-e-althing", "ljotr": "jogo-o-circulo-de-pedras"}, "en": {"sandhaugar": "game-the-torches-of-the-barricade", "baejarmagn": "game-the-gifts-of-the-dwarf", "skrimsl": "game-the-tracks-on-the-coast", "geirmund": "game-the-chests-of-geirmundr", "haddingr": "game-the-jewels-of-the-giantess", "qiviuq": "game-the-fish-and-the-skins", "cimbros": "game-the-provisions-of-the-road", "gandreid": "game-the-ride-of-the-night", "lurs": "game-in-time-with-the-lurs", "billingr": "game-the-torches-of-the-hall", "sedna": "game-the-animals-of-the-sea", "hrutr": "game-norway-laxardalur-and-the-althing", "ljotr": "game-the-circle-of-stones"}, "no": {"sandhaugar": "spill-faklene-til-barrikaden", "baejarmagn": "spill-dvergens-gaver", "skrimsl": "spill-sporene-pa-kysten", "geirmund": "spill-geirmundrs-kister", "haddingr": "spill-juvelene-til-jotunkvinnen", "qiviuq": "spill-fiskene-og-skinnene", "cimbros": "spill-proviantene-pa-veien", "gandreid": "spill-ferden-i-natta", "lurs": "spill-i-takt-med-lurene", "billingr": "spill-faklene-i-salen", "sedna": "spill-havets-dyr", "hrutr": "spill-norge-laxardalur-og-alltinget", "ljotr": "spill-steinringen"}, "es": {"sandhaugar": "juego-las-antorchas-de-la-barricada", "baejarmagn": "juego-los-regalos-del-enano", "skrimsl": "juego-los-rastros-de-la-costa", "geirmund": "juego-los-baules-de-geirmundr", "haddingr": "juego-las-joyas-de-la-giganta", "qiviuq": "juego-los-peces-y-las-pieles", "cimbros": "juego-las-provisiones-del-camino", "gandreid": "juego-la-cabalgata-de-la-noche", "lurs": "juego-al-compas-de-los-lurs", "billingr": "juego-las-antorchas-del-salon", "sedna": "juego-los-animales-del-mar", "hrutr": "juego-noruega-laxardalur-y-althing", "ljotr": "juego-el-circulo-de-piedras"}}, "cor": {"sandhaugar": "sagas", "baejarmagn": "contos", "skrimsl": "contos", "geirmund": "sagas", "haddingr": "mitos", "qiviuq": "contos", "cimbros": "viking", "gandreid": "contos", "lurs": "viking", "billingr": "mitos", "sedna": "mitos", "hrutr": "sagas", "ljotr": "sagas"}}')
Y = Path('boreal.yaml'); T = Path('jogos/tela.js')
if not Y.exists() or not T.exists():
    sys.exit('Rode este script dentro de ~/Documents/borealsagaplay')
y = Y.read_text(encoding='utf-8')
if ('    jogo_%s:' % D['keys'][0]) in y:
    print('boreal.yaml: ja aplicado')
else:
    ancoras = {'pt': '    jogo_baardsen: jogo-os-livros-e-as-cancoes\n', 'en': '    jogo_baardsen: game-the-books-and-the-songs\n', 'no': '    jogo_baardsen: spill-bokene-og-visene\n'}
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
NOVO = Path('lote67-dados/tela.js')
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
