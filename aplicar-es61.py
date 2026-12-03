#!/usr/bin/env python3
# Liga no boreal.yaml as 13 paginas de jogo em espanhol novas. Idempotente.
import json, sys
from pathlib import Path
D = {
 "sinfjotli": "juego-las-dos-pieles-de-lobo",
 "starkad": "juego-el-sorteo-de-odin",
 "overhogdal": "juego-el-telar-de-overhogdal",
 "hoen": "juego-el-collar-de-hoen",
 "audun": "juego-el-camino-del-oso",
 "finnboga": "juego-la-fuerza-de-finnbogi",
 "grobina": "juego-los-tumulos-de-grobina",
 "lif": "juego-el-refugio-de-lif",
 "ratatoskr": "juego-las-criaturas-del-arbol",
 "bosa": "juego-la-bolsa-de-sjod",
 "kroka": "juego-las-cajas-de-ref",
 "seidr": "juego-el-hilo-del-seidr",
 "selkiefocas": "juego-las-focas-de-las-rocas"
}
Y = Path('boreal.yaml')
if not Y.exists(): sys.exit('Rode dentro de ~/Documents/borealsagaplay')
t = Y.read_text(encoding='utf-8')
a = t.index('\nes:\n'); b = t.index('\n  curiosidades:', a)
bloco = t[a:b]; add = ''
for k, v in D.items():
    if ('    jogo_%s: ' % k) not in bloco: add += '\n    jogo_%s: %s' % (k, v)
t = t[:b] + add + t[b:]
Y.write_text(t, encoding='utf-8'); print('es ligados:', add.count('\n'))
