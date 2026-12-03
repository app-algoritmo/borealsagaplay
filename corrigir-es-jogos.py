#!/usr/bin/env python3
# Liga ao pt/en/no as paginas de jogo em espanhol que estavam com chave diferente no boreal.yaml. Idempotente.
import re, sys
from pathlib import Path
Y = Path('boreal.yaml')
if not Y.exists(): sys.exit('Rode dentro de ~/Documents/borealsagaplay')
MAPA = {  # pagina em es -> chave que pt/en/no ja usam
 'juego-los-pares-de-snorri': 'jogo_snor', 'juego-cada-acto-en-su-saga': 'jogo_snorri',
 'juego-el-recitador-de-la-ley': 'jogo_alt', 'juego-el-caballo-de-freyr': 'jogo_hraf',
 'juego-la-serpiente-del-lagarfljot': 'jogo_lag', 'juego-la-calzada-de-maldon': 'jogo_mal',
 'juego-la-batalla-de-svolder': 'jogo_svo', 'juego-construir-trelleborg': 'jogo_trel',
 'juego-el-viento-del-norte': 'jogo_vento', 'juego-la-niebla-del-draugen': 'jogo_draug',
 'juego-la-ruta-de-gudrid': 'jogo_gudr', 'juego-el-duelo-de-gunnlaug': 'jogo_gunn',
 'juego-la-piel-de-foca': 'jogo_selkie', 'juego-la-travesia-del-fiordo': 'jogo_groen',
 'juego-la-galera-de-up-helly-aa': 'jogo_helly', 'juego-la-balanza-de-la-paz': 'jogo_aesirvanir',
 'juego-los-cuatro-bloques': 'jogo_conversao', 'juego-el-campo-de-emboscadas': 'jogo_magnus1103',
 'juego-las-campanas-de-constantinopla': 'jogo_constantinopla', 'juego-los-anillos-del-porton': 'jogo_fjolsvinn',
}
t = Y.read_text(encoding='utf-8')
a = t.index('\nes:\n'); b = t.index('\n  curiosidades:', a)
bloco = t[a:b]
# duplicata: o hilo de las nornas ja esta em jogo_norn_antigo
bloco = re.sub(r'^    jogo_nornas: juego-el-hilo-de-las-nornas\n?', '', bloco, flags=re.M)
n = 0
# primeiro libera nomes ocupados (snorri), depois renomeia
for slug in ['juego-los-pares-de-snorri', 'juego-cada-acto-en-su-saga'] + [s for s in MAPA if s not in ('juego-los-pares-de-snorri', 'juego-cada-acto-en-su-saga')]:
    novo = MAPA[slug]
    m = re.search(r'^    (jogo_[\w-]+): %s$' % re.escape(slug), bloco, re.M)
    if not m or m.group(1) == novo: continue
    bloco = bloco[:m.start()] + '    %s: %s' % (novo, slug) + bloco[m.end():]; n += 1
t = t[:a] + bloco + t[b:]
Y.write_text(t, encoding='utf-8')
print('chaves de es ligadas:', n)
