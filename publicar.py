#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
BOREAL SAGA PLAY — gerador do site e ferramentas de redação.

    python3 publicar.py construir     gera o site em site/
    python3 publicar.py nova          cria o esqueleto de uma matéria
    python3 publicar.py imagem        prepara a foto: 1200×675 WebP
    python3 publicar.py imagem-lote   converte uma pasta inteira (nome do arquivo = apelido)
    python3 publicar.py checar        copidesque automático
    python3 publicar.py servir        http://localhost:8000

Automatiza a mecânica da publicação: conversão, capa, páginas de editoria,
feeds, SEO, verificação de padrão. Não escreve os textos.
"""

import hashlib
import unicodedata
import json
import os
import re
import shutil
import sys
from datetime import date, datetime
from pathlib import Path
from zoneinfo import ZoneInfo

import markdown
import yaml
from jinja2 import Environment, FileSystemLoader, StrictUndefined, select_autoescape

RAIZ = Path(__file__).resolve().parent
CONFIG = RAIZ / "boreal.yaml"
CONTEUDO = RAIZ / "conteudo"
TEMA = RAIZ / "temas" / "boreal"
SAIDA = RAIZ / "site"

MESES = {
    "pt": ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho",
           "agosto", "setembro", "outubro", "novembro", "dezembro"],
    "en": ["January", "February", "March", "April", "May", "June", "July",
           "August", "September", "October", "November", "December"],
    "no": ["januar", "februar", "mars", "april", "mai", "juni", "juli",
           "august", "september", "oktober", "november", "desember"],
    "es": ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio",
           "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
}

PROIBIDAS = [
    "imperdível", "icônico", "excepcional", "inigualável", "luxuoso",
    "deslumbrante", "exuberante", "surpreendente", "incrível", "revolucionário",
    "disruptivo", "queridinho", "must have", "must-have", "cobiçado",
    "unmissable", "iconic", "coveted", "breathtaking", "game-changing",
]

CAMPOS_OBRIGATORIOS = ["titulo", "resumo", "secao", "natureza", "autor", "data"]

# Faixa de tamanho que o copidesque considera razoável, em palavras.
PALAVRAS_MIN, PALAVRAS_MAX = 400, 1500

# Quantas matérias cada bloco de editoria mostra na capa.
POR_BLOCO = 4


# ---------------------------------------------------------------- utilidades

def romano(n):
    """Ano em algarismos romanos (2026 -> MMXXVI)."""
    r = ""
    for v, s in [(1000,"M"),(900,"CM"),(500,"D"),(400,"CD"),(100,"C"),(90,"XC"),
                 (50,"L"),(40,"XL"),(10,"X"),(9,"IX"),(5,"V"),(4,"IV"),(1,"I")]:
        while n >= v:
            r += s; n -= v
    return r


def data_longa(d: date, lang="pt") -> str:
    if lang == "en":
        return f"{MESES['en'][d.month - 1]} {d.day}, {d.year}"
    if lang == "no":
        return f"{d.day}. {MESES['no'][d.month - 1]} {d.year}"
    if lang == "es":
        return f"{d.day} de {MESES['es'][d.month - 1]} de {d.year}"
    return f"{d.day} de {MESES['pt'][d.month - 1]} de {d.year}"


def data_curta(d: date, lang="pt") -> str:
    if lang == "en":
        return f"{d.day} {MESES['en'][d.month - 1][:3]} {d.year}"
    if lang == "no":
        return f"{d.day}. {MESES['no'][d.month - 1][:3]} {d.year}"
    return f"{d.day} {MESES[lang if lang in MESES else 'pt'][d.month - 1][:3]} {d.year}"


def carregar_config() -> dict:
    with CONFIG.open(encoding="utf-8") as f:
        cfg = yaml.safe_load(f)
    # Idioma com `ativo: false` fica pronto mas fora do site (nem menu, nem
    # hreflang, nem sitemap) até ter conteúdo. BOREAL_TODOS_IDIOMAS=1 liga tudo,
    # para testar.
    if not os.environ.get("BOREAL_TODOS_IDIOMAS"):
        cfg["idiomas"] = [i for i in cfg["idiomas"] if i.get("ativo", True)]
    return cfg


_cache_md = {}


def ler_markdown(caminho: Path):
    # O mesmo arquivo é lido duas vezes por construção: uma para montar o mapa
    # de equivalências entre idiomas, outra para renderizar a página. Converter
    # markdown duas vezes por matéria dobraria o tempo de build sem necessidade.
    chave = (str(caminho), caminho.stat().st_mtime_ns)
    if chave not in _cache_md:
        bruto = caminho.read_text(encoding="utf-8")
        meta, corpo = {}, bruto
        if bruto.startswith("---"):
            _, cabeca, corpo = bruto.split("---", 2)
            meta = yaml.safe_load(cabeca) or {}
        md = markdown.Markdown(
            extensions=["tables", "attr_list", "footnotes", "smarty"])
        _cache_md[chave] = (meta, md.convert(corpo.strip()))
    meta, html = _cache_md[chave]
    return dict(meta), html


def escrever(destino: Path, texto: str):
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_text(texto, encoding="utf-8")


def slug_da_secao(nome: str, secoes: list) -> str:
    for s in secoes:
        if s["nome"] == nome:
            return s["slug"]
    return ""


def hoje_na_redacao(cfg) -> date:
    """A data de hoje no fuso da redação, não no da máquina que constrói.

    A Cloudflare constrói em UTC. À meia-noite e cinco de Oslo ainda são
    23h05 em UTC, e o cabeçalho sairia com a data de ontem — justamente na
    reconstrução noturna que existe para virar a data.
    """
    fuso = cfg["site"]["local"].get("fuso")
    return datetime.now(ZoneInfo(fuso)).date() if fuso else date.today()


_TRANS = {"æ": "ae", "ø": "o", "å": "a", "ð": "d", "þ": "th", "ß": "ss", "ł": "l", "œ": "oe", "đ": "d"}


_FRACAS = set("the of and a an in on at to for with by from as or but that who whom which whose "
              "is was are were he she it his her its their in into over de da do das dos e em no na nos nas "
              "um uma o os as que com por para sobre og i en et som med av til pa fra den det de".split())


def slugify(txt, maximo=60):
    """Título -> endereço: sem acento, minúsculo, hífens, cortado em palavra."""
    t = "".join(_TRANS.get(c, c) for c in str(txt).lower())
    t = unicodedata.normalize("NFKD", t)
    t = "".join(c for c in t if not unicodedata.combining(c))
    t = re.sub(r"[^a-z0-9]+", "-", t).strip("-")
    if len(t) > maximo:
        corte = t[:maximo]
        i = corte.rfind("-")
        t = corte[:i] if i >= 20 else corte
    palavras = t.split("-")
    while len(palavras) > 3 and palavras[-1] in _FRACAS:
        palavras.pop()
    return "-".join(palavras)


def slugs_do_idioma(cfg, idioma):
    """Endereço de cada matéria no idioma, sem data: /slug/ (com o prefixo do
    idioma). Idiomas com `slug_do_titulo: true` tiram o endereço do título;
    os outros usam o apelido do arquivo. Um campo `slug:` no cabeçalho vence.
    As matérias mais antigas ficam com o nome livre; a que colide ganha -2."""
    curto = idioma["curto"]
    t = cfg[curto]
    usados = {"g", "estatico", "admin", "pt", "en", "no", "es", "busca"}
    usados |= set(t["paginas"].values()) | {s["slug"] for s in t["secoes"]}
    usados |= {p.stem for p in (CONTEUDO / curto / "paginas").glob("*.md")}
    saida = {}
    for arq in sorted((CONTEUDO / curto / "materias").glob("*.md")):
        meta, _ = ler_markdown(arq)
        base = str(meta.get("slug") or "").strip()
        if not base:
            base = (slugify(meta.get("titulo", "")) if idioma.get("slug_do_titulo")
                    else apelido_de(arq))
        s, n = base, 2
        while s in usados:
            s, n = f"{base}-{n}", n + 1
        usados.add(s)
        saida[arq.name] = s
    return saida


def apelido_de(arquivo: Path) -> str:
    """O nome do arquivo sem o prefixo de data."""
    return re.sub(r"^\d{4}-\d{2}-\d{2}-", "", arquivo.stem)


def mapa_de_equivalencias(cfg):
    """Para cada peça do jornal, o endereço dela em cada idioma.

    Os apelidos mudam de idioma para idioma: /economia/ é /en/economy/ e
    /privacidade/ é /en/privacy/. Sem este mapa, o seletor de idioma e as
    etiquetas hreflang apontariam para endereços que não existem — era o que
    acontecia com as editorias mesmo antes de as páginas serem traduzidas.

    As editorias casam pela ordem em que aparecem na configuração. As páginas
    casam pela chave do bloco `paginas`. As matérias casam pelo nome do
    arquivo sem a data: 2026-11-09-starship.md em pt e 2026-11-10-starship.md
    em en são a mesma peça nos dois idiomas.
    """
    mapa = {}

    def registrar(chave, curto, url):
        mapa.setdefault(chave, {})[curto] = url

    for idioma in cfg["idiomas"]:
        curto, pref = idioma["curto"], idioma["prefixo"]
        t = cfg[curto]
        registrar("capa", curto, f"{pref}/")
        for chave, apelido in t["paginas"].items():
            registrar(f"pagina:{chave}", curto, f"{pref}/{apelido}/")
        for n, s in enumerate(t["secoes"]):
            registrar(f"secao:{n}", curto, f"{pref}/{s['slug']}/")
        slugs = slugs_do_idioma(cfg, idioma)
        for arquivo in (CONTEUDO / curto / "materias").glob("*.md"):
            registrar(f"materia:{apelido_de(arquivo)}", curto,
                      f"{pref}/{slugs[arquivo.name]}/")

    return mapa


def alternativas_de(mapa, chave, cfg, curto):
    """Os outros idiomas em que esta página existe, e o endereço em cada um.

    Devolve lista vazia quando a peça só existe num idioma — uma matéria sem
    tradução não deve declarar hreflang para uma página que não existe.
    """
    onde = mapa.get(chave, {})
    if curto not in onde:
        return []
    return [dict(i, url=onde[i["curto"]])
            for i in cfg["idiomas"] if i["curto"] in onde]


# ---------------------------------------------------------------- SEO

def jsonld_publicacao(cfg, idioma, t):
    s = cfg["site"]
    return {
        "@context": "https://schema.org",
        "@type": "Organization",
        "name": s["nome"],
        "url": s["url"],
        "logo": f"{s['url']}/estatico/img/boreal-logo.png",
        "description": t["descricao"],
        "foundingDate": str(s["fundado"]),
        "publishingPrinciples": f"{s['url']}{idioma['prefixo']}/{t['paginas']['principios']}/",
        "correctionsPolicy": f"{s['url']}{idioma['prefixo']}/{t['paginas']['correcoes']}/",
        "ethicsPolicy": f"{s['url']}{idioma['prefixo']}/{t['paginas']['principios']}/",
        "parentOrganization": {"@type": "Organization", "name": s["publicacao_de"],
                               "url": s["publicacao_de_url"]},
        "address": {
            "@type": "PostalAddress",
            "addressLocality": s["local"]["cidade"],
            "addressRegion": s["local"]["regiao"],
            "addressCountry": s["local"]["pais"],
        },
        "sameAs": [v for v in s.get("redes", {}).values() if v],
    }


def jsonld_materia(cfg, idioma, pagina):
    s = cfg["site"]
    dados = {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": pagina["titulo"],
        "description": pagina.get("resumo", ""),
        "inLanguage": idioma["codigo"],
        "isAccessibleForFree": True,
        # O nome próprio é o do editor responsável,
        # não o de quem escreveu. Declarar Person como autor seria falso.
        "author": {"@type": "Organization", "name": s["nome"]},
        "editor": {"@type": "Person", "name": pagina.get("autor", "")},
        "genre": pagina.get("natureza", ""),
        "publisher": {
            "@type": "Organization",
            "name": s["nome"],
            "logo": {"@type": "ImageObject",
                     "url": f"{s['url']}/estatico/img/boreal-logo.png"},
        },
        "mainEntityOfPage": f"{s['url']}{pagina['url']}",
        "articleSection": pagina.get("secao", ""),
    }
    if pagina.get("imagem"):
        dados["image"] = [pagina["imagem"]]
    return dados


# ---------------------------------------------------------------- construção

def construir():
    PROG = {}  # dados do "Meu progresso": lista de jogos por idioma
    CAT = {}   # catálogo da Galeria e do Álbum, por idioma
    cfg = carregar_config()
    site = cfg["site"]
    hoje = hoje_na_redacao(cfg)

    env = Environment(loader=FileSystemLoader(str(TEMA)),
                      autoescape=select_autoescape(["html"]),
                      undefined=StrictUndefined)

    if SAIDA.exists():
        shutil.rmtree(SAIDA)
    SAIDA.mkdir(parents=True)

    # A Cloudflare guarda /estatico/ por um ano (ver _headers). Sem mudar o
    # endereço do CSS, quem já visitou continua vendo o visual antigo. O hash
    # do conteúdo vai na URL: mudou o CSS, mudou o endereço, baixa de novo.
    css_v = hashlib.md5(b"".join(
        p.read_bytes() for p in sorted((TEMA / "estatico" / "css").glob("*.css"))
    )).hexdigest()[:8]

    todas_urls = []
    total_materias = 0
    mapa = mapa_de_equivalencias(cfg)

    for idioma in cfg["idiomas"]:
        curto = idioma["curto"]
        pref = idioma["prefixo"]
        t = cfg[curto]
        secoes = t["secoes"]
        pasta = CONTEUDO / curto
        raiz_saida = SAIDA / pref.lstrip("/") if pref else SAIDA

        base = {
            "site": site,
            "css_v": css_v,
            "cfg": cfg,
            "medicao": cfg["medicao"],
            "publicidade": cfg["publicidade"],
            "assinatura": cfg["assinatura"],
            "idioma": idioma,
            "t": t,
            "ui": t["interface"],
            "secoes": secoes,
            "manifesto": t["manifesto"],
            "data_longa": data_longa(hoje, curto),
            "ano": hoje.year,
            "ano_romano": romano(hoje.year),
            "numero_edicao": None,
            "jsonld": json.dumps(jsonld_publicacao(cfg, idioma, t),
                                 ensure_ascii=False, indent=2),
        }

        # ---- matérias
        materias = []
        slugs = slugs_do_idioma(cfg, idioma)
        for arquivo in sorted(pasta.glob("materias/*.md"), reverse=True):
            meta, html = ler_markdown(arquivo)
            d = meta.get("data")
            if isinstance(d, str):
                d = datetime.strptime(d, "%Y-%m-%d").date()
            # O endereço é /ANO/MÊS/DIA/apelido/ — a forma que os jornais usam.
            # A data vem do campo `data`, não do nome do arquivo, para que as
            # duas nunca se desencontrem. A editoria fica fora do endereço de
            # propósito: peça reclassificada não pode quebrar o link.
            apelido = apelido_de(arquivo)
            meta.update({
                "url": f"{pref}/{slugs[arquivo.name]}/",
                "chave": f"materia:{apelido}",
                "ar": (RAIZ / "jogos" / "ar" / f"{apelido}.glb").exists(),
                "secao_slug": slug_da_secao(meta.get("secao", ""), secoes),
                "data_longa": data_longa(d, curto),
                "data_curta": data_curta(d, curto),
                "data_iso": d.isoformat(),
                "leitura": meta.get("leitura", max(1, len(html.split()) // 220)),
                "imagem": meta.get("imagem", ""),
                "imagem_credito": meta.get("imagem_credito", ""),
                "imagem_alt": meta.get("imagem_alt", ""),
                "natureza": meta.get("natureza", ""),
                "fontes": meta.get("fontes") or [],
                "tags": meta.get("tags") or [],
                # O jogo da história: o último link da matéria para uma página de jogo.
                "jogo_url": next(iter(reversed(re.findall(
                    r'href="(/(?:(?:pt|no|es)/)?(?:game|jogo|spill|juego)-[^"/]+/)"', html))), ""),
            })
            materias.append((meta, html))

        total_materias += len(materias)
        numero = len(materias)

        for meta, html in materias:
            ctx = dict(base, pagina=meta, conteudo_html=html,
                       numero_edicao=numero,
                       alternativas=alternativas_de(mapa, meta["chave"],
                                                    cfg, curto),
                       jsonld=json.dumps(jsonld_materia(cfg, idioma, meta),
                                         ensure_ascii=False, indent=2))
            escrever(raiz_saida / (meta["url"][len(pref):] if pref and meta["url"].startswith(pref) else meta["url"]).strip("/") / "index.html",
                     env.get_template("edicao.html").render(**ctx))
            todas_urls.append(meta["url"])
            numero -= 1

        lista = [m for m, _ in materias]

        # Catálogo da Galeria e do Álbum: uma figurinha por história. O
        # número e a raridade saem do apelido, que é o mesmo nos três
        # idiomas — a mesma figurinha tem o mesmo número em qualquer língua.
        nomes_sec = [x["nome"] for x in secoes]
        CAT[curto] = []
        for m_cat in lista:
            ap = m_cat["chave"].split(":", 1)[1]
            img_cat = str(m_cat.get("imagem") or "")
            CAT[curto].append({
                "i": ap, "d": m_cat["data_iso"],
                "t": m_cat.get("titulo", ""), "r": m_cat.get("resumo", ""),
                "s": nomes_sec.index(m_cat["secao"]) if m_cat.get("secao") in nomes_sec else 0,
                "n": m_cat.get("natureza", ""), "m": img_cat,
                "a": m_cat.get("imagem_alt", ""), "u": m_cat["url"],
                "j": m_cat.get("jogo_url", ""),
                "c": m_cat.get("imagem_credito", ""),
            })

        # Vitrine de jogos: toda página com `card:` no cabeçalho vira um cartão.
        # Um jogo novo entra na vitrine só por existir a página dele.
        cards = []
        for arq_pag in sorted(pasta.glob("paginas/*.md")):
            m_pag, corpo_pag = ler_markdown(arq_pag)
            c = m_pag.get("card")
            if c:
                cv = re.search(r'<canvas id="([^"]+)"', corpo_pag)
                if cv:
                    PROG.setdefault(curto, []).append(
                        (c.get("ordem", 99), [cv.group(1), m_pag.get("titulo", ""),
                                              f"{pref}/{arq_pag.stem}/", c.get("cor", "")]))
                desc = re.sub(r"^(Jogo|Game):\s*", "", str(m_pag.get("resumo", "")))
                cards.append(dict(c, url=f"{pref}/{arq_pag.stem}/",
                                  titulo=m_pag.get("titulo", ""),
                                  desc=desc[:1].upper() + desc[1:]))
        cards.sort(key=lambda c: c.get("ordem", 99))
        reinos = []
        for cor in ("mitos", "sagas", "viking", "contos"):
            do_reino = [c for c in cards if c.get("cor") == cor]
            if do_reino:
                reinos.append(dict(cor=cor, nome=do_reino[0]["secao"], n=len(do_reino)))
        # ---- capa
        blocos = []
        for s in secoes:
            do_bloco = [m for m in lista if m.get("secao") == s["nome"]][:POR_BLOCO]
            blocos.append(dict(s, edicoes=do_bloco,
                               total=len([m for m in lista if m.get("secao") == s["nome"]])))

        capa_ctx = dict(base, imgs_reino={c: img_reino(c) for c in ("mitos", "sagas", "viking", "contos")},
                        pagina={"url": f"{pref}/"},
                        numero_edicao=len(lista) if lista else None,
                        manchete=lista[0] if lista else None,
                        laterais=lista[1:4],
                        recentes=lista[1:6],
                        urls_historias=[m["url"] for m in lista],
                        curiosidades=t.get("curiosidades", []),
                        cards=cards, n_jogos=len(cards),
                        alternativas=alternativas_de(mapa, "capa", cfg, curto),
                        blocos=blocos)
        escrever(raiz_saida / "index.html",
                 env.get_template("capa.html").render(**capa_ctx))
        todas_urls.append(f"{pref}/")

        # ---- páginas de editoria (um "reino" por seção)
        cores_reino = ["mitos", "sagas", "viking", "contos"]
        for n, s in enumerate(secoes):
            da_secao = [m for m in lista if m.get("secao") == s["nome"]]
            cor = cores_reino[n % 4]
            reino = dict(
                cor=cor, lema=s.get("lema", ""), intro=s.get("intro", s["descricao"]),
                n_hist=len(da_secao),
                heroi=img_reino(cor),
                jogos=[c for c in cards if c.get("cor") == cor],
                outros=[dict(nome=o["nome"], slug=o["slug"], cor=cores_reino[k % 4],
                             n_hist=len([m for m in lista if m.get("secao") == o["nome"]]))
                        for k, o in enumerate(secoes) if k != n])
            ctx = dict(base, pagina={"url": f"{pref}/{s['slug']}/"},
                       lista={"titulo": s["nome"], "resumo": s["descricao"]},
                       alternativas=alternativas_de(mapa, f"secao:{n}",
                                                    cfg, curto),
                       edicoes=da_secao, reino=reino)
            escrever(raiz_saida / s["slug"] / "index.html",
                     env.get_template("secao.html").render(**ctx))
            todas_urls.append(f"{pref}/{s['slug']}/")

        # ---- arquivo
        arq = t["paginas"]["arquivo"]
        ctx = dict(base, pagina={"url": f"{pref}/{arq}/"},
                   lista={"titulo": base["ui"]["arquivo"], "resumo": t["descricao"]},
                   alternativas=alternativas_de(mapa, "pagina:arquivo",
                                                cfg, curto),
                   edicoes=lista)
        escrever(raiz_saida / arq / "index.html",
                 env.get_template("lista.html").render(**ctx))
        todas_urls.append(f"{pref}/{arq}/")

        # ---- páginas fixas
        # O nome do arquivo é o apelido no endereço. O bloco `paginas` da
        # configuração diz qual apelido corresponde a qual página em cada
        # idioma — é por ele que /privacidade/ e /en/privacy/ se reconhecem
        # como a mesma página.
        chave_da_pagina = {apelido: chave
                           for chave, apelido in t["paginas"].items()}
        materia_do_jogo = {m_["jogo_url"]: m_ for m_, _ in materias if m_.get("jogo_url")}
        for arquivo in sorted(pasta.glob("paginas/*.md")):
            meta, html = ler_markdown(arquivo)
            slug = arquivo.stem
            chave = chave_da_pagina.get(slug)
            if not chave:
                print(f"  aviso   {arquivo.name}: apelido fora do bloco "
                      f"`paginas` de {curto} — sem equivalência entre idiomas")
            meta["url"] = f"{pref}/{slug}/"
            meta.setdefault("olho", "")
            meta.setdefault("atualizado", "")
            modelo = meta.get("template", "pagina") + ".html"
            ctx = dict(base, pagina=meta, conteudo_html=html,
                       materia_do_jogo=(materia_do_jogo.get(meta["url"]) if meta.get("card") else None),
                       cards=cards, reinos=reinos,
                       n_historias=len(materias), n_reinos=len(secoes),
                       alternativas=alternativas_de(
                           mapa, f"pagina:{chave}", cfg, curto) if chave else [])
            escrever(raiz_saida / slug / "index.html",
                     env.get_template(modelo).render(**ctx))
            if not meta.get("noindex"):
                todas_urls.append(meta["url"])
            if meta.get("template") == "novidades" and meta.get("itens"):
                gerar_feed_novidades(site, t, idioma, meta, raiz_saida / slug)

        gerar_rss(site, t, idioma, lista, raiz_saida)

    # ---- estáticos e arquivos de raiz
    shutil.copytree(TEMA / "estatico", SAIDA / "estatico")
    # Miniaturas (640×360) para os cartões da vitrine de jogos: a capa grande
    # de cada história pesa cerca de 100 KB, e a vitrine mostra dezenas.
    try:
        from PIL import Image
        mini = SAIDA / "estatico" / "img" / "materias" / "mini"
        mini.mkdir(parents=True, exist_ok=True)
        for origem_img in (TEMA / "estatico" / "img" / "materias").glob("*.webp"):
            im = Image.open(origem_img).convert("RGB").resize((640, 360), Image.LANCZOS)
            im.save(mini / origem_img.name, "WEBP", quality=72, method=6)
    except ImportError:
        pass  # sem Pillow a vitrine usa as imagens grandes (onerror no cartão)
    # Os jogos ficam em /g/. Fora de /estatico/ de propósito: o /estatico/ é
    # guardado por um ano, e um jogo corrigido precisa chegar ao leitor.
    if (RAIZ / "jogos").exists():
        shutil.copytree(RAIZ / "jogos", SAIDA / "g")
        dados = {l: [x[1] for x in sorted(v, key=lambda x: x[0])] for l, v in PROG.items()}
        (SAIDA / "g" / "progresso-dados.js").write_text(
            "window.BT_JOGOS=" + json.dumps(dados, ensure_ascii=False, separators=(",", ":")) + ";",
            encoding="utf-8")
    gerar_chat_indice(cfg, CAT)
    gerar_catalogo(cfg, CAT)
    if (RAIZ / "admin").exists():
        shutil.copytree(RAIZ / "admin", SAIDA / "admin")

    for extra in ("_headers", "_redirects", "sw.js"):
        if (RAIZ / extra).exists():
            shutil.copy(RAIZ / extra, SAIDA / extra)

    if cfg["publicidade"]["adsense"]:
        pub = cfg["publicidade"]["adsense"].replace("ca-", "")
        escrever(SAIDA / "ads.txt",
                 f"google.com, {pub}, DIRECT, f08c47fec0942fa0\n")

    gerar_404(cfg)
    gerar_sitemap(cfg, todas_urls, mapa)
    escrever(SAIDA / "robots.txt",
             f"User-agent: *\nAllow: /\nDisallow: /admin/\n"
             f"Sitemap: {site['url']}/sitemap.xml\n")
    gerar_llms(cfg)

    print(f"✓ Site gerado em {SAIDA}")
    print(f"  {total_materias} matéria(s) · {len(todas_urls)} URLs · "
          f"{len(cfg['idiomas'])} idiomas")


def gerar_chat_indice(cfg, CAT):
    """Escreve /g/chat-<idioma>.json: título, resumo e endereço de cada história e
    página do site. O servidor do chat (servidor/chat.php) lê este arquivo."""
    (SAIDA / "g").mkdir(parents=True, exist_ok=True)
    for idioma in cfg["idiomas"]:
        curto, pref = idioma["curto"], idioma["prefixo"]
        itens = []
        for c in CAT.get(curto, []):
            itens.append({"t": c["t"], "r": str(c["r"])[:260], "u": c["u"], "k": "h"})
        for arq in sorted((CONTEUDO / curto / "paginas").glob("*.md")):
            if arq.stem.startswith(("jogo-", "game-", "spill-", "juego-")):
                continue
            meta, html = ler_markdown(arq)
            texto = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", html)).strip()
            itens.append({"t": str(meta.get("titulo", arq.stem)), "r": str(meta.get("resumo", ""))[:260],
                          "x": texto[:500], "u": f"{pref}/{arq.stem}/", "k": "p"})
        (SAIDA / "g" / f"chat-{curto}.json").write_text(
            json.dumps(itens, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


def gerar_catalogo(cfg, CAT):
    """Escreve /g/catalogo-<idioma>.js para a Galeria e o Álbum.

    A ordem das figurinhas segue a data de publicação no idioma principal
    (desempate pelo apelido); os outros idiomas herdam o número. A raridade
    é fixa, calculada do apelido: a mesma história é sempre da mesma
    raridade, em qualquer aparelho e em qualquer idioma.
    """
    if not CAT:
        return
    pasta = SAIDA / "g"
    pasta.mkdir(parents=True, exist_ok=True)
    # A numeração das figurinhas nasceu da ordem em português: continua assim,
    # mesmo com o inglês como idioma principal do site.
    principal = "pt" if "pt" in CAT else cfg["idiomas"][0]["curto"]
    base = sorted(CAT.get(principal, []), key=lambda x: (x["d"], x["i"]))
    ordem = {x["i"]: n for n, x in enumerate(base, 1)}
    extras = sorted({x["i"] for v in CAT.values() for x in v} - set(ordem))
    for ap in extras:
        ordem[ap] = len(ordem) + 1

    def raridade(ap):
        h = int(hashlib.md5(ap.encode("utf-8")).hexdigest()[:8], 16) % 100
        return 0 if h < 60 else 1 if h < 85 else 2 if h < 96 else 3

    api = str((cfg.get("album") or {}).get("api", "") or "")
    for curto, itens in CAT.items():
        comum = max({x["c"] for x in itens}, key=lambda c: sum(1 for x in itens if x["c"] == c)) if itens else ""
        saida = []
        for x in sorted(itens, key=lambda x: ordem[x["i"]]):
            e = {"i": x["i"], "n": ordem[x["i"]], "q": raridade(x["i"]), "t": x["t"],
                 "r": x["r"], "s": x["s"], "k": x["n"], "m": x["m"], "a": x["a"], "u": x["u"]}
            if x.get("j"):
                e["j"] = x["j"]
            if x["c"] != comum:
                e["c"] = x["c"]
            # Figurinha em 3D/realidade aumentada: só quando o arquivo existe.
            if (RAIZ / "jogos" / "ar" / f"{x['i']}.glb").exists():
                e["ar"] = 1
            saida.append(e)
        # Fundo de cada reino: a imagem do reino, se existir; senão a capa da
        # história mais recente daquela editoria.
        fundos = []
        for n_sec, cor in enumerate(("mitos", "sagas", "viking", "contos")):
            f = img_reino(cor)
            if not f:
                f = next((x["m"] for x in reversed(saida) if x["s"] == n_sec and x["m"]), "")
            fundos.append(f)
        dados = {"total": len(ordem), "cred": comum, "api": api, "fundos": fundos, "itens": saida}
        (pasta / f"catalogo-{curto}.js").write_text(
            "window.BT_CAT=" + json.dumps(dados, ensure_ascii=False, separators=(",", ":")) + ";",
            encoding="utf-8")


def gerar_404(cfg):
    """Página 404 elegante e trilíngue (modelo em temas/boreal/404-modelo.html).
    A Cloudflare Pages serve o 404.html da raiz com status 404, o que faz o
    Google esquecer endereços que não existem mais."""
    nome = cfg["site"]["nome"]
    modelo = (RAIZ / "temas" / "boreal" / "404-modelo.html").read_text(encoding="utf-8")
    ativos = {i["curto"] for i in cfg["idiomas"]}
    for lang in ("es",):
        if lang not in ativos:  # idioma pronto mas ainda fora do site: sem link para ele
            modelo = re.sub(r'<a [^>]*data-l="%s"[^>]*>.*?</a>' % lang, "", modelo)
            modelo = re.sub(r'<span data-l="%s">.*?</span>' % lang, "", modelo)
    escrever(SAIDA / "404.html", modelo.replace("@@NOME@@", nome))


def gerar_rss(site, t, idioma, materias, raiz_saida):
    itens = []
    for m in materias[:30]:
        itens.append(f"""    <item>
      <title>{m['titulo']}</title>
      <link>{site['url']}{m['url']}</link>
      <guid>{site['url']}{m['url']}</guid>
      <description>{m.get('resumo','')}</description>
    </item>""")
    xml = f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
  <title>{site['nome']}</title>
  <link>{site['url']}{idioma['prefixo']}/</link>
  <description>{t['descricao']}</description>
  <language>{idioma['codigo']}</language>
{chr(10).join(itens)}
</channel></rss>"""
    escrever(raiz_saida / "rss.xml", xml)


