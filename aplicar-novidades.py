#!/usr/bin/env python3
# Liga a página Novidades (blog) no boreal.yaml: apelido da página nos 4 idiomas e link no rodapé (coluna O site).
# Rode dentro de ~/Documents/borealsagaplay, depois de descompactar o zip. Pode rodar mais de uma vez.
import re, sys
from pathlib import Path
Y = Path('boreal.yaml')
if not Y.exists():
    sys.exit('Rode este script dentro de ~/Documents/borealsagaplay')
y = Y.read_text(encoding='utf-8')
if '    novidades: novidades\n' in y:
    print('boreal.yaml: ja aplicado'); sys.exit(0)
SLUG = ['novidades', 'news', 'nyheter', 'novedades']
LINK = [('Novidades', '/pt/novidades/', '/pt/contato/ }'), ('News', '/news/', '/contact/ }'),
        ('Nyheter', '/no/nyheter/', '/no/kontakt/ }'), ('Novedades', '/es/novedades/', '/es/contacto/ }')]
# 1) apelido da página dentro de cada bloco `paginas:` (depois da linha `jogos:`)
partes = [m.start() for m in re.finditer(r'^  paginas:\n', y, re.M)]
assert len(partes) == 4, 'esperava 4 blocos paginas'
for n in reversed(range(4)):
    i = partes[n]
    m = re.compile(r'^    jogos: .*\n', re.M).search(y, i)
    assert m, 'linha jogos nao encontrada no bloco %d' % n
    y = y[:m.end()] + '    novidades: %s\n' % SLUG[n] + y[m.end():]
# 2) link no rodapé, logo depois de "Fale conosco"
for rotulo, url, ancora in LINK:
    m = re.search(r'^      - \{ rotulo: [^\n]*url: %s\n' % re.escape(ancora), y, re.M)
    assert m, 'link de contato nao encontrado: ' + ancora
    y = y[:m.end()] + '      - { rotulo: %s, url: %s }\n' % (rotulo, url) + y[m.end():]
Y.write_text(y, encoding='utf-8')
print('boreal.yaml: Novidades ligada nos 4 idiomas')
