#!/usr/bin/env python3
# Aplica o lote 64: entradas jogo_<chave> no boreal.yaml (pt, en, no, es) e temas em jogos/tela.js.
# Rode dentro de ~/Documents/borealsagaplay, depois de descompactar o zip. Pode rodar mais de uma vez.
import json, re, sys
from pathlib import Path
D = json.loads('{"old_es": {"ursocauda": "juego-la-pesca-en-el-hielo", "sigmundgram": "juego-la-espada-en-el-tronco", "tisso": "juego-los-amuletos-del-lago", "ukko": "juego-la-lluvia-en-el-campo", "osborn": "juego-las-liebres-del-rey", "panqueca": "juego-la-bajada-de-la-colina", "aegir": "juego-la-cerveza-de-los-dioses", "bifrost": "juego-los-tres-colores", "bjarni": "juego-sin-brujula", "bryggen": "juego-los-palos-de-runas", "draupnir": "juego-la-novena-noche", "fanitullen": "juego-las-cuerdas-del-violin", "haraldgille": "juego-las-nueve-rejas"}, "keys": ["thorvald", "birsay", "hofstadir", "tuneskipet", "balladoole", "gardar", "seastallion", "islandbridge", "linn-duachaill", "nidstong", "snorralaug", "gragas", "tunesteinen"], "stems": {"pt": {"thorvald": "jogo-os-marcos-do-cabo", "birsay": "jogo-as-pecas-de-metal-da-ilha", "hofstadir": "jogo-as-tochas-do-grande-salao", "tuneskipet": "jogo-as-tabuas-do-casco-2", "balladoole": "jogo-as-pecas-do-arreio", "gardar": "jogo-os-blocos-de-arenito-vermelho", "seastallion": "jogo-no-compasso-dos-sessenta-remos", "islandbridge": "jogo-o-escudo-no-vale-do-liffey", "linn-duachaill": "jogo-o-ferro-da-margem-do-glyde", "nidstong": "jogo-as-runas-da-vara", "snorralaug": "jogo-as-pedras-do-tanque", "gragas": "jogo-recitacao-assembleia-e-banimento", "tunesteinen": "jogo-o-monte-da-pedra-runica"}, "en": {"thorvald": "game-the-markers-of-the-cape", "birsay": "game-the-metal-pieces-of-the-island", "hofstadir": "game-the-torches-of-the-great-hall", "tuneskipet": "game-the-planks-of-the-hull-2", "balladoole": "game-the-pieces-of-the-harness", "gardar": "game-the-blocks-of-red-sandstone", "seastallion": "game-in-time-with-sixty-oars", "islandbridge": "game-the-shield-in-the-liffey-valley", "linn-duachaill": "game-the-iron-of-the-glyde-bank", "nidstong": "game-the-runes-of-the-pole", "snorralaug": "game-the-stones-of-the-pool", "gragas": "game-recital-assembly-and-outlawry", "tunesteinen": "game-the-mound-of-the-runestone"}, "no": {"thorvald": "spill-merkene-pa-neset", "birsay": "spill-metallstykkene-pa-oya", "hofstadir": "spill-faklene-i-den-store-hallen", "tuneskipet": "spill-plankene-i-skroget", "balladoole": "spill-delene-av-seletoyet", "gardar": "spill-blokkene-av-rod-sandstein", "seastallion": "spill-i-takt-med-seksti-arer", "islandbridge": "spill-skjoldet-i-liffey-dalen", "linn-duachaill": "spill-jernet-pa-glyde-bredden", "nidstong": "spill-runene-pa-staven", "snorralaug": "spill-steinene-i-bassenget", "gragas": "spill-resitasjon-ting-og-fredloshet", "tunesteinen": "spill-haugen-rundt-runesteinen"}, "es": {"thorvald": "juego-los-mojones-del-cabo", "birsay": "juego-las-piezas-de-metal-de-la-isla", "hofstadir": "juego-las-antorchas-del-gran-salon", "tuneskipet": "juego-las-tablas-del-casco-2", "balladoole": "juego-las-piezas-del-arreo", "gardar": "juego-los-bloques-de-arenisca-roja", "seastallion": "juego-al-compas-de-sesenta-remos", "islandbridge": "juego-el-escudo-en-el-valle-del-liffey", "linn-duachaill": "juego-el-hierro-de-la-orilla-del-glyde", "nidstong": "juego-las-runas-del-poste", "snorralaug": "juego-las-piedras-de-la-poza", "gragas": "juego-recitacion-asamblea-y-proscripcion", "tunesteinen": "juego-el-monticulo-de-la-piedra-runica"}}, "cor": {"thorvald": "sagas", "birsay": "viking", "hofstadir": "viking", "tuneskipet": "viking", "balladoole": "viking", "gardar": "viking", "seastallion": "viking", "islandbridge": "viking", "linn-duachaill": "viking", "nidstong": "sagas", "snorralaug": "viking", "gragas": "sagas", "tunesteinen": "viking"}}')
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
NOVO = Path('lote64-dados/tela.js')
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
