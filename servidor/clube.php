<?php
// Clube Boreal (assinatura paga). Chamado por album.php (ações clube_*) e por clube-webhook.php.
// O servidor é a fonte da verdade: quem é membro é decidido só pelo aviso assinado do Stripe.
if (!defined('BT')) { http_response_code(404); exit; }

function c_conf($k, $padrao = null) { $c = cfg(); return $c[$k] ?? $padrao; }

/* Chamada à API do Stripe (sem biblioteca). $params no formato de formulário do Stripe. */
function c_stripe($metodo, $caminho, $params = []) {
  $chave = c_conf('stripe_chave', '');
  if ($chave === '') throw new RuntimeException('stripe_chave ausente');
  $url = rtrim(c_conf('stripe_base', 'https://api.stripe.com'), '/') . $caminho;
  $corpo = http_build_query($params, '', '&', PHP_QUERY_RFC3986);
  if ($metodo === 'GET' && $corpo !== '') { $url .= '?' . $corpo; $corpo = ''; }
  $h = curl_init($url);
  curl_setopt_array($h, [
    CURLOPT_CUSTOMREQUEST => $metodo, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 20,
    CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $chave, 'Content-Type: application/x-www-form-urlencoded'],
  ]);
  if ($metodo === 'POST') curl_setopt($h, CURLOPT_POSTFIELDS, $corpo);
  $r = curl_exec($h); $cod = curl_getinfo($h, CURLINFO_HTTP_CODE); $err = curl_error($h); curl_close($h);
  if ($r === false) throw new RuntimeException("stripe rede: $err");
  $j = json_decode($r, true);
  if ($cod >= 400 || !is_array($j)) throw new RuntimeException("stripe $cod: " . substr($r, 0, 300));
  return $j;
}

function c_ativo($status) { return in_array($status, ['trialing', 'active', 'past_due'], true); }

function c_linha($db, $cid) {
  $st = $db->prepare('SELECT * FROM boreal_clube WHERE conta_id=?'); $st->execute([$cid]);
  return $st->fetch() ?: null;
}

function c_estado($db, $cid) {
  $r = c_linha($db, $cid);
  if (!$r) return ['ok' => true, 'membro' => false, 'status' => null];
  return [
    'ok' => true, 'membro' => c_ativo($r['status']), 'status' => $r['status'], 'plano' => $r['plano'],
    'teste_ate' => $r['teste_ate'], 'ate' => $r['periodo_ate'], 'cancela' => (int)$r['cancela_no_fim'] === 1,
  ];
}

/* Grava (ou atualiza) a assinatura de uma conta. $s é o objeto "subscription" do Stripe. */
function c_gravar($db, $cid, $s, $indicado = null) {
  $precoId = $s['items']['data'][0]['price']['id'] ?? '';
  $plano = ($precoId !== '' && $precoId === c_conf('stripe_preco_anual')) ? 'anual' : (($precoId !== '' && $precoId === c_conf('stripe_preco_mensal')) ? 'mensal' : null);
  $fim = $s['current_period_end'] ?? ($s['items']['data'][0]['current_period_end'] ?? null);
  $fmt = function ($t) { return $t ? gmdate('Y-m-d H:i:s', (int)$t) : null; };
  $cliente = is_array($s['customer'] ?? null) ? ($s['customer']['id'] ?? '') : (string)($s['customer'] ?? '');
  $dados = [$cliente, (string)($s['id'] ?? ''), (string)($s['status'] ?? ''), $plano, $fmt($s['trial_end'] ?? null), $fmt($fim), !empty($s['cancel_at_period_end']) ? 1 : 0, agora()];
  $atual = c_linha($db, $cid);
  if ($atual) {
    // um aviso antigo de OUTRA assinatura não pode sobrescrever a atual
    if ($atual['stripe_assinatura'] && $s['id'] !== $atual['stripe_assinatura'] && c_ativo($atual['status']) && !c_ativo((string)$s['status'])) return;
    $db->prepare('UPDATE boreal_clube SET stripe_cliente=?, stripe_assinatura=?, status=?, plano=?, teste_ate=?, periodo_ate=?, cancela_no_fim=?, atualizado_em=? WHERE conta_id=?')
       ->execute(array_merge($dados, [$cid]));
  } else {
    $db->prepare('INSERT INTO boreal_clube (conta_id, stripe_cliente, stripe_assinatura, status, plano, teste_ate, periodo_ate, cancela_no_fim, atualizado_em, criado_em, indicado_por) VALUES (?,?,?,?,?,?,?,?,?,?,?)')
       ->execute(array_merge([$cid], $dados, [agora(), $indicado]));
  }
}

