#!/usr/bin/env python3
"""Menu e faixa do topo alegres e vivos. Rode na raiz do repositorio."""
import pathlib,sys
p=pathlib.Path("temas/boreal/estatico/css/boreal.css")
if not p.exists(): sys.exit("Rode na raiz do repositorio (borealsagaplay).")
MARCA="Faixa do topo e menu alegres, vivos"
t=p.read_text(encoding="utf-8")
if MARCA in t: sys.exit("Ja aplicado.")
p.write_text(t.rstrip("\n")+"\n"+'\n/* ── Faixa do topo e menu alegres, vivos ─────────────────── */\n.faixa-topo{\n  background:linear-gradient(90deg,#6a2cf0 0%,#c21fb8 38%,#ff4f7b 68%,#ff9a1f 100%);\n  border-bottom:1px solid rgba(255,255,255,.35);color:#fff;\n  text-shadow:0 1px 2px rgba(60,10,90,.35);\n}\n.nav{\n  background:linear-gradient(90deg,#5b2fd6 0%,#8a2be2 22%,#d4208f 50%,#ff6a3d 76%,#ffb000 100%);\n  border-top:2px solid rgba(255,255,255,.55);border-bottom:3px solid #fff;\n  box-shadow:0 4px 18px -6px rgba(75,42,123,.55);\n}\n.nav a{color:#fff;text-shadow:0 1px 2px rgba(50,10,80,.45)}\n.nav a+a::before{background:rgba(255,255,255,.4)}\n.nav a:hover{background:rgba(255,255,255,.24);color:#fff}\n.nav a[aria-current]{box-shadow:0 0 0 2px #fff,0 4px 14px -2px rgba(40,10,70,.6);text-shadow:none}\n.nav a.nav-mitos[aria-current]{color:#1a1236}\nbody.noite .nav,body.pergaminho .nav{border-bottom-color:#fff}\n',encoding="utf-8")
print("OK: css atualizado")