def gerar_feed_novidades(site, t, idioma, meta, pasta):
    """Feed RSS da página Novidades (itens vêm do cabeçalho do arquivo)."""
    from xml.sax.saxutils import escape
    itens = []
    for it in meta["itens"][:30]:
        url = f"{site['url']}{meta['url']}#{it['id']}"
        dt = date.fromisoformat(str(it["iso"]))
        pub = dt.strftime("%a, %d %b %Y 12:00:00 +0000")
        itens.append(f"""    <item>
      <title>{escape(str(it['titulo']))}</title>
      <link>{url}</link>
      <guid>{url}</guid>
      <pubDate>{pub}</pubDate>
      <description>{escape(str(it['texto']))}</description>
    </item>""")
    xml = f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
  <title>{escape(str(meta['titulo']))} — {escape(site['nome'])}</title>
  <link>{site['url']}{meta['url']}</link>
  <description>{escape(str(meta.get('resumo', '')))}</description>
  <language>{idioma['codigo']}</language>
{chr(10).join(itens)}
</channel></rss>"""
    escrever(pasta / "feed.xml", xml)


def gerar_sitemap(cfg, urls, mapa):
    site = cfg["site"]
    ns = ('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
          'xmlns:xhtml="http://www.w3.org/1999/xhtml"')

    # Do endereço de volta à peça que ele representa, para saber qual é o
    # equivalente no outro idioma. Trocar o prefixo /en na string não serve:
    # /economia/ não vira /en/economia/, vira /en/economy/.
    chave_do_url = {u: c for c, porIdioma in mapa.items()
                    for u in porIdioma.values()}
    principal = next(i["curto"] for i in cfg["idiomas"] if i.get("principal"))

    linhas, vistos = [], set()
    for u in urls:
        if u in vistos:
            continue
        vistos.add(u)
        onde = mapa.get(chave_do_url.get(u, ""), {})
        alt = []
        if len(onde) > 1:
            for i in cfg["idiomas"]:
                if i["curto"] in onde:
                    alt.append(
                        f'    <xhtml:link rel="alternate" '
                        f'hreflang="{i["codigo"]}" '
                        f'href="{site["url"]}{onde[i["curto"]]}"/>')
            xdef = "en" if "en" in onde else principal
            if xdef in onde:
                alt.append(f'    <xhtml:link rel="alternate" '
                           f'hreflang="x-default" '
                           f'href="{site["url"]}{onde[xdef]}"/>')
        corpo = f"  <url>\n    <loc>{site['url']}{u}</loc>\n"
        if alt:
            corpo += "\n".join(alt) + "\n"
        linhas.append(corpo + "  </url>")
    escrever(SAIDA / "sitemap.xml",
             f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset {ns}>\n'
             + "\n".join(linhas) + "\n</urlset>\n")


def gerar_llms(cfg):
    s, t = cfg["site"], cfg["pt"]
    texto = f"""# {s['nome']}

