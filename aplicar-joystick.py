#!/usr/bin/env python3
# Avisa que os jogos funcionam com controle (joystick): nota das paginas de jogo, texto do Arcade e texto da capa.
# Rode dentro de ~/Documents/borealsagaplay. Pode rodar mais de uma vez.
import sys
from pathlib import Path
if not Path('boreal.yaml').exists():
    sys.exit('Rode este script dentro de ~/Documents/borealsagaplay')
NOTA = {
 'Toque no jogo para abrir em tela cheia. No computador, Esc sai; no celular, use o botão ✕.': ' 🎮 Também funciona com controle: conecte e aperte um botão.',
 'Tap the game to open it fullscreen. On a computer, Esc exits; on a phone, use the ✕ button.': ' 🎮 Also works with a game controller: connect it and press a button.',
 'Trykk på spillet for å åpne det på hel skjerm. På datamaskin avslutter du med Esc; på mobil bruker du ✕-knappen.': ' 🎮 Fungerer også med spillkontroller: koble den til og trykk på en knapp.',
 'Toca el juego para abrirlo a pantalla completa. En el ordenador, Esc sale; en el móvil, usa el botón ✕.': ' 🎮 También funciona con mando: conéctalo y pulsa un botón.',
}
LEAD = {
 'Abre em tela cheia no celular, no tablet e no computador."': ' Funciona também com controle (joystick), além de toque e teclado.',
 'It opens fullscreen on a phone, tablet or computer."': ' It also works with a game controller, besides touch and keyboard.',
 'Det åpner seg på hel skjerm på mobil, nettbrett eller datamaskin."': ' Det fungerer også med spillkontroller, i tillegg til berøring og tastatur.',
 'Se abre a pantalla completa en el móvil, la tableta o el ordenador."': ' También funciona con mando, además de la pantalla táctil y el teclado.',
}
YAML = {
 'Sem cadastro, sem coleta de dados.\n': ' Funciona também com controle (joystick).',
 'No sign-up, no data collection.\n': ' It also works with a game controller.',
 'Uten registrering og uten datainnsamling.\n': ' Det fungerer også med spillkontroller.',
 'Sin registro y sin recogida de datos.\n': ' También funciona con mando.',
}
n1 = n2 = 0
for f in Path('conteudo').glob('*/paginas/*.md'):
    s = f.read_text(encoding='utf-8'); o = s
    for base, extra in NOTA.items():
        a = '<p class="jogo-nota">' + base + '</p>'
        if a in s: s = s.replace(a, '<p class="jogo-nota">' + base + extra + '</p>'); n1 += 1
    if '\ntemplate: arcade' in s:
        for base, extra in LEAD.items():
            if base in s and extra.strip() not in s:
                s = s.replace(base, base[:-1] + extra + '"'); n2 += 1
    if s != o: f.write_text(s, encoding='utf-8')
Y = Path('boreal.yaml'); y = Y.read_text(encoding='utf-8'); n3 = 0
for base, extra in YAML.items():
    k = 'jogos_texto:'
    for line in [l for l in y.split('\n') if l.strip().startswith(k) and (base.strip() in l) and extra.strip() not in l]:
        y = y.replace(line, line + extra); n3 += 1
Y.write_text(y, encoding='utf-8')
print('notas nas paginas de jogo: %d; texto do Arcade: %d; texto da capa: %d' % (n1, n2, n3))
