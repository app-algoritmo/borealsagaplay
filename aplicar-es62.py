#!/usr/bin/env python3
# Liga no boreal.yaml as 13 paginas de jogo em espanhol novas. Idempotente.
import json, sys
from pathlib import Path
D = {
 "hiddensee": "juego-los-colgantes-de-hiddensee",
 "mammen": "juego-las-hachas-de-mammen",
 "topon": "juego-las-granjas-del-danelaw",
 "trow": "juego-la-melodia-de-los-trows",
 "bricio": "juego-el-cuadrado-de-numeros",
 "eiriksmal": "juego-los-reyes-del-cortejo",
 "eketorp": "juego-las-puertas-de-eketorp",
 "gigante": "juego-los-hermanos-de-piedra",
 "gjellestad": "juego-la-travesia-del-barco",
 "gnezdovo": "juego-el-cambio-de-barcos",
 "haraldklak": "juego-hasta-la-desembocadura-del-rio",
 "hvalsey": "juego-el-muro-de-piedras",
 "joik": "juego-escucha-y-reconoce"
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
