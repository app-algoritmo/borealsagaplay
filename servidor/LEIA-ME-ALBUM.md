# Conta opcional do Álbum de Figurinhas

O Álbum funciona sem conta: o progresso fica no navegador de cada aparelho. A conta é opcional e serve para levar o álbum a outros aparelhos. Enquanto o bloco `album:` não existir no `boreal.yaml`, o site não mostra nada disso.

## Para ligar

1. No phpMyAdmin do Domeneshop, rode o conteúdo de `banco-album.sql` (cria 3 tabelas novas; não mexe em `boreal_assinantes`).
2. Envie `album.php` e o `comum.php` atualizado para a mesma pasta dos outros PHP.
3. No `config.php`, acrescente (opcional, só se a página do álbum mudar de endereço):
   `'album_paginas' => ['pt' => '/pt/album/', 'en' => '/album/', 'no' => '/no/album/'],`
4. No `boreal.yaml`, acrescente no fim do arquivo:

```yaml
album:
  api: "https://api.dsnorge.com/boreal"
```

5. Rode `publicar.py construir` e publique.

## O que é guardado

E-mail, idioma, versão do consentimento, progresso do álbum (lista de figurinhas, jogos vencidos, pacotes e brasas) e códigos de acesso em forma de hash (SHA-256). O link do e-mail vale 15 minutos e funciona uma vez; a sessão dura 60 dias. A pessoa pode sair e apagar conta e dados pelo próprio Álbum.

## Antes de ligar: página de privacidade

A página de privacidade ainda não descreve esta conta. Ela precisa de um parágrafo (controlador, e-mail e progresso guardados, finalidade de sincronizar, base legal = consentimento, prazo = até a pessoa apagar, direito de apagar pelo Álbum). Quem decide o texto é o editor responsável.

## Trocas entre jogadores (etapa 2)

1. No phpMyAdmin, rode `banco-trocas.sql` (2 tabelas novas: `boreal_album_apelidos` e `boreal_album_ofertas`).
2. Envie `album.php` e o novo `trocas.php` para a mesma pasta (o `comum.php` e o `config.php` não mudam).
3. Só depois publique o site (o `album.js` novo exige o servidor novo).

O servidor descobre a raridade de cada figurinha lendo o catálogo público do próprio site (`/g/catalogo-pt.js`) e guarda uma cópia por 6 horas, então não precisa de nada novo a cada lote. Opcional no `config.php`: `troca_min_dias` (padrão 3), `troca_min_figs` (padrão 30), `troca_max_abertas` (padrão 5), `troca_max_dia` (padrão 10), `catalogo_url`, `catalogo_cache`.

Regras no servidor: figurinhas oferecidas ficam em custódia (saem do monte de repetidas até alguém aceitar ou a oferta ser cancelada); a troca é atômica; uma lendária por semana por pessoa; só mensagens prontas; apelido escolhido de listas.
