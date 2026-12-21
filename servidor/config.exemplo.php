<?php
// Copie este arquivo para config.php e preencha. NUNCA suba config.php para o Git.
return [
  // Banco criado no painel do Domeneshop para o Boreal Saga Play
  'db_host' => 'NOME_DO_BANCO.mysql.domeneshop.no',
  'db_nome' => 'NOME_DO_BANCO',
  'db_user' => 'USUARIO',
  'db_senha' => 'SENHA',

  // Remetente. Use um endereço de um domínio que o Domeneshop envia (veja LEIA-ME.md)
  'de_email' => 'post@borealsagaplay.com',
  'de_nome' => 'Boreal Saga Play',
  'responder_para' => 'post@borealsagaplay.com',

  // Onde este script está publicado (sem barra no fim) e onde fica o site
  'base_url' => 'https://api.dsnorge.com/boreal',
  'site' => 'https://borealsagaplay.com',
  'paginas' => ['pt' => '/pt/newsletter/', 'en' => '/newsletter/', 'no' => '/no/nyhetsbrev/', 'es' => '/es/boletin/'],

  // Página do álbum em cada idioma (para o link do e-mail)
  'album_paginas' => ['pt' => '/pt/album/', 'en' => '/album/', 'no' => '/no/album/', 'es' => '/es/album/'],

  // Quem pode chamar o formulário
  'origens' => ['https://borealsagaplay.com', 'https://www.borealsagaplay.com'],

  // Versão do texto de consentimento mostrado no site (mude quando o texto mudar)
  'consentimento_versao' => '2026-11-13',

  // Máximo de inscrições novas aceitas a cada 10 minutos (freio contra abuso)
  'limite_10min' => 60,

  // Senha para rodar enviar.php pelo terminal (Unix shell). Troque por algo longo.
  'segredo' => 'TROQUE-ISTO',

  // Ratatoskr (chat do site). Cole aqui a chave da API; nunca a envie ao GitHub nem ao chat.
  'chat_chave' => '',
  'chat_modelo' => 'claude-haiku-5-5',
  'chat_limite_dia' => 10,            // perguntas por dia por visitante
  'chat_limite_membro_dia' => 100,    // perguntas por dia por membro do Clube
  'chat_limite_global_dia' => 300,    // teto do dia, somando todos

  // Planos para instituições (Stripe): um id de preço por plano e por moeda. Só os IDs, nunca chaves.
  // Moeda: nok (Noruega), eur (Europa), usd (resto do mundo), brl (Brasil). Se só houver 'nok', todos pagam em NOK.
  'stripe_preco_inst' => [
    'prof'    => ['nok' => '', 'eur' => '', 'usd' => '', 'brl' => ''],
    'escola'  => ['nok' => '', 'eur' => '', 'usd' => '', 'brl' => ''],
    'centro'  => ['nok' => '', 'eur' => '', 'usd' => '', 'brl' => ''],
    'destino' => ['nok' => '', 'eur' => '', 'usd' => '', 'brl' => ''],
  ],
  'inst_teste_dias' => 30,
];