> {t['descricao']}

Site de responsabilidade de {s['editora']}, org.nr {s['organizacao_nr']}.
Editor responsável: {s['editor']}. Sede: {s['local']['cidade']}, Noruega.
Temas: {s['cobertura']}.

Desenvolvido por {s['publicacao_de']} ({s['publicacao_de_url']}), post@borealsagaplay.com.

## Como trabalhamos
O editor responsável responde pela publicação. Cada texto declara a sua natureza: história
documentada, saga ou fonte medieval, mito ou lenda, ou conto original.
Mito e lenda nunca são apresentados como fato.

## Seções
{chr(10).join(f"- {x['nome']}: {' '.join(x['descricao'].split())}" for x in t['secoes'])}

## Uso do conteúdo
Citação de trechos curtos é permitida com atribuição a "{s['nome']}" e link
para a página original. Reprodução integral não é autorizada.

## Páginas
- {s['url']}/{t['paginas']['sobre']}/
- {s['url']}/{t['paginas']['principios']}/
- {s['url']}/{t['paginas']['quem_somos']}/
"""
    escrever(SAIDA / "llms.txt", texto)


# ---------------------------------------------------------------- copidesque

def corpo_sem_cabecalho(texto: str) -> str:
    """O texto sem o front matter. As aspas do YAML não são citação."""
    if texto.startswith("---"):
        return texto.split("---", 2)[2]
    return texto


def checar() -> int:
    cfg = carregar_config()
    validas = {}
    naturezas = {}
    for i in cfg["idiomas"]:
        c = i["curto"]
        validas[c] = {s["nome"] for s in cfg[c]["secoes"]}
        naturezas[c] = {n["nome"]: n.get("fonte_obrigatoria", True)
                        for n in cfg[c]["naturezas"]}

    erros, avisos = [], []
    for pasta in sorted(CONTEUDO.glob("*/materias")):
        idioma = pasta.parent.name
        for arquivo in sorted(pasta.glob("*.md")):
            meta, html = ler_markdown(arquivo)
            nome = f"{idioma}/{arquivo.name}"
            texto = arquivo.read_text(encoding="utf-8")
            corpo = corpo_sem_cabecalho(texto)

            for campo in CAMPOS_OBRIGATORIOS:
                if not meta.get(campo):
                    erros.append(f"{nome}: falta o campo obrigatório '{campo}'")

            if meta.get("secao") and meta["secao"] not in validas.get(idioma, set()):
                erros.append(f"{nome}: seção '{meta['secao']}' não existe")

            natureza = meta.get("natureza")
            if natureza:
                if natureza not in naturezas.get(idioma, {}):
                    erros.append(f"{nome}: natureza '{natureza}' não existe "
                                 f"({' | '.join(naturezas.get(idioma, {}))})")
                elif naturezas[idioma][natureza] and not meta.get("fontes"):
                    erros.append(f"{nome}: natureza '{natureza}' exige o campo 'fontes'")

            autor = str(meta.get("autor", "")).strip().lower()
            if autor in ("redação", "redacao", "equipe", "newsroom", "staff"):
                erros.append(f"{nome}: o campo autor leva o nome próprio do editor responsável")

            if meta.get("imagem"):
                if not meta.get("imagem_credito"):
                    erros.append(f"{nome}: imagem sem 'imagem_credito'")
                if not meta.get("imagem_alt"):
                    erros.append(f"{nome}: imagem sem 'imagem_alt' (texto alternativo)")
                arq_img = RAIZ / str(meta["imagem"]).lstrip("/").replace("estatico/", "temas/boreal/estatico/", 1)
                if not arq_img.exists():
                    erros.append(f"{nome}: a imagem {meta['imagem']} não existe — "
                                 f"rode 'python3 publicar.py imagem-lote ~/Downloads/<pasta>'")

            # regra editorial: o nome da enciclopédia só aparece na lista de fontes
            for campo in ("titulo", "resumo", "imagem_alt", "imagem_credito", "tags"):
                if re.search(r"wikip", str(meta.get(campo, "")), re.IGNORECASE):
                    erros.append(f"{nome}: a palavra Wikipédia não pode aparecer em '{campo}' (só na lista de fontes)")
            if re.search(r"wikip", corpo, re.IGNORECASE):
                erros.append(f"{nome}: a palavra Wikipédia não pode aparecer no texto (só na lista de fontes) — "
                             f"use 'a fonte consultada'")

            palavras = len(corpo.split())
            minimo = 350 if idioma == "no" else PALAVRAS_MIN  # norueguês é mais compacto
            if palavras < minimo or palavras > PALAVRAS_MAX:
                avisos.append(f"{nome}: {palavras} palavras (faixa de {minimo} a {PALAVRAS_MAX})")

            for palavra in PROIBIDAS:
                if re.search(rf"\b{re.escape(palavra)}", corpo, re.IGNORECASE):
                    avisos.append(f"{nome}: superlativo de catálogo — '{palavra}'")

            for aspas in re.findall(r"[“\"]([^”\"]{2,})[”\"]", corpo):
                if len(aspas.split()) > 40:
                    avisos.append(f"{nome}: citação de {len(aspas.split())} palavras — parafraseie")

    # páginas (incluindo as dos jogos) e scripts dos jogos: mesma regra
    for arq_pag in sorted(CONTEUDO.glob("*/paginas/*.md")):
        if re.search(r"wikip", arq_pag.read_text(encoding="utf-8"), re.IGNORECASE):
            erros.append(f"{arq_pag.parent.parent.name}/{arq_pag.name}: a palavra Wikipédia não pode aparecer na página")
    for arq_js in sorted((RAIZ / "jogos").glob("*.js")):
        if re.search(r"wikip", arq_js.read_text(encoding="utf-8"), re.IGNORECASE):
            erros.append(f"jogos/{arq_js.name}: a palavra Wikipédia não pode aparecer no jogo")

    if not cfg["medicao"]["verificacao_google"]:
        avisos.append("boreal.yaml: Search Console ainda não verificado")
    if not cfg["assinatura"].get("endpoint"):
        avisos.append("boreal.yaml: endereço do formulário de assinatura (assinatura.endpoint) não preenchido")

    for a in avisos:
        print(f"  aviso   {a}")
    for e in erros:
        print(f"  ERRO    {e}")
    if not erros and not avisos:
        print("✓ Nada a apontar.")
    elif not erros:
        print(f"✓ Sem erros. {len(avisos)} aviso(s) para a edição decidir.")
    else:
        print(f"✗ {len(erros)} erro(s). Publicação bloqueada até a correção.")
    return 1 if erros else 0


# ---------------------------------------------------------------- nova matéria

MODELO = """---
titulo: ""
resumo: ""
secao: "{secao}"
natureza: "{natureza}"
autor: "{autor}"
data: {data}
imagem: ""
imagem_credito: ""
imagem_alt: ""
fontes: []
tags: []
---