function c_pagina($idioma) {
  $p = c_conf('clube_paginas', ['pt' => '/pt/clube/', 'en' => '/club/', 'no' => '/no/klubb/', 'es' => '/es/club/']);
  return cfg()['site'] . ($p[$idioma] ?? $p['pt']);
}

function c_idioma_stripe($i) { return ['pt' => 'pt', 'en' => 'en', 'no' => 'nb', 'es' => 'es'][$i] ?? 'en'; }

/* Ações vindas do site, com a sessão do Álbum já validada ($cid). */
function clube_tratar($acao, $db, $cid) {
  $c = cfg();
  if ($acao === 'clube_estado') json(c_estado($db, $cid));

  if ($acao === 'clube_checkout') {
    $plano = $_POST['plano'] ?? '';
    $preco = $plano === 'anual' ? c_conf('stripe_preco_anual') : ($plano === 'mensal' ? c_conf('stripe_preco_mensal') : null);
    if (!$preco) json(['ok' => false, 'erro' => 'plano'], 400);
    $idioma = limpar_idioma($_POST['idioma'] ?? 'pt');
    $conv = c_conf('clube_convites', []);
    if ($conv) { // teste fechado: só entra quem tem um código de convite
      $cod = strtolower(trim((string)($_POST['convite'] ?? '')));
      $ok = false; foreach ($conv as $x) if ($cod !== '' && hash_equals(strtolower($x), $cod)) $ok = true;
      if (!$ok) json(['ok' => false, 'erro' => 'convite'], 403);
    }
    $atual = c_linha($db, $cid);
    if ($atual && c_ativo($atual['status'])) json(['ok' => false, 'erro' => 'ja_membro'], 409);
    $conta = $db->prepare('SELECT email FROM boreal_album_contas WHERE id=?'); $conta->execute([$cid]);
    $email = $conta->fetchColumn();
    $base = c_pagina($idioma);
    $ref = preg_replace('/[^A-Za-z0-9_\-]/', '', (string)($_POST['ref'] ?? ''));
    $p = [
      'mode' => 'subscription',
      'line_items' => [['price' => $preco, 'quantity' => 1]],
      'payment_method_types' => ['card'],
      'client_reference_id' => (string)$cid,
      'metadata' => ['conta_id' => (string)$cid] + ($ref !== '' ? ['ref' => substr($ref, 0, 40)] : []),
      'subscription_data' => ['metadata' => ['conta_id' => (string)$cid]],
      'success_url' => $base . '?clube=ok',
      'cancel_url' => $base . '?clube=cancelado',
      'locale' => c_idioma_stripe($idioma),
    ];
    $dias = (int)c_conf('clube_teste_dias', 7);
    if ($dias > 0 && !($atual && $atual['stripe_assinatura'])) $p['subscription_data']['trial_period_days'] = $dias; // um teste grátis por conta
    if ($atual && $atual['stripe_cliente']) $p['customer'] = $atual['stripe_cliente']; else $p['customer_email'] = $email;
    try { $s = c_stripe('POST', '/v1/checkout/sessions', $p); }
    catch (Throwable $e) { error_log('clube checkout: ' . $e->getMessage()); json(['ok' => false, 'erro' => 'stripe'], 502); }
    json(['ok' => true, 'url' => $s['url']]);
  }

  if ($acao === 'clube_portal') {
    $r = c_linha($db, $cid);
    if (!$r || !$r['stripe_cliente']) json(['ok' => false, 'erro' => 'sem_assinatura'], 404);
    $idioma = limpar_idioma($_POST['idioma'] ?? 'pt');
    try { $s = c_stripe('POST', '/v1/billing_portal/sessions', ['customer' => $r['stripe_cliente'], 'return_url' => c_pagina($idioma), 'locale' => c_idioma_stripe($idioma)]); }
    catch (Throwable $e) { error_log('clube portal: ' . $e->getMessage()); json(['ok' => false, 'erro' => 'stripe'], 502); }
    json(['ok' => true, 'url' => $s['url']]);
  }

  json(['ok' => false, 'erro' => 'acao'], 400);
}

