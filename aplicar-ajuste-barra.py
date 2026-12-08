#!/usr/bin/env python3
"""Aproxima a barra de icones da tela do jogo. Rode na raiz do repositorio."""
import pathlib, sys
p = pathlib.Path("temas/boreal/estatico/css/boreal.css")
if not p.exists(): sys.exit("Rode na raiz do repositorio (borealsagaplay).")
t = p.read_text(encoding="utf-8")
if "Barra de ícones mais perto da tela do jogo" in t: sys.exit("Ja aplicado.")
bloco = """
/* Barra de ícones mais perto da tela do jogo */
.cabeca-materia:has(.barra-jogo)+.texto-editorial{padding-top:0}
.cabeca-materia:has(.barra-jogo)+.texto-editorial .jogo{margin-top:14px}
"""
p.write_text(t.rstrip("\n") + "\n" + bloco, encoding="utf-8")
print("OK: espaco reduzido")
