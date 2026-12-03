#!/usr/bin/env python3
# Junta os jogos duplicados do lote 59 (mesma historia, duas paginas "jogo-x" e "jogo-x-2").
# Mantem a pagina sem "-2", repassa a chave do yaml, aponta as materias para ela e cria redirecionamento.
# Rode dentro de ~/Documents/borealsagaplay. Pode rodar mais de uma vez.
import re, sys, glob, collections
from pathlib import Path
import yaml
Y = Path('boreal.yaml')
if not Y.exists(): sys.exit('Rode dentro de ~/Documents/borealsagaplay')
txt = Y.read_text(encoding='utf-8')
y = yaml.safe_load(txt)
PREF = {'pt': '/pt/', 'en': '/', 'no': '/no/', 'es': '/es/'}
def titulo(l, slug):
    f = Path('conteudo/%s/paginas/%s.md' % (l, slug))
    if not f.exists(): return None
    m = re.search(r'^titulo:\s*"?(.+?)"?\s*$', f.read_text(encoding='utf-8'), re.M)
    return m.group(1) if m else None
pt = {k: v for k, v in y['pt']['paginas'].items() if k.startswith('jogo_')}
por_t = collections.defaultdict(list)
for k, v in pt.items(): por_t[titulo('pt', v)].append(k)
pares = []
for t, ks in por_t.items():
    if len(ks) == 2:
        velho = [k for k in ks if re.fullmatch(r'jogo_o\d+', k)]
        novo = [k for k in ks if k not in velho]
        if len(velho) == 1 and len(novo) == 1: pares.append((velho[0], novo[0]))
print('pares:', len(pares))
red = []; apagar = []; trocar = []; chaves_fora = collections.defaultdict(list); chaves_novo = {}
for velho, novo in pares:
    for l in PREF:
        p = y[l]['paginas']
        a, b = p.get(velho), p.get(novo)
        if not a or not b or a == b: continue
        fa = Path('conteudo/%s/paginas/%s.md' % (l, a)); fb = Path('conteudo/%s/paginas/%s.md' % (l, b))
        if not fa.exists() or not fb.exists(): continue
        sa = re.search(r'<script src="(/g/(?!tela)[^"?]+)', fa.read_text(encoding='utf-8'))
        sb = re.search(r'<script src="(/g/(?!tela)[^"?]+)', fb.read_text(encoding='utf-8'))
        if not sa or not sb or sa.group(1) != sb.group(1):
            print('PULEI (jogos diferentes):', l, a, b); continue
        apagar.append(fb); trocar.append((l, b, a)); chaves_fora[l].append(velho); chaves_novo[(l, novo)] = a
        red.append('%s%s/  %s%s/  301' % (PREF[l], b, PREF[l], a))
# 1) yaml: chave nova aponta para a pagina mantida; chave velha sai
linhas = txt.split('\n'); lang = None; out = []
for ln in linhas:
    m = re.match(r'^([a-z]{2}):\s*$', ln)
    if m: lang = m.group(1)
    mk = re.match(r'^(    )(jogo_[a-z0-9_]+): (.+)$', ln)
    if mk and lang:
        if mk.group(2) in chaves_fora[lang]: continue
        if (lang, mk.group(2)) in chaves_novo:
            ln = '    %s: %s' % (mk.group(2), chaves_novo[(lang, mk.group(2))])
    out.append(ln)
Y.write_text('\n'.join(out), encoding='utf-8')
# 2) materias e paginas apontam para a pagina mantida
n = 0
for l, b, a in trocar:
    for f in glob.glob('conteudo/%s/**/*.md' % l, recursive=True):
        t = Path(f).read_text(encoding='utf-8')
        t2 = t.replace('](%s%s/)' % (PREF[l], b), '](%s%s/)' % (PREF[l], a))
        if t2 != t: Path(f).write_text(t2, encoding='utf-8'); n += 1
# 3) apaga as paginas duplicadas
for f in apagar:
    if f.exists(): f.unlink()
# 4) redirecionamentos (estaticos, antes da regra dinamica)
R = Path('_redirects'); r = R.read_text(encoding='utf-8')
novas = [x for x in red if x.split()[0] + ' ' not in r]
marca = '\n# Endereços antigos: o inglês passou para a raiz'
i = r.index(marca)
r = r[:i].rstrip('\n') + '\n' + '\n'.join(novas) + '\n' + r[i:]
R.write_text(r, encoding='utf-8')
print('paginas apagadas:', len(apagar), '| arquivos reapontados:', n, '| redirecionamentos:', len(novas))