/* Ao apagar a conta do Álbum: encerra a assinatura no Stripe e some com a linha local. */
function clube_apagar($db, $cid) {
  try { $r = c_linha($db, $cid); } catch (Throwable $e) { return; } // tabela ainda não criada: nada a fazer
  if ($r && $r['stripe_assinatura'] && c_ativo($r['status'])) {
    try { c_stripe('DELETE', '/v1/subscriptions/' . rawurlencode($r['stripe_assinatura'])); }
    catch (Throwable $e) { error_log('clube apagar: ' . $e->getMessage()); }
  }
  try { $db->prepare('DELETE FROM boreal_clube WHERE conta_id=?')->execute([$cid]); } catch (Throwable $e) {}
}

/* Confere a assinatura do aviso (HMAC-SHA256, tolerância de 5 min). */
function c_assinatura_ok($corpo, $cabecalho, $segredo, $tolerancia = 300) {
  $t = null; $vs = [];
  foreach (explode(',', (string)$cabecalho) as $parte) {
    $kv = explode('=', trim($parte), 2);
    if (count($kv) !== 2) continue;
    if ($kv[0] === 't') $t = $kv[1]; elseif ($kv[0] === 'v1') $vs[] = $kv[1];
  }
  if ($t === null || !ctype_digit($t) || !$vs || abs(time() - (int)$t) > $tolerancia) return false;
  $esp = hash_hmac('sha256', $t . '.' . $corpo, $segredo);
  foreach ($vs as $v) if (hash_equals($esp, $v)) return true;
  return false;
}

function c_conta_do_objeto($db, $s) {
  $id = $s['metadata']['conta_id'] ?? '';
  if ($id !== '' && ctype_digit((string)$id)) return (int)$id;
  $cli = is_array($s['customer'] ?? null) ? ($s['customer']['id'] ?? '') : (string)($s['customer'] ?? '');
  if ($cli !== '') { $st = $db->prepare('SELECT conta_id FROM boreal_clube WHERE stripe_cliente=?'); $st->execute([$cli]); $x = $st->fetchColumn(); if ($x) return (int)$x; }
  return 0;
}

function c_tratar_evento($db, $ev) {
  $tipo = $ev['type'] ?? ''; $o = $ev['data']['object'] ?? [];
  if ($tipo === 'checkout.session.completed') {
    if (($o['mode'] ?? '') !== 'subscription' || empty($o['subscription'])) return;
    $cid = (int)($o['client_reference_id'] ?? 0);
    if (!$cid) return;
    $ok = $db->prepare('SELECT 1 FROM boreal_album_contas WHERE id=?'); $ok->execute([$cid]);
    if (!$ok->fetch()) return;
    $s = c_stripe('GET', '/v1/subscriptions/' . rawurlencode($o['subscription']));
    c_gravar($db, $cid, $s, $o['metadata']['ref'] ?? null);
    return;
  }
  if (in_array($tipo, ['customer.subscription.created', 'customer.subscription.updated', 'customer.subscription.deleted'], true)) {
    $cid = c_conta_do_objeto($db, $o);
    if (!$cid) return;
    $ok = $db->prepare('SELECT 1 FROM boreal_album_contas WHERE id=?'); $ok->execute([$cid]);
    if (!$ok->fetch()) return;
    c_gravar($db, $cid, $o);
  }
}
