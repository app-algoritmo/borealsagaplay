#!/usr/bin/env python3
# Aplica o lote 58: entradas jogo_<chave> no boreal.yaml (pt, en, no, es) e temas em jogos/tela.js.
# Rode dentro de ~/Documents/borealsagaplay, depois de descompactar o zip. Pode rodar mais de uma vez.
import json, re, sys
from pathlib import Path
D = json.loads('{"old_es": {"kormak": "juego-los-hoyos-de-kormakr", "tatterhood": "juego-los-harapos-de-tatterhood", "vatnsdaela": "juego-las-piedras-del-valle", "assipattle": "juego-las-brasas-de-assipattle", "fulford": "juego-la-linea-de-banderas", "emma": "juego-los-caminos-de-la-reina", "gudbrand": "juego-la-apuesta-de-gudbrand", "hallfred": "juego-los-puentes-de-hallfredr", "hardar": "juego-los-vigias-de-los-islotes", "hodr": "juego-quien-miente", "holger": "juego-la-forma-que-desaparecio", "kalevipoeg": "juego-las-piedras-de-kalevipoeg", "knytlinga": "juego-el-mapa-de-los-reinos"}, "keys": ["skoggangr", "cumwhitton", "eyrarland", "frojel", "brunost", "lundehund", "nyckelharpa", "bjarkamal", "emprestimos", "brinquedos", "lyktemenn", "vadmal", "gunnbjorn"], "stems": {"pt": {"skoggangr": "jogo-tres-anos-ou-para-sempre", "cumwhitton": "jogo-os-tumulos-de-cumwhitton", "eyrarland": "jogo-o-homem-de-bronze", "frojel": "jogo-as-caixas-do-cais-de-frojel", "brunost": "jogo-os-blocos-de-brunost", "lundehund": "jogo-a-toca-do-lundehund", "nyckelharpa": "jogo-as-teclas-no-compasso", "bjarkamal": "jogo-a-noite-em-lejre", "emprestimos": "jogo-palavras-que-vieram-de-barco", "brinquedos": "jogo-a-espada-de-madeira", "lyktemenn": "jogo-a-lanterna-no-pantano", "vadmal": "jogo-as-batidas-do-tear", "gunnbjorn": "jogo-entre-os-recifes-de-gunnbjorn"}, "en": {"skoggangr": "game-three-years-or-for-ever", "cumwhitton": "game-the-graves-of-cumwhitton", "eyrarland": "game-the-bronze-man", "frojel": "game-the-crates-of-the-frojel-quay", "brunost": "game-the-blocks-of-brunost", "lundehund": "game-the-lundehund-s-burrow", "nyckelharpa": "game-the-keys-in-time", "bjarkamal": "game-the-night-at-lejre", "emprestimos": "game-words-that-came-by-boat", "brinquedos": "game-the-wooden-sword", "lyktemenn": "game-the-lantern-in-the-marsh", "vadmal": "game-the-beats-of-the-loom", "gunnbjorn": "game-between-gunnbjorn-s-skerries"}, "no": {"skoggangr": "spill-tre-ar-eller-for-alltid", "cumwhitton": "spill-gravene-i-cumwhitton", "eyrarland": "spill-bronsemannen", "frojel": "spill-kassene-pa-kaia-i-frojel", "brunost": "spill-brunostbitene", "lundehund": "spill-lundehundens-hule", "nyckelharpa": "spill-tangentene-i-takt", "bjarkamal": "spill-natten-i-lejre", "emprestimos": "spill-ord-som-kom-med-bat", "brinquedos": "spill-tresverdet", "lyktemenn": "spill-lykta-i-myra", "vadmal": "spill-slagene-i-veven", "gunnbjorn": "spill-mellom-gunnbjorns-skjaer"}, "es": {"skoggangr": "juego-tres-anos-o-para-siempre", "cumwhitton": "juego-las-tumbas-de-cumwhitton", "eyrarland": "juego-el-hombre-de-bronce", "frojel": "juego-las-cajas-del-muelle-de-frojel", "brunost": "juego-los-bloques-de-brunost", "lundehund": "juego-la-madriguera-del-lundehund", "nyckelharpa": "juego-las-teclas-al-compas", "bjarkamal": "juego-la-noche-en-lejre", "emprestimos": "juego-palabras-que-llegaron-en-barco", "brinquedos": "juego-la-espada-de-madera", "lyktemenn": "juego-el-farol-en-el-pantano", "vadmal": "juego-los-golpes-del-telar", "gunnbjorn": "juego-entre-los-escollos-de-gunnbjorn"}}, "cor": {"skoggangr": "viking", "cumwhitton": "viking", "eyrarland": "mitos", "frojel": "viking", "brunost": "viking", "lundehund": "viking", "nyckelharpa": "viking", "bjarkamal": "sagas", "emprestimos": "viking", "brinquedos": "viking", "lyktemenn": "contos", "vadmal": "viking", "gunnbjorn": "sagas"}}')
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
NOVO = Path('lote58-dados/tela.js')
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
