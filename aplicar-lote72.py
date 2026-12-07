#!/usr/bin/env python3
# Aplica o lote 72: entradas jogo_<chave> no boreal.yaml (pt, en, no, es) e temas em jogos/tela.js.
# Rode dentro de ~/Documents/borealsagaplay, depois de descompactar o zip. Pode rodar mais de uma vez.
import json, re, sys
from pathlib import Path
D = json.loads('{"keys": ["swanage", "sigurd", "benfleet", "cynwit", "hingston", "aclea", "londres1016", "menai", "turgeis", "paris845", "godfred", "dublin1171", "islandbridge"], "stems": {"pt": {"swanage": "jogo-os-aneis-sagrados-da-costa", "sigurd": "jogo-as-tochas-de-mael-brigte", "benfleet": "jogo-os-fardos-do-butim-do-acampamento", "cynwit": "jogo-os-corvos-do-estandarte", "hingston": "jogo-a-corrida-pela-colina-de-hingston", "aclea": "jogo-as-tres-caixas-de-851", "londres1016": "jogo-o-fosso-em-volta-de-londres", "menai": "jogo-o-escudo-do-estreito", "turgeis": "jogo-o-barco-do-lago-owel", "paris845": "jogo-as-barras-de-prata-do-sena", "godfred": "jogo-o-muro-e-a-palicada-do-rei", "dublin1171": "jogo-o-escudo-do-portao-oriental", "islandbridge": "jogo-os-escudos-do-campo-do-liffey"}, "en": {"swanage": "game-the-holy-rings-of-the-coast", "sigurd": "game-the-torches-of-mael-brigte", "benfleet": "game-the-bundles-of-booty-from-the-camp", "cynwit": "game-the-ravens-of-the-banner", "hingston": "game-the-run-across-hingston-down", "aclea": "game-the-three-boxes-of-851", "londres1016": "game-the-ditch-around-london", "menai": "game-the-shield-of-the-strait", "turgeis": "game-the-boat-on-lough-owel", "paris845": "game-the-silver-bars-of-the-seine", "godfred": "game-the-king-s-wall-and-palisade", "dublin1171": "game-the-shield-of-the-eastern-gate", "islandbridge": "game-the-shields-on-the-field-of-the-liffey"}, "no": {"swanage": "spill-de-hellige-ringene-pa-kysten", "sigurd": "spill-faklene-til-mael-brigte", "benfleet": "spill-byttebyltene-fra-leiren", "cynwit": "spill-krakene-pa-banneret", "hingston": "spill-lopet-over-hingston-down", "aclea": "spill-de-tre-boksene-fra-851", "londres1016": "spill-grofta-rundt-london", "menai": "spill-skjoldet-i-sundet", "turgeis": "spill-baten-pa-lough-owel", "paris845": "spill-solvbarrene-ved-seinen", "godfred": "spill-kongens-mur-og-palisade", "dublin1171": "spill-skjoldet-ved-ostporten", "islandbridge": "spill-skjoldene-pa-marka-ved-liffey"}, "es": {"swanage": "juego-los-anillos-sagrados-de-la-costa", "sigurd": "juego-las-antorchas-de-mael-brigte", "benfleet": "juego-los-fardos-del-botin-del-campamento", "cynwit": "juego-los-cuervos-del-estandarte", "hingston": "juego-la-carrera-por-la-colina-de-hingston", "aclea": "juego-las-tres-cajas-de-851", "londres1016": "juego-el-foso-alrededor-de-londres", "menai": "juego-el-escudo-del-estrecho", "turgeis": "juego-el-barco-del-lago-owel", "paris845": "juego-las-barras-de-plata-del-sena", "godfred": "juego-el-muro-y-la-empalizada-del-rey", "dublin1171": "juego-el-escudo-de-la-puerta-oriental", "islandbridge": "juego-los-escudos-del-campo-del-liffey"}}, "cor": {"swanage": "viking", "sigurd": "sagas", "benfleet": "viking", "cynwit": "viking", "hingston": "viking", "aclea": "viking", "londres1016": "viking", "menai": "viking", "turgeis": "viking", "paris845": "viking", "godfred": "viking", "dublin1171": "viking", "islandbridge": "viking"}}')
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
