#!/usr/bin/env python3
# Aplica o lote 59: entradas jogo_<chave> no boreal.yaml (pt, en, no, es) e temas em jogos/tela.js.
# Rode dentro de ~/Documents/borealsagaplay, depois de descompactar o zip. Pode rodar mais de uma vez.
import json, re, sys
from pathlib import Path
D = json.loads('{"old_es": {"magni": "juego-el-giro-de-magni", "naglfar": "juego-las-cuerdas-de-naglfar", "kensington": "juego-las-runas-borradas", "vigaglums": "juego-los-lotes-del-campo", "bardar": "juego-el-hielo-a-la-deriva", "tettenhall": "juego-los-saqueadores-escondidos", "draumkvedet": "juego-el-puente-del-sueno", "droplaug": "juego-los-hermanos-reflejados", "fjolsvinnsmal": "juego-los-anillos-del-porton", "fljotsdaela": "juego-las-antorchas-del-valle", "haensa": "juego-los-fardos-de-heno", "hlodskvida": "juego-la-fila-de-guerreros", "ravning": "juego-los-senderos-del-puente"}, "keys": ["waldere", "jarrow", "cavalo", "geysir", "geismar", "leidang", "norn", "tatuagem", "bayeux", "vinlandmap", "hvitserkur", "hakarl", "kubb"], "stems": {"pt": {"waldere": "jogo-a-espada-mimming-2", "jarrow": "jogo-o-ataque-de-794-2", "cavalo": "jogo-o-tolt-nas-pradarias-2", "geysir": "jogo-o-jato-de-haukadalur-2", "geismar": "jogo-as-toras-do-carvalho-2", "leidang": "jogo-os-baus-do-navio-2", "norn": "jogo-as-palavras-que-sobraram-2", "tatuagem": "jogo-o-desenho-no-compasso-2", "bayeux": "jogo-ponto-a-ponto-no-bordado-2", "vinlandmap": "jogo-o-que-e-antigo-o-que-e-novo-2", "hvitserkur": "jogo-a-corrida-antes-do-sol-2", "hakarl": "jogo-a-bandeja-de-tubarao-2", "kubb": "jogo-o-rei-no-gramado-2"}, "en": {"waldere": "game-the-sword-mimming-2", "jarrow": "game-the-attack-of-794-2", "cavalo": "game-the-tolt-across-the-pastures-2", "geysir": "game-the-jet-of-haukadalur-2", "geismar": "game-the-logs-of-the-oak-2", "leidang": "game-the-chests-of-the-ship-2", "norn": "game-the-words-that-were-left-2", "tatuagem": "game-the-design-in-time-2", "bayeux": "game-stitch-by-stitch-2", "vinlandmap": "game-what-is-old-what-is-new-2", "hvitserkur": "game-the-run-before-the-sun-2", "hakarl": "game-the-tray-of-shark-2", "kubb": "game-the-king-on-the-lawn-2"}, "no": {"waldere": "spill-sverdet-mimming-2", "jarrow": "spill-angrepet-i-794-2", "cavalo": "spill-tolt-over-beitemarkene-2", "geysir": "spill-stralen-i-haukadalur-2", "geismar": "spill-stokkene-fra-eika-2", "leidang": "spill-kistene-pa-skipet-2", "norn": "spill-ordene-som-ble-igjen-2", "tatuagem": "spill-tegningen-i-takt-2", "bayeux": "spill-sting-for-sting-2", "vinlandmap": "spill-hva-som-er-gammelt-hva-som-er-nytt-2", "hvitserkur": "spill-lopet-for-solen-2", "hakarl": "spill-brettet-med-hai-2", "kubb": "spill-kongen-pa-plenen-2"}, "es": {"waldere": "juego-la-espada-mimming-2", "jarrow": "juego-el-ataque-de-794-2", "cavalo": "juego-el-tolt-por-las-praderas-2", "geysir": "juego-el-chorro-de-haukadalur-2", "geismar": "juego-los-troncos-del-roble-2", "leidang": "juego-los-cofres-del-barco-2", "norn": "juego-las-palabras-que-quedaron-2", "tatuagem": "juego-el-dibujo-al-compas-2", "bayeux": "juego-punto-a-punto-en-el-bordado-2", "vinlandmap": "juego-lo-que-es-antiguo-y-lo-que-es-nuevo-2", "hvitserkur": "juego-la-carrera-antes-del-sol-2", "hakarl": "juego-la-bandeja-de-tiburon-2", "kubb": "juego-el-rey-en-el-cesped-2"}}, "cor": {"waldere": "sagas", "jarrow": "viking", "cavalo": "viking", "geysir": "viking", "geismar": "viking", "leidang": "viking", "norn": "viking", "tatuagem": "viking", "bayeux": "viking", "vinlandmap": "viking", "hvitserkur": "contos", "hakarl": "viking", "kubb": "viking"}}')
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
NOVO = Path('lote59-dados/tela.js')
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