"""


# ---------------------------------------------------------------- imagem

# A imagem da matéria tem uma forma só: 1200×675, WebP, abaixo de 100 KB.
# Uma medida fixa evita que a capa fique irregular e que o repositório engorde.
# O Git guarda toda versão para sempre, então a foto entra já no tamanho final.
IMG_LARGURA = 1200
IMG_ALTURA = 675
IMG_PESO_ALVO = 100 * 1024
def img_reino(cor):
    """Imagem do reino: aceita reino-<cor>.webp ou reino-<cor>s.webp (plural)."""
    for nome in (f"reino-{cor}.webp", f"reino-{cor}s.webp"):
        if (RAIZ / "temas/boreal/estatico/img/materias" / nome).exists():
            return f"/estatico/img/materias/{nome}"
    return ""


IMG_DESTINO = TEMA / "estatico" / "img" / "materias"


def preparar_imagem():
    try:
        from PIL import Image
    except ImportError:
        print("✗ Falta a biblioteca Pillow. Instale com:")
        print("    pip install pillow")
        return 1

    if len(sys.argv) < 4:
        print("Uso: python3 publicar.py imagem <arquivo> <apelido>")
        print("Ex.: python3 publicar.py imagem ~/Downloads/polotno.jpeg starship-florida")
        return 1
    return _converter(Path(sys.argv[2]).expanduser(), sys.argv[3])


def imagem_lote():
    """Converte todas as imagens de uma pasta; o nome do arquivo é o apelido."""
    if len(sys.argv) < 3:
        print("Uso: python3 publicar.py imagem-lote <pasta>")
        print("Cada arquivo deve se chamar <apelido>.jpeg (ou .jpg/.png).")
        return 1
    pasta = Path(sys.argv[2]).expanduser()
    if not pasta.is_dir():
        print(f"✗ Não encontrei a pasta: {pasta}")
        return 1
    arquivos = sorted(p for p in pasta.iterdir()
                      if p.suffix.lower() in (".jpg", ".jpeg", ".png"))
    if not arquivos:
        print(f"✗ Nenhuma imagem em {pasta}")
        return 1
    falhas = 0
    for arq in arquivos:
        print(f"→ {arq.name}")
        nome = arq.stem
        while Path(nome).suffix.lower() in (".jpg", ".jpeg", ".png"):
            nome = Path(nome).stem  # o Mac às vezes salva "x.jpeg.jpeg"
        falhas += 1 if _converter(arq, nome) else 0
    print()
    print(f"{len(arquivos) - falhas} convertida(s), {falhas} com problema.")
    return 1 if falhas else 0


def _converter(origem, apelido_bruto):
    from PIL import Image
    if not origem.exists():
        print(f"✗ Não encontrei: {origem}")
        return 1

    apelido = re.sub(r"[^a-z0-9]+", "-", apelido_bruto.lower()).strip("-")
    if not apelido:
        print("✗ Apelido inválido.")
        return 1

    im = Image.open(origem).convert("RGB")
    entrada = origem.stat().st_size

    # Recorta pelo centro até 16:9 antes de redimensionar, para não deformar
    # uma foto que venha em outra proporção.
    alvo = IMG_LARGURA / IMG_ALTURA
    l, a = im.size
    if abs(l / a - alvo) > 0.01:
        if l / a > alvo:
            nova_l = round(a * alvo)
            margem = (l - nova_l) // 2
            im = im.crop((margem, 0, margem + nova_l, a))
        else:
            nova_a = round(l / alvo)
            margem = (a - nova_a) // 2
            im = im.crop((0, margem, l, margem + nova_a))
    im = im.resize((IMG_LARGURA, IMG_ALTURA), Image.LANCZOS)

    IMG_DESTINO.mkdir(parents=True, exist_ok=True)
    destino = IMG_DESTINO / f"{apelido}.webp"
    if destino.exists():
        print(f"✗ Já existe: {destino}")
        print("  Trocar uma foto não libera o espaço da anterior no Git. "
              "Use outro apelido.")
        return 1

    # Procura a maior qualidade que ainda cabe no alvo de peso. O piso de 60
    # existe para não degradar a foto além do aceitável só para bater a meta.
    melhor = None
    for q in range(90, 55, -5):
        im.save(destino, "WEBP", quality=q, method=6)
        melhor = q
        if destino.stat().st_size <= IMG_PESO_ALVO:
            break

    saida = destino.stat().st_size
    print(f"✓ {destino}")
    print(f"  {IMG_LARGURA}×{IMG_ALTURA} · qualidade {melhor} · "
          f"{entrada/1024:.0f} KB → {saida/1024:.0f} KB")
    print()
    print("No front matter da matéria:")
    print(f'  imagem: "/estatico/img/materias/{apelido}.webp"')
    return 0


def nova_materia():
    cfg = carregar_config()
    hoje = hoje_na_redacao(cfg)
    lang = input("Idioma [pt/en/no]: ").strip() or "pt"
    nomes = [s["nome"] for s in cfg[lang]["secoes"]]
    secao = input(f"Seção [{'/'.join(nomes)}]: ").strip() or nomes[0]
    nats = [n["nome"] for n in cfg[lang]["naturezas"]]
    natureza = input(f"Natureza [{' / '.join(nats)}]: ").strip() or nats[0]
    apelido = input("Apelido do arquivo: ").strip() or "sem-titulo"
    destino = CONTEUDO / lang / "materias" / f"{hoje.isoformat()}-{apelido}.md"
    if destino.exists():
        print(f"✗ {destino} já existe.")
        return
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_text(MODELO.format(secao=secao, natureza=natureza, autor=cfg["site"]["editor"],
                                     data=hoje.isoformat()), encoding="utf-8")
    print(f"✓ Criado: {destino}")


def servir():
    import http.server
    import socketserver
    os.chdir(SAIDA)
    with socketserver.TCPServer(("", 8000), http.server.SimpleHTTPRequestHandler) as s:
        print("Boreal Saga Play em http://localhost:8000 — Ctrl+C encerra.")
        s.serve_forever()


if __name__ == "__main__":
    comando = sys.argv[1] if len(sys.argv) > 1 else "construir"
    if comando == "construir":
        construir()
    elif comando == "checar":
        sys.exit(checar())
    elif comando == "nova":
        nova_materia()
    elif comando == "imagem":
        sys.exit(preparar_imagem())
    elif comando == "imagem-lote":
        sys.exit(imagem_lote())
    elif comando == "servir":
        servir()
    else:
        print(__doc__)
