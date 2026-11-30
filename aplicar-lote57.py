#!/usr/bin/env python3
# Aplica o lote 57: entradas jogo_<chave> no boreal.yaml (pt, en, no, es) e temas em jogos/tela.js.
# Rode dentro de ~/Documents/theborealtimes, depois de descompactar o zip. Pode rodar mais de uma vez.
import json, re, sys
from pathlib import Path
D = json.loads('{"old_es": {"lanse": "juego-el-sondeo-en-l-anse-aux-meadows", "mestermoy": "juego-el-establo-de-la-mestermoy", "nidhoggr": "juego-las-raices-de-nidhoggr", "glassberget": "juego-la-subida-de-la-montana-de-cristal", "angrboda": "juego-el-bosque-de-hierro", "borgring": "juego-los-caminos-de-borgring", "borre": "juego-el-nudo-de-borre", "freydis": "juego-las-tripulaciones-de-freydis", "heidarviga": "juego-el-paramo-de-los-combates", "heidrun": "juego-el-hidromiel-de-heidrun", "hiisi": "juego-el-bosque-de-hiisi", "hoenir": "juego-el-rehen-y-los-intercambios", "karitrestakk": "juego-el-buey-y-las-cajas"}, "keys": ["bakkabraedur", "klaebersten", "patins", "torrfisk", "falcoes", "ninian", "varnhem", "tartushi", "hyllestad", "tinturaria", "onfim", "fuglefjell", "svalbard"], "stems": {"pt": {"bakkabraedur": "jogo-o-balde-de-sol-dos-irmaos", "klaebersten": "jogo-as-vasilhas-de-catpund", "patins": "jogo-o-lago-dos-patins-de-osso", "torrfisk": "jogo-o-bacalhau-da-costa", "falcoes": "jogo-os-falcoes-sadios", "ninian": "jogo-o-bau-de-prata", "varnhem": "jogo-achado-hipotese-ou-incerto", "tartushi": "jogo-o-canto-de-hedeby", "hyllestad": "jogo-as-mos-do-fiorde", "tinturaria": "jogo-o-fio-no-tacho-de-cor", "onfim": "jogo-as-letras-de-onfim", "fuglefjell": "jogo-a-borda-do-penhasco", "svalbard": "jogo-o-urso-de-1596"}, "en": {"bakkabraedur": "game-the-brothers-bucket-of-sunlight", "klaebersten": "game-the-vessels-of-catpund", "patins": "game-the-lake-of-the-bone-skates", "torrfisk": "game-the-cod-of-the-coast", "falcoes": "game-the-healthy-falcons", "ninian": "game-the-box-of-silver", "varnhem": "game-found-hypothesis-or-unknown", "tartushi": "game-the-singing-of-hedeby", "hyllestad": "game-the-millstones-of-the-fjord", "tinturaria": "game-the-yarn-in-the-vat-of-colour", "onfim": "game-onfim-s-letters", "fuglefjell": "game-the-cliff-edge", "svalbard": "game-the-bear-of-1596"}, "no": {"bakkabraedur": "spill-brodrenes-botte-med-sollys", "klaebersten": "spill-karene-fra-catpund", "patins": "spill-innsjoen-med-beinskoytene", "torrfisk": "spill-torsken-ved-kysten", "falcoes": "spill-de-friske-falkene", "ninian": "spill-kista-med-solv", "varnhem": "spill-funn-hypotese-eller-uvisst", "tartushi": "spill-sangen-i-hedeby", "hyllestad": "spill-kvernsteinene-ved-fjorden", "tinturaria": "spill-garnet-i-fargekaret", "onfim": "spill-onfims-bokstaver", "fuglefjell": "spill-kanten-av-fuglefjellet", "svalbard": "spill-bjornen-i-1596"}, "es": {"bakkabraedur": "juego-el-cubo-de-sol-de-los-hermanos", "klaebersten": "juego-las-vasijas-de-catpund", "patins": "juego-el-lago-de-los-patines-de-hueso", "torrfisk": "juego-el-bacalao-de-la-costa", "falcoes": "juego-los-halcones-sanos", "ninian": "juego-el-cofre-de-plata", "varnhem": "juego-hallazgo-hipotesis-o-incierto", "tartushi": "juego-el-canto-de-hedeby", "hyllestad": "juego-las-muelas-del-fiordo", "tinturaria": "juego-el-hilo-en-la-tina-de-color", "onfim": "juego-las-letras-de-onfim", "fuglefjell": "juego-el-borde-del-acantilado", "svalbard": "juego-el-oso-de-1596"}}, "cor": {"bakkabraedur": "contos", "klaebersten": "viking", "patins": "viking", "torrfisk": "viking", "falcoes": "viking", "ninian": "viking", "varnhem": "viking", "tartushi": "sagas", "hyllestad": "viking", "tinturaria": "viking", "onfim": "viking", "fuglefjell": "viking", "svalbard": "viking"}}')
Y = Path('boreal.yaml'); T = Path('jogos/tela.js')
if not Y.exists() or not T.exists():
    sys.exit('Rode este script dentro de ~/Documents/theborealtimes')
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
NOVO = Path('lote57-dados/tela.js')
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
