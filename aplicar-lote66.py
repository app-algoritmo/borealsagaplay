#!/usr/bin/env python3
# Aplica o lote 66: entradas jogo_<chave> no boreal.yaml (pt, en, no, es) e temas em jogos/tela.js.
# Rode dentro de ~/Documents/borealsagaplay, depois de descompactar o zip. Pode rodar mais de uma vez.
import json, re, sys
from pathlib import Path
D = json.loads('{"old_es": {"patos": "juego-el-cardo-en-silencio", "thjalfi": "juego-los-huesos-sobre-la-piel", "thorvard": "juego-las-rafagas-de-viento", "vardoger": "juego-los-pasos-antes-de-la-persona", "princesa": "juego-la-respuesta-a-cada-frase", "hraesvelgr": "juego-el-viento-de-las-alas", "ilmarinen": "juego-el-oro-en-la-brasa", "nornagest": "juego-la-llama-de-la-vela", "carneiro": "juego-el-lobo-en-la-puerta", "islandes": "juego-las-escenas-del-relato", "leao": "juego-las-runas-del-leon", "marbendill": "juego-el-marbendill-en-el-agua", "tratado": "juego-pergamino-sello-y-pluma"}, "keys": ["nansen", "surtsey", "vega", "gunnerside", "rasmussen", "baardsen", "kontiki", "amundsen", "eldfell", "norge", "maud", "sverdrup", "gran"], "stems": {"pt": {"nansen": "jogo-os-pacotes-de-carne-seca", "surtsey": "jogo-os-marcos-de-pedra-da-ilha-nova", "vega": "jogo-as-amostras-da-costa-gelada", "gunnerside": "jogo-as-cargas-da-usina", "rasmussen": "jogo-os-cadernos-do-iglu", "baardsen": "jogo-os-livros-e-as-cancoes", "kontiki": "jogo-os-peixes-voadores-do-conves", "amundsen": "jogo-as-bandeirinhas-da-neve", "eldfell": "jogo-os-cobertores-para-os-barcos", "norge": "jogo-noruega-estados-unidos-e-italia", "maud": "jogo-noruega-siberia-e-canada", "sverdrup": "jogo-as-toras-e-caixas-do-fram", "gran": "jogo-no-compasso-do-motor"}, "en": {"nansen": "game-the-packets-of-dried-meat", "surtsey": "game-the-stone-markers-of-the-new-island", "vega": "game-the-samples-of-the-frozen-coast", "gunnerside": "game-the-charges-of-the-plant", "rasmussen": "game-the-notebooks-of-the-igloo", "baardsen": "game-the-books-and-the-songs", "kontiki": "game-the-flying-fish-of-the-deck", "amundsen": "game-the-small-flags-of-the-snow", "eldfell": "game-the-blankets-for-the-boats", "norge": "game-norway-the-united-states-and-italy", "maud": "game-norway-siberia-and-canada", "sverdrup": "game-the-logs-and-crates-of-the-fram", "gran": "game-in-time-with-the-engine"}, "no": {"nansen": "spill-pakkene-med-torket-kjott", "surtsey": "spill-steinmerkene-pa-den-nye-oya", "vega": "spill-provene-fra-den-islagte-kysten", "gunnerside": "spill-ladningene-i-anlegget", "rasmussen": "spill-notatbokene-i-iglooen", "baardsen": "spill-bokene-og-visene", "kontiki": "spill-flyvefiskene-pa-dekket", "amundsen": "spill-de-sma-flaggene-i-snoen", "eldfell": "spill-teppene-til-batene", "norge": "spill-norge-usa-og-italia", "maud": "spill-norge-sibir-og-canada", "sverdrup": "spill-stokkene-og-kassene-pa-fram", "gran": "spill-i-takt-med-motoren"}, "es": {"nansen": "juego-los-paquetes-de-carne-seca", "surtsey": "juego-los-mojones-de-piedra-de-la-isla-nueva", "vega": "juego-las-muestras-de-la-costa-helada", "gunnerside": "juego-las-cargas-de-la-central", "rasmussen": "juego-los-cuadernos-del-iglu", "baardsen": "juego-los-libros-y-las-canciones", "kontiki": "juego-los-peces-voladores-de-la-cubierta", "amundsen": "juego-las-banderitas-de-la-nieve", "eldfell": "juego-las-mantas-para-los-barcos", "norge": "juego-noruega-estados-unidos-e-italia", "maud": "juego-noruega-siberia-y-canada", "sverdrup": "juego-los-troncos-y-cajas-del-fram", "gran": "juego-al-compas-del-motor"}}, "cor": {"nansen": "viking", "surtsey": "viking", "vega": "viking", "gunnerside": "viking", "rasmussen": "viking", "baardsen": "viking", "kontiki": "viking", "amundsen": "viking", "eldfell": "viking", "norge": "viking", "maud": "viking", "sverdrup": "viking", "gran": "viking"}}')
Y = Path('boreal.yaml'); T = Path('jogos/tela.js')
if not Y.exists() or not T.exists():
    sys.exit('Rode este script dentro de ~/Documents/borealsagaplay')
y = Y.read_text(encoding='utf-8')
if ('    jogo_%s:' % D['keys'][0]) in y:
    print('boreal.yaml: ja aplicado')
else:
    ancoras = {'pt': '    jogo_hemmingstedt: jogo-o-escudo-na-estrada-estreita\n', 'en': '    jogo_hemmingstedt: game-the-shield-on-the-narrow-road\n', 'no': '    jogo_hemmingstedt: spill-skjoldet-pa-den-smale-veien\n'}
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
NOVO = Path('lote66-dados/tela.js')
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
