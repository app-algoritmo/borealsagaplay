#!/usr/bin/env python3
# Aplica o lote 56: entradas jogo_<chave> no boreal.yaml (pt, en, no, es) e temas em jogos/tela.js.
# Rode dentro de ~/Documents/theborealtimes, depois de descompactar o zip. Pode rodar mais de uma vez.
import json, re, sys
from pathlib import Path
D = json.loads('{"old_es": {"surtr": "juego-la-llama-de-surtr", "thralls": "juego-las-jarras-del-thrall", "valravn": "juego-el-cuervo-caballero", "valsgarde": "juego-la-excavacion-de-valsgarde", "danelaw": "juego-los-cinco-burgos", "fagrskinna": "juego-los-sellos-de-la-fagrskinna", "forseti": "juego-la-sentencia-de-forseti", "galloway": "juego-el-tesoro-de-galloway", "garmr": "juego-los-aullidos-de-garmr", "hauksbok": "juego-el-algorismo-de-haukr", "hermodr": "juego-nueve-noches-de-hermodr", "islendingabok": "juego-los-rollos-de-ari", "jonarnason": "juego-los-hilos-de-los-cuentos-de-jon"}, "keys": ["tidrandi", "vapnfirdinga", "langobardos", "kivik", "tollund", "dyle", "ringmere", "piteas", "egtved", "tanum", "hjortspring", "eidsborg", "dynna"], "stems": {"pt": {"tidrandi": "jogo-as-nove-espadas-da-noite", "vapnfirdinga": "jogo-na-saga-na-lacuna-ou-incerto", "langobardos": "jogo-as-trancas-que-viram-barba", "kivik": "jogo-as-lajes-de-kivik", "tollund": "jogo-tollund-grauballe-ou-os-dois", "dyle": "jogo-a-marcha-ate-a-palicada", "ringmere": "jogo-a-charneca-de-ringmere", "piteas": "jogo-o-ambar-de-piteas", "egtved": "jogo-a-saia-de-cordoes", "tanum": "jogo-os-barcos-de-tanum", "hjortspring": "jogo-as-cinco-pranchas-de-tilia", "eidsborg": "jogo-a-trilha-de-eidsborg", "dynna": "jogo-a-laje-de-dynna"}, "en": {"tidrandi": "game-the-nine-swords-of-the-night", "vapnfirdinga": "game-in-the-saga-in-the-gap-or-uncertain", "langobardos": "game-the-braids-that-become-beards", "kivik": "game-the-slabs-of-kivik", "tollund": "game-tollund-grauballe-or-both", "dyle": "game-the-march-to-the-palisade", "ringmere": "game-the-heath-of-ringmere", "piteas": "game-the-amber-of-pytheas", "egtved": "game-the-string-skirt", "tanum": "game-the-boats-of-tanum", "hjortspring": "game-the-five-lime-planks", "eidsborg": "game-the-eidsborg-trail", "dynna": "game-the-dynna-slab"}, "no": {"tidrandi": "spill-de-ni-sverdene-i-natta", "vapnfirdinga": "spill-i-sagaen-i-hullet-eller-uvisst", "langobardos": "spill-flettene-som-blir-skjegg", "kivik": "spill-heller-i-kivik", "tollund": "spill-tollund-grauballe-eller-begge", "dyle": "spill-marsjen-til-palisaden", "ringmere": "spill-heia-ved-ringmere", "piteas": "spill-pytheas-rav", "egtved": "spill-snorekjolen", "tanum": "spill-batene-i-tanum", "hjortspring": "spill-de-fem-lindeplankene", "eidsborg": "spill-stien-i-eidsborg", "dynna": "spill-dynna-hellen"}, "es": {"tidrandi": "juego-las-nueve-espadas-de-la-noche", "vapnfirdinga": "juego-en-la-saga-en-la-laguna-o-incierto", "langobardos": "juego-las-trenzas-que-se-hacen-barba", "kivik": "juego-las-losas-de-kivik", "tollund": "juego-tollund-grauballe-o-los", "dyle": "juego-la-marcha-hasta-la-empalizada", "ringmere": "juego-el-brezal-de-ringmere", "piteas": "juego-el-ambar-de-piteas", "egtved": "juego-la-falda-de-cordones", "tanum": "juego-los-barcos-de-tanum", "hjortspring": "juego-las-cinco-tablas-de-tilo", "eidsborg": "juego-el-sendero-de-eidsborg", "dynna": "juego-la-losa-de-dynna"}}, "cor": {"tidrandi": "sagas", "vapnfirdinga": "sagas", "langobardos": "contos", "kivik": "viking", "tollund": "viking", "dyle": "viking", "ringmere": "viking", "piteas": "viking", "egtved": "viking", "tanum": "viking", "hjortspring": "viking", "eidsborg": "viking", "dynna": "viking"}}')
Y = Path('boreal.yaml'); T = Path('jogos/tela.js')
if not Y.exists() or not T.exists():
    sys.exit('Rode este script dentro de ~/Documents/theborealtimes')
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
NOVO = Path('lote56-dados/tela.js')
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
# --- as paginas de jogo passam a chamar tela.js?v=32 (invalida o cache do navegador)
n = 0
for f in Path('conteudo').glob('*/paginas/*.md'):
    s = f.read_text(encoding='utf-8')
    if 'tela.js?v=31' in s:
        f.write_text(s.replace('tela.js?v=31', 'tela.js?v=32'), encoding='utf-8'); n += 1
print('paginas de jogo atualizadas para tela.js?v=32: %d' % n)
