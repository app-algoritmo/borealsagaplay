#!/usr/bin/env python3
# Corrige chaves jogo_<x> repetidas no boreal.yaml (a repetida apagava a equivalencia entre idiomas
# e o seletor de idioma mandava para a home). Idempotente.
import re, sys
from pathlib import Path
Y = Path('boreal.yaml')
if not Y.exists(): sys.exit('Rode dentro de ~/Documents/borealsagaplay')
L = Y.read_text(encoding='utf-8').split('\n')
# 1) renomeia a primeira ocorrencia de cada chave repetida dentro do mesmo idioma
cur = None; vistos = {}; renomear = set()
for i, l in enumerate(L):
    if re.match(r"^['\"]?[a-z]{2}['\"]?:\s*$", l): cur = l.strip(); vistos = {}
    m = re.match(r'^    (jogo_\w+):\s*(\S+)', l)
    if m and cur:
        k = m.group(1)
        if k in vistos: renomear.add(vistos[k])
        vistos[k] = i
n = 0
for i in sorted(renomear):
    L[i] = re.sub(r'^(    jogo_\w+?):', r'\1_antigo:', L[i], 1); n += 1
print('chaves renomeadas:', n)
# 2) espanhol: jogos antigos que existem em es mas nao estavam ligados
ES_ANTIGO = {'norn': 'juego-el-hilo-de-las-nornas', 'sleipnir': 'juego-el-muro-de-asgard',
             'sigyn': 'juego-el-cuenco-de-sigyn', 'birka': 'juego-los-bienes-de-la-tumba'}
txt = '\n'.join(L)
i = txt.index('\nes:\n'); j = txt.index('  curiosidades: []', i)
bloco = txt[i:j]
add = ''
for k, v in ES_ANTIGO.items():
    if ('    jogo_%s_antigo:' % k) not in bloco:
        assert Path('conteudo/es/paginas/%s.md' % v).exists(), v
        add += '    jogo_%s_antigo: %s\n' % (k, v)
if add:
    txt = txt[:j] + add + txt[j:]
print('es antigos acrescentados:', add.count('\n'))
Y.write_text(txt, encoding='utf-8')
# 3) paginas de jogo que existem nos 4 idiomas mas nao estao ligadas no boreal.yaml (o seletor de idioma ia para a home)
import glob, os, collections
txt = Y.read_text(encoding='utf-8')
PRE = ('jogo-', 'game-', 'spill-', 'juego-')
def blocos(t):
    r = {}
    for l, mark in (('pt', '\npt:\n'), ('en', '\nen:\n'), ('no', '\n"no":\n'), ('es', '\nes:\n')):
        a = t.index(mark)
        b = t.index('\n  curiosidades:', a)
        r[l] = (a, b)
    return r
B = blocos(txt)
ref = {l: {} for l in B}   # slug -> chave
for l, (a, b) in B.items():
    for m in re.finditer(r'^    (jogo_\w+):\s*(\S+)', txt[a:b], re.M): ref[l][m.group(2)] = m.group(1)
pag = {}
for l in B:
    d = collections.defaultdict(list)
    for f in glob.glob('conteudo/%s/paginas/*.md' % l):
        s = os.path.basename(f)[:-3]
        if not s.startswith(PRE): continue
        o = re.search(r'^  ordem: (\d+)', open(f, encoding='utf-8').read(), re.M)
        if o: d[o.group(1)].append(s)
    pag[l] = d
novos = {l: [] for l in B}; pulou = 0
for o, pts in pag['pt'].items():
    pt_sem = [s for s in pts if s not in ref['pt']]
    for l in ('pt', 'en', 'no', 'es'):
        sem = [s for s in pag[l].get(o, []) if s not in ref[l]]
        if not sem: continue
        if len(sem) != 1: pulou += 1; continue
        if l == 'pt':
            chave = 'jogo_o%s' % o
        else:
            if len(pt_sem) == 1: chave = 'jogo_o%s' % o
            elif len(pts) == 1 and pts[0] in ref['pt']: chave = ref['pt'][pts[0]]
            else: pulou += 1; continue
        novos[l].append('    %s: %s\n' % (chave, sem[0]))
# pt precisa da chave tambem quando so os outros idiomas faltam: garantido acima (pt_sem nao vazio => pt entra)
tot = 0
for l in ('es', 'no', 'en', 'pt'):   # de tras para frente, para nao deslocar os indices
    if not novos[l]: continue
    a, b = blocos(txt)[l]
    txt = txt[:b] + '\n' + ''.join(novos[l]).rstrip('\n') + txt[b:]
    tot += len(novos[l])
Y.write_text(txt, encoding='utf-8')
print('paginas de jogo ligadas:', tot, '| ambiguas, puladas:', pulou)
