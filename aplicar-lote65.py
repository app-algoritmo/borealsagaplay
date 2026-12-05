#!/usr/bin/env python3
# Aplica o lote 65: entradas jogo_<chave> no boreal.yaml (pt, en, no, es) e temas em jogos/tela.js.
# Rode dentro de ~/Documents/borealsagaplay, depois de descompactar o zip. Pode rodar mais de uma vez.
import json, re, sys
from pathlib import Path
D = json.loads('{"old_es": {"hogbacks": "juego-las-tejas-de-piedra", "jolasveinar": "juego-la-cena-guardada", "kingittorsuaq": "juego-los-tres-vardar", "halli": "juego-la-replica", "ales": "juego-el-barco-de-piedra", "paskkarringar": "juego-las-tarjetas-de-pascua", "brand": "juego-lo-que-pide-el-rey", "fimbulvetr": "juego-la-nieve-de-los-cuatro-lados", "gautrek": "juego-lo-que-esta-en-la-saga", "hacon": "juego-los-tres-trueques", "hjuki": "juego-las-fases-de-la-luna", "lejre": "juego-el-tumulo-de-grydehoj", "ribecranio": "juego-los-enanos-del-mercado"}, "keys": ["pytheas", "gullthori", "audun", "eymund", "gjoa", "kringen", "flobardagi", "viking1893", "chartres", "asselt", "kroka", "hemmingstedt", "munk"], "stems": {"pt": {"pytheas": "jogo-o-ambar-da-costa-de-tule", "gullthori": "jogo-as-moedas-de-ouro-do-dragao", "audun": "jogo-as-moedas-de-prata-do-porto", "eymund": "jogo-as-peles-do-deposito", "gjoa": "jogo-as-caixas-de-mantimentos", "kringen": "jogo-as-pedras-do-desfiladeiro", "flobardagi": "jogo-as-pedras-do-barco", "viking1893": "jogo-no-compasso-do-capitao", "chartres": "jogo-os-escudos-do-cerco", "asselt": "jogo-as-toras-da-palicada", "kroka": "jogo-islandia-groenlandia-noruega-e-dinamarca", "hemmingstedt": "jogo-o-escudo-na-estrada-estreita", "munk": "jogo-lenha-sobre-o-gelo"}, "en": {"pytheas": "game-the-amber-of-the-thule-coast", "gullthori": "game-the-gold-coins-of-the-dragon", "audun": "game-the-silver-coins-of-the-harbour", "eymund": "game-the-furs-of-the-depot", "gjoa": "game-the-crates-of-supplies", "kringen": "game-the-stones-of-the-pass", "flobardagi": "game-the-stones-of-the-boat", "viking1893": "game-in-time-with-the-captain", "chartres": "game-the-shields-of-the-siege", "asselt": "game-the-logs-of-the-palisade", "kroka": "game-iceland-greenland-norway-and-denmark", "hemmingstedt": "game-the-shield-on-the-narrow-road", "munk": "game-firewood-over-the-ice"}, "no": {"pytheas": "spill-ravet-pa-thule-kysten", "gullthori": "spill-gullmyntene-til-dragen", "audun": "spill-solvmyntene-i-havnen", "eymund": "spill-skinnene-i-lageret", "gjoa": "spill-kassene-med-forsyninger", "kringen": "spill-steinene-i-skaret", "flobardagi": "spill-steinene-i-baten", "viking1893": "spill-i-takt-med-kapteinen", "chartres": "spill-skjoldene-under-beleiringen", "asselt": "spill-stokkene-i-palisaden", "kroka": "spill-island-gronland-norge-og-danmark", "hemmingstedt": "spill-skjoldet-pa-den-smale-veien", "munk": "spill-ved-over-isen"}, "es": {"pytheas": "juego-el-ambar-de-la-costa-de-tule", "gullthori": "juego-las-monedas-de-oro-del-dragon", "audun": "juego-las-monedas-de-plata-del-puerto", "eymund": "juego-las-pieles-del-deposito", "gjoa": "juego-las-cajas-de-provisiones", "kringen": "juego-las-piedras-del-desfiladero", "flobardagi": "juego-las-piedras-del-barco-2", "viking1893": "juego-al-compas-del-capitan", "chartres": "juego-los-escudos-del-asedio", "asselt": "juego-los-troncos-de-la-empalizada", "kroka": "juego-islandia-groenlandia-noruega-y-dinamarca", "hemmingstedt": "juego-el-escudo-en-el-camino-estrecho", "munk": "juego-lena-sobre-el-hielo"}}, "cor": {"pytheas": "viking", "gullthori": "sagas", "audun": "sagas", "eymund": "sagas", "gjoa": "viking", "kringen": "viking", "flobardagi": "sagas", "viking1893": "viking", "chartres": "viking", "asselt": "viking", "kroka": "sagas", "hemmingstedt": "viking", "munk": "viking"}}')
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
NOVO = Path('lote65-dados/tela.js')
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
