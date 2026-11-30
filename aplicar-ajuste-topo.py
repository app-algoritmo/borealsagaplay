#!/usr/bin/env python3
# Ajusta o espaçamento dos ícones do topo (sacola e avatar) no celular. Idempotente.
from pathlib import Path
p = Path('temas/boreal/estatico/css/boreal.css')
t = p.read_text(encoding='utf-8')
if 'ajuste-topo' in t:
    print('já estava'); raise SystemExit
t = t.rstrip('\n') + '''
/* ajuste-topo */
.faixa-topo a.loja-sacola,.faixa-topo a.conta-avatar{margin-right:0}
@media (max-width:640px){
  .faixa-topo .env > span:last-child{gap:10px}
  .faixa-topo .idiomas{gap:8px}
  .faixa-topo .topo-marca{gap:4px}
  .faixa-topo .env{letter-spacing:.03em}
}
'''
p.write_text(t, encoding='utf-8')
print('OK. Próximo: python3 publicar.py construir')
