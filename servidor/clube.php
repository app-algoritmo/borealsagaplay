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

/* Impostos automáticos (Stripe Tax) e moeda local (Adaptive Pricing): ligados no config.php; se o Stripe recusar, tenta de novo sem eles. */
function c_extras_checkout($p, $tem_cliente) {
  if (c_conf('stripe_tax', false)) {
    $p['automatic_tax'] = ['enabled' => 'true'];
    if ($tem_cliente) $p['customer_update'] = ['address' => 'auto', 'name' => 'auto'];
  }
  if (c_conf('stripe_adaptive', true)) $p['adaptive_pricing'] = ['enabled' => 'true'];
  return $p;
}

function c_checkout_criar($p, $tem_cliente) {
  $com = c_extras_checkout($p, $tem_cliente);
  try { return c_stripe('POST', '/v1/checkout/sessions', $com); }
  catch (Throwable $e) {
    if ($com === $p) throw $e;
    error_log('clube checkout (extras recusados, tentando sem): ' . $e->getMessage());
    return c_stripe('POST', '/v1/checkout/sessions', $p);
  }
}

/* Planos para instituições: chave => id do preço no Stripe (config: stripe_preco_inst). Cada plano pode ter
   um id só (NOK) ou um mapa por moeda: ['nok' => 'price_..', 'eur' => .., 'usd' => .., 'brl' => ..]. */
function c_inst_precos() { $m = c_conf('stripe_preco_inst', []); return is_array($m) ? array_filter($m) : []; }
function c_ids($v) { return is_array($v) ? array_values(array_filter($v)) : ($v ? [$v] : []); }
function c_tem($v, $id) { return $id !== '' && in_array($id, c_ids($v), true); }
function c_moeda($m) { $m = strtolower(trim((string)$m)); return in_array($m, ['nok', 'eur', 'usd', 'brl'], true) ? $m : 'nok'; }
function c_do_moeda($v, $moeda) { if (is_array($v)) return $v[$moeda] ?? ($v['nok'] ?? null); return $v ?: null; }
function c_inst_plano($preco) { foreach (c_inst_precos() as $k => $v) if (c_tem($v, $preco)) return (string)$k; return null; }
function c_ehinst($plano) { return $plano !== null && $plano !== '' && isset(c_inst_precos()[$plano]); }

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
    'inst' => c_ativo($r['status']) && c_ehinst($r['plano']),
  ];
}

/* Grava (ou atualiza) a assinatura de uma conta. $s é o objeto "subscription" do Stripe. */
function c_gravar($db, $cid, $s, $indicado = null) {
  $precoId = $s['items']['data'][0]['price']['id'] ?? '';
  $plano = c_tem(c_conf('stripe_preco_anual'), $precoId) ? 'anual' : (c_tem(c_conf('stripe_preco_mensal'), $precoId) ? 'mensal' : c_inst_plano($precoId));
  $fim = $s['current_period_end'] ?? ($s['items']['data'][0]['current_period_end'] ?? null);
  if (!empty($s['cancel_at'])) $fim = $s['cancel_at'];
  $fmt = function ($t) { return $t ? gmdate('Y-m-d H:i:s', (int)$t) : null; };
  $cliente = is_array($s['customer'] ?? null) ? ($s['customer']['id'] ?? '') : (string)($s['customer'] ?? '');
  $dados = [$cliente, (string)($s['id'] ?? ''), (string)($s['status'] ?? ''), $plano, $fmt($s['trial_end'] ?? null), $fmt($fim), (!empty($s['cancel_at_period_end']) || !empty($s['cancel_at'])) ? 1 : 0, agora()];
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

function c_pagina_retrato($idioma) {
  $p = c_conf('retrato_paginas', ['pt' => '/pt/retrato-viking/', 'en' => '/viking-portrait/', 'no' => '/no/vikingportrett/', 'es' => '/es/retrato-vikingo/']);
  return cfg()['site'] . ($p[$idioma] ?? $p['pt']);
}

function c_pagina($idioma) {
  if (($_POST['destino'] ?? '') === 'retrato') return c_pagina_retrato($idioma); // quem entra pela página do Retrato volta para ela
  $p = c_conf('clube_paginas', ['pt' => '/pt/clube/', 'en' => '/club/', 'no' => '/no/klubb/', 'es' => '/es/club/']);
  return cfg()['site'] . ($p[$idioma] ?? $p['pt']);
}

function c_idioma_stripe($i) { return ['pt' => 'pt', 'en' => 'en', 'no' => 'nb', 'es' => 'es'][$i] ?? 'en'; }

/* ---- Perfis extras (2 a 4): um álbum separado por criança, só para membros ---- */
function c_perfil_slot() { $n = (int)($_POST['slot'] ?? 0); return ($n >= 2 && $n <= 4) ? $n : 0; }

function c_perfil_ids($v) {
  $o = [];
  foreach ((array)$v as $x) if (is_string($x) && strlen($x) <= 200 && preg_match('/^[A-Za-z0-9_\-.]+$/', $x) && count($o) < 3000) $o[] = $x;
  return $o;
}

/* Limpa o álbum recebido do navegador: só ids válidos e números dentro dos limites. */
function c_perfil_limpar($d) {
  if (!is_array($d)) return null;
  $dup = [];
  foreach ((array)($d['dup'] ?? []) as $k => $n) {
    $k = (string)$k; $n = (int)$n;
    if ($n > 0 && strlen($k) <= 200 && preg_match('/^[A-Za-z0-9_\-.]+$/', $k) && count($dup) < 3000) $dup[$k] = min(99, $n);
  }
  $won = [];
  foreach ((array)($d['won'] ?? []) as $x) if (is_string($x) && strlen($x) <= 80 && count($won) < 3000) $won[] = $x;
  $data = function ($v) { return preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)$v) ? (string)$v : ''; };
  $o = [
    'stuck' => c_perfil_ids($d['stuck'] ?? []), 'bag' => c_perfil_ids($d['bag'] ?? []), 'won' => $won,
    'dup' => (object)$dup, 'lend' => $data($d['lend'] ?? ''), 'day' => $data($d['day'] ?? ''),
  ];
  foreach (['dpk', 'wpk', 'ember', 'opened'] as $k) $o[$k] = max(0, min(99999, (int)($d[$k] ?? 0)));
  return $o;
}

function c_perfil_tratar($acao, $db, $cid) {
  $r = c_linha($db, $cid);
  if (!$r || !c_ativo($r['status'])) json(['ok' => false, 'erro' => 'clube'], 403);
  if ($acao === 'clube_perfis') {
    $st = $db->prepare('SELECT slot, nome FROM boreal_clube_perfis WHERE conta_id=? ORDER BY slot'); $st->execute([$cid]);
    json(['ok' => true, 'perfis' => $st->fetchAll(PDO::FETCH_ASSOC)]);
  }
  $slot = c_perfil_slot(); if (!$slot) json(['ok' => false, 'erro' => 'slot'], 400);
  if ($acao === 'clube_perfil_criar') {
    $nome = trim(preg_replace('/\s+/u', ' ', strip_tags((string)($_POST['nome'] ?? ''))));
    $nome = mb_substr($nome, 0, 24);
    if ($nome === '') json(['ok' => false, 'erro' => 'nome'], 400);
    $st = $db->prepare('SELECT 1 FROM boreal_clube_perfis WHERE conta_id=? AND slot=?'); $st->execute([$cid, $slot]);
    if ($st->fetch()) json(['ok' => false, 'erro' => 'existe'], 409);
    $db->prepare('INSERT INTO boreal_clube_perfis (conta_id, slot, nome, dados, atualizado_em) VALUES (?,?,?,NULL,?)')->execute([$cid, $slot, $nome, agora()]);
    json(['ok' => true, 'slot' => $slot, 'nome' => $nome]);
  }
  $st = $db->prepare('SELECT nome, dados FROM boreal_clube_perfis WHERE conta_id=? AND slot=?'); $st->execute([$cid, $slot]);
  $p = $st->fetch();
  if (!$p) json(['ok' => false, 'erro' => 'perfil'], 404);
  if ($acao === 'clube_perfil_obter') json(['ok' => true, 'nome' => $p['nome'], 'dados' => $p['dados'] ? json_decode($p['dados']) : null]);
  if ($acao === 'clube_perfil_salvar') {
    $limpo = c_perfil_limpar(json_decode((string)($_POST['dados'] ?? ''), true));
    if ($limpo === null) json(['ok' => false, 'erro' => 'dados'], 400);
    $db->prepare('UPDATE boreal_clube_perfis SET dados=?, atualizado_em=? WHERE conta_id=? AND slot=?')->execute([json_encode($limpo), agora(), $cid, $slot]);
    json(['ok' => true]);
  }
  if ($acao === 'clube_perfil_apagar') {
    $db->prepare('DELETE FROM boreal_clube_perfis WHERE conta_id=? AND slot=?')->execute([$cid, $slot]);
    json(['ok' => true]);
  }
  json(['ok' => false, 'erro' => 'acao'], 400);
}

/* ---- Retrato Viking por IA (Google Gemini): só membros, 1 por dia, resultado guardado na conta ---- */
function c_dia_oslo() { return (new DateTime('now', new DateTimeZone('Europe/Oslo')))->format('Y-m-d'); }

/* Reduz e recodifica em JPEG (tira dados como EXIF/GPS). Sem a extensão GD, devolve null. */
function c_jpeg($bin, $max, $qual) {
  if (!function_exists('imagecreatefromstring')) return null;
  $im = @imagecreatefromstring($bin); if (!$im) return null;
  $w = imagesx($im); $h = imagesy($im);
  if ($w < 1 || $h < 1) { imagedestroy($im); return null; }
  $f = min(1, $max / max($w, $h));
  $nw = max(1, (int)round($w * $f)); $nh = max(1, (int)round($h * $f));
  $dst = imagecreatetruecolor($nw, $nh);
  imagefill($dst, 0, 0, imagecolorallocate($dst, 255, 255, 255));
  imagecopyresampled($dst, $im, 0, 0, 0, 0, $nw, $nh, $w, $h);
  ob_start(); imagejpeg($dst, null, $qual); $out = ob_get_clean();
  imagedestroy($im); imagedestroy($dst);
  return $out;
}

/* Procura, em qualquer formato de resposta do Gemini, o primeiro bloco de imagem (base64). */
function c_gemini_imagem($v) {
  if (!is_array($v)) return null;
  foreach (['inlineData', 'inline_data'] as $k) if (isset($v[$k]['data']) && is_string($v[$k]['data'])) return $v[$k]['data'];
  if (($v['type'] ?? '') === 'image' && isset($v['data']) && is_string($v['data'])) return $v['data'];
  foreach ($v as $x) { $r = c_gemini_imagem($x); if ($r) return $r; }
  return null;
}

function c_gemini($b64, $mime, $estilo = 'classico', $reino = 'nenhum', $capacete = 'nenhum', $arma = 'nenhuma', $genero = 'auto') {
  $chave = c_conf('gemini_chave'); if (!$chave) return ['erro' => 'indisponivel'];
  $modelo = c_conf('gemini_modelo', 'gemini-2.5-flash-image');
  $base = rtrim(c_conf('gemini_base', 'https://generativelanguage.googleapis.com'), '/');
  $prompt = c_conf('retrato_prompt', 'Edit this photo of a real person into a realistic Viking-age portrait. THE MOST IMPORTANT RULE: the result must be instantly recognizable as the same person. Keep the exact face from the photo: the same face shape, eyes, eyebrows, nose, mouth, jawline, skin tone, age and hair color. Do not redraw, idealize, slim, age or replace the face, and do not invent a new face. '
    . 'Change only the clothing, the helmet, the hair styling, the background and the lighting. Keep natural, realistic skin texture, with dark moody lighting, a warm firelight or torchlight glow and subtle painterly grading, like a historical portrait and not a movie still. Head and shoulders, close framing, no text.');
  $g_homem = 'The subject is a man: keep his own face and any facial hair he has. Give him worn patched wool and leather clothing with fur, simple iron and bronze details, and tousled wind-blown hair, with a serious, stern look.';
  $g_mulher = 'The subject is a woman: a Viking shieldmaiden, strong, graceful and beautiful. Keep her own natural face exactly as in the photo, and make sure she looks unmistakably feminine: soft facial contours, softly arched eyebrows, long lashes, natural full lips, smooth skin, and a calm, gentle yet confident expression, not stern, not grim. Absolutely no beard, no stubble, no moustache, no heavy brow, no square masculine jaw and no masculine features. Her hair in intricate Viking braids or loose and wind-blown, with fine silver hair rings, and simple wool and leather clothing with fur and fine metal details. Delicate runic tattoos only on her neck and arms.';
  $generos = [
    'auto' => 'Keep the person\'s real gender. If the photo shows a woman, follow this description: ' . $g_mulher . ' If the photo shows a man, follow this description: ' . $g_homem,
    'mulher' => $g_mulher,
    'homem' => $g_homem,
  ];
  $prompt = trim($prompt . ' ' . ($generos[$genero] ?? $generos['auto']));
  // Só valores da lista (nunca texto livre do usuário) entram no pedido à IA.
  $estilos = [
    'classico' => '',
    'guerreiro' => 'Make them a battle-worn raider just back from war: deeper scars across the face and brow, smudged war paint and soot, a bruised, exhausted but fierce look, braided hair or beard with iron rings, battered leather and mail armor, a worn round shield strap over the shoulder. No gore, no open wounds.',
    'jarl' => 'Make them a noble chieftain (jarl): heavy worn fur-trimmed cloak, gold arm rings and a brooch, a plain iron circlet, a hard, commanding face marked by years of war, braided hair or beard, in a smoky torch-lit longhouse hall.',
    'volva' => 'Make them a Norse seer or runemaster: dark hooded cloak with runic embroidery, runes painted on the face, a carved staff, a raven on the shoulder, mist and dim firelight, a stern, weathered face.',
  ];
  $reinos = [
    'nenhum' => '',
    'asgard' => 'Realm theme: Asgard, the home of the gods. Use it for the background and colors instead of the fjord: a golden fortress high above the world, deep blue and gold colors, bright sky, a rainbow bridge in the distance.',
    'jotunheim' => 'Realm theme: Jotunheim, the land of the giants. Use it for the background and colors instead of the fjord: mountains, deep forests and icy rivers beyond the world of men, moss-green and earthy brown colors, ancient tree roots and stone.',
    'muspelheim' => 'Realm theme: Muspelheim, the realm of fire. Use it for the background and colors instead of the fjord: a world of light and heat, glowing embers and flames, red and orange colors, a distant figure with a flaming sword.',
    'niflheim' => 'Realm theme: Niflheim, the realm of ice and mist. Use it for the background and colors instead of the fjord: icy fog and mist, frost, a steaming spring in the center, white and ice-blue colors.',
  ];
  $capacetes = [
    'nenhum' => '',
    'ferro' => 'They wear a historically accurate Viking-age conical iron helmet with a nose guard, no horns, face fully visible.',
    'couro' => 'They wear a fur-trimmed leather cap with no horns, face fully visible.',
    'gjermundbu' => 'They wear a historically accurate Viking-age iron helmet of the Gjermundbu type: rounded cap with a spectacle-shaped guard around the eyes, no horns, face visible.',
  ];
  $armas = [
    'nenhuma' => '',
    'machado' => 'They hold a historically accurate Viking-age iron axe with a single wide curved blade on a straight wooden shaft, resting on the shoulder or held low at their side, never pointed at the viewer.',
    'espada' => 'They hold a historically accurate Viking-age sword: straight, double-edged, with a short crossguard and a rounded pommel, not curved, point down resting at their side, never pointed at the viewer.',
    'escudo' => 'They hold a historically accurate round wooden Viking shield with a central iron boss and simple painted bands or patterns, at their side.',
    'lanca' => 'They hold a historically accurate Viking-age spear with a leaf-shaped iron head on a long wooden shaft, held upright beside them, point up and away from the viewer.',
  ];
  $prompt = trim($prompt . ' ' . ($estilos[$estilo] ?? '') . ' ' . ($reinos[$reino] ?? '') . ' ' . ($capacetes[$capacete] ?? '') . ' ' . ($armas[$arma] ?? '') . ($genero === 'homem' ? '' : ' If the subject is a woman, she must look clearly feminine: no beard, no stubble.') . ' Do not add scars, war paint or tattoos on the face, whatever the style. The face must stay the same as in the photo.');
  if (c_conf('gemini_modo', 'generateContent') === 'interactions') {
    $url = $base . '/v1beta/interactions';
    $corpo = ['model' => $modelo, 'input' => [['type' => 'image', 'mime_type' => $mime, 'data' => $b64], ['type' => 'text', 'text' => $prompt]]];
  } else {
    $url = $base . '/v1beta/models/' . rawurlencode($modelo) . ':generateContent';
    $corpo = ['contents' => [['parts' => [['inline_data' => ['mime_type' => $mime, 'data' => $b64]], ['text' => $prompt]]]], 'generationConfig' => ['responseModalities' => ['IMAGE']]];
  }
  $ch = curl_init($url);
  curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 100, CURLOPT_CONNECTTIMEOUT => 10,
    CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'x-goog-api-key: ' . $chave], CURLOPT_POSTFIELDS => json_encode($corpo)]);
  $resp = curl_exec($ch); $cod = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
  if ($resp === false) return ['erro' => 'ia'];
  $j = json_decode($resp, true);
  if ($cod < 200 || $cod >= 300) { error_log('gemini http ' . $cod . ': ' . substr((string)$resp, 0, 300)); return ['erro' => 'ia']; }
  $img = c_gemini_imagem($j);
  if (!$img) { error_log('gemini sem imagem: ' . substr((string)$resp, 0, 300)); return ['erro' => 'bloqueado']; }
  $bin = base64_decode($img, true);
  if ($bin === false || strlen($bin) < 200) return ['erro' => 'ia'];
  return ['bin' => $bin];
}

/* ---- Créditos de retrato (compra avulsa, para qualquer conta) ---- */
function c_creditos_pacotes() {
  // chave = pacote; valor = quantos retratos. O preço fica no Stripe (config: stripe_preco_creditos).
  return c_conf('creditos_pacotes', ['5' => 5, '15' => 15, '40' => 40]);
}

function c_saldo($db, $cid) {
  $st = $db->prepare('SELECT saldo FROM boreal_clube_creditos WHERE conta_id=?'); $st->execute([$cid]);
  return max(0, (int)$st->fetchColumn());
}

function c_creditos_somar($db, $cid, $n) {
  $db->prepare('INSERT INTO boreal_clube_creditos (conta_id, saldo, atualizado_em) VALUES (?,?,?) ON DUPLICATE KEY UPDATE saldo = saldo + VALUES(saldo), atualizado_em = VALUES(atualizado_em)')->execute([$cid, $n, agora()]);
}

/* Gasta 1 crédito de forma atômica; devolve true se havia saldo. */
function c_creditos_gastar($db, $cid) {
  $st = $db->prepare('UPDATE boreal_clube_creditos SET saldo = saldo - 1, atualizado_em=? WHERE conta_id=? AND saldo > 0');
  $st->execute([agora(), $cid]);
  return $st->rowCount() === 1;
}

function c_retrato_tratar($acao, $db, $cid) {
  $r = c_linha($db, $cid);
  $membro = $r && c_ativo($r['status']);
  $dia = c_dia_oslo(); $mes0 = substr($dia, 0, 8) . '01'; $lim = max(1, (int)c_conf('retrato_limite_mes', 5));
  // vagas grátis do mês (5 por padrão): só membros, e contadas pelas gerações, mesmo que o retrato seja apagado depois
  $gratis_usadas = function () use ($db, $cid, $mes0) {
    $st = $db->prepare('SELECT COUNT(*) FROM boreal_clube_retratos WHERE conta_id=? AND dia>=? AND pago=0'); $st->execute([$cid, $mes0]);
    return (int)$st->fetchColumn();
  };
  if ($acao === 'clube_retratos') {
    $st = $db->prepare("SELECT id, dia FROM boreal_clube_retratos WHERE conta_id=? AND imagem<>'' ORDER BY id DESC LIMIT 8"); $st->execute([$cid]);
    json(['ok' => true, 'retratos' => $st->fetchAll(PDO::FETCH_ASSOC), 'membro' => (bool)$membro,
      'restante' => $membro ? max(0, $lim - $gratis_usadas()) : 0, 'creditos' => c_saldo($db, $cid), 'disponivel' => (bool)c_conf('gemini_chave')]);
  }
  if ($acao === 'clube_retrato_obter') {
    $st = $db->prepare('SELECT imagem FROM boreal_clube_retratos WHERE id=? AND conta_id=?'); $st->execute([(int)($_POST['id'] ?? 0), $cid]);
    $x = $st->fetch(); if (!$x || $x['imagem'] === '') json(['ok' => false, 'erro' => 'nada'], 404);
    json(['ok' => true, 'mime' => 'image/jpeg', 'imagem' => $x['imagem']]);
  }
  if ($acao === 'clube_retrato_apagar') {
    // só esvazia a imagem: a linha fica, para a geração continuar contando no limite do dia
    $db->prepare("UPDATE boreal_clube_retratos SET imagem='' WHERE id=? AND conta_id=?")->execute([(int)($_POST['id'] ?? 0), $cid]);
    json(['ok' => true]);
  }
  if ($acao === 'clube_creditos_checkout') {
    $pacote = (string)($_POST['pacote'] ?? '');
    $pacs = c_creditos_pacotes(); $precos = c_conf('stripe_preco_creditos', []);
    if (!isset($pacs[$pacote]) || empty($precos[$pacote])) json(['ok' => false, 'erro' => 'pacote'], 400);
    if (($_POST['aceite'] ?? '') !== '1') json(['ok' => false, 'erro' => 'aceite'], 400);
    $idioma = limpar_idioma($_POST['idioma'] ?? 'pt');
    $conta = $db->prepare('SELECT email FROM boreal_album_contas WHERE id=?'); $conta->execute([$cid]);
    $email = $conta->fetchColumn();
    $base = c_pagina_retrato($idioma);
    $aviso = [
      'pt' => 'Ao pagar, você pede o acesso imediato a este conteúdo digital e concorda em perder o direito de arrependimento sobre os créditos que usar.',
      'en' => 'By paying you ask for immediate access to this digital content and agree to lose your right of withdrawal for credits you use.',
      'no' => 'Ved å betale ber du om umiddelbar tilgang til dette digitale innholdet og samtykker i å miste angreretten for kreditter du bruker.',
      'es' => 'Al pagar solicitas el acceso inmediato a este contenido digital y aceptas perder el derecho de desistimiento sobre los créditos que uses.',
    ][$idioma] ?? '';
    $p = [
      'mode' => 'payment',
      'line_items' => [['price' => $precos[$pacote], 'quantity' => 1]],
      'payment_method_types' => ['card'],
      'client_reference_id' => (string)$cid,
      'customer_email' => $email,
      'metadata' => ['conta_id' => (string)$cid, 'tipo' => 'creditos', 'pacote' => $pacote],
      'payment_intent_data' => ['metadata' => ['conta_id' => (string)$cid, 'tipo' => 'creditos', 'pacote' => $pacote]],
      'custom_text' => ['submit' => ['message' => $aviso]],
      'success_url' => $base . '?creditos=ok',
      'cancel_url' => $base . '?creditos=cancelado',
      'locale' => c_idioma_stripe($idioma),
    ];
    try { $s = c_checkout_criar($p, false); }
    catch (Throwable $e) { error_log('creditos checkout: ' . $e->getMessage()); json(['ok' => false, 'erro' => 'stripe'], 502); }
    json(['ok' => true, 'url' => $s['url']]);
  }
  if ($acao === 'clube_retrato_gerar') {
    if (!c_conf('gemini_chave')) json(['ok' => false, 'erro' => 'indisponivel'], 503);
    $foto = (string)($_POST['foto'] ?? '');
    $foto = preg_replace('/^data:[^,]*,/', '', $foto);
    if ($foto === '' || strlen($foto) > 4500000) json(['ok' => false, 'erro' => 'foto'], 400);
    $bin = base64_decode($foto, true);
    $info = $bin === false ? false : @getimagesizefromstring($bin);
    if (!$info || !in_array($info[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP], true) || $info[0] > 6000 || $info[1] > 6000) json(['ok' => false, 'erro' => 'foto'], 400);
    $jp = c_jpeg($bin, 1024, 88);   // tira EXIF/GPS e reduz
    if ($jp !== null) $bin = $jp;
    $mime = $jp !== null ? 'image/jpeg' : ($info['mime'] ?? 'image/jpeg');
    // 1) vaga grátis do dia (membros) ou 2) um crédito. A linha reserva a vaga antes de chamar a IA.
    $pago = 0;
    $db->beginTransaction();
    try {
      $st = $db->prepare('SELECT COUNT(*) FROM boreal_clube_retratos WHERE dia=?'); $st->execute([$dia]);
      if ((int)$st->fetchColumn() >= max(1, (int)c_conf('retrato_limite_global_dia', 40))) { $db->rollBack(); json(['ok' => false, 'erro' => 'global'], 503); }
      if ($membro && $gratis_usadas() < $lim) $pago = 0;
      elseif (c_creditos_gastar($db, $cid)) $pago = 1;
      else { $db->rollBack(); json(['ok' => false, 'erro' => $membro ? 'limite' : 'sem_creditos'], 429); }
      $db->prepare("INSERT INTO boreal_clube_retratos (conta_id, dia, imagem, pago, criado_em) VALUES (?,?,'',?,?)")->execute([$cid, $dia, $pago, agora()]);
      $id = (int)$db->lastInsertId(); $db->commit();
    } catch (Throwable $e) { if ($db->inTransaction()) $db->rollBack(); throw $e; }
    @set_time_limit(130);
    $g = c_gemini(base64_encode($bin), $mime, (string)($_POST['estilo'] ?? 'classico'), (string)($_POST['reino'] ?? 'nenhum'), (string)($_POST['capacete'] ?? 'nenhum'), (string)($_POST['arma'] ?? 'nenhuma'), (string)($_POST['genero'] ?? 'auto'));
    if (isset($g['erro'])) {
      // falha não gasta a vaga do dia nem o crédito
      $db->prepare('DELETE FROM boreal_clube_retratos WHERE id=?')->execute([$id]);
      if ($pago) c_creditos_somar($db, $cid, 1);
      json(['ok' => false, 'erro' => $g['erro']], $g['erro'] === 'indisponivel' ? 503 : 502);
    }
    $saida = c_jpeg($g['bin'], 1280, 86) ?? $g['bin'];
    $b64 = base64_encode($saida);
    $db->prepare('UPDATE boreal_clube_retratos SET imagem=? WHERE id=?')->execute([$b64, $id]);
    // guarda as 8 imagens mais recentes; as linhas (só números) ficam 3 dias para manter a contagem do dia
    $db->prepare("UPDATE boreal_clube_retratos SET imagem='' WHERE conta_id=? AND imagem<>'' AND id NOT IN (SELECT id FROM (SELECT id FROM boreal_clube_retratos WHERE conta_id=? AND imagem<>'' ORDER BY id DESC LIMIT 8) t)")->execute([$cid, $cid]);
    $db->prepare('DELETE FROM boreal_clube_retratos WHERE dia < ?')->execute([gmdate('Y-m-d', time() - 3 * 86400)]);
    json(['ok' => true, 'id' => $id, 'mime' => 'image/jpeg', 'imagem' => $b64, 'creditos' => c_saldo($db, $cid)]);
  }
  json(['ok' => false, 'erro' => 'acao'], 400);
}

/* Ações vindas do site, com a sessão do Álbum já validada ($cid). */
function clube_tratar($acao, $db, $cid) {
  $c = cfg();
  if ($acao === 'clube_estado') json(c_estado($db, $cid));
  if (strpos($acao, 'clube_perfi') === 0) c_perfil_tratar($acao, $db, $cid);
  if (strpos($acao, 'clube_retrato') === 0 || $acao === 'clube_creditos_checkout') c_retrato_tratar($acao, $db, $cid);
  if (strpos($acao, 'clube_diario_') === 0) diario_tratar($acao, $db, $cid);

  if ($acao === 'clube_checkout') {
    $plano = $_POST['plano'] ?? '';
    $moeda = c_moeda($_POST['moeda'] ?? 'nok');
    $grupo = $plano === 'anual' ? c_conf('stripe_preco_anual') : ($plano === 'mensal' ? c_conf('stripe_preco_mensal') : (c_ehinst($plano) ? c_inst_precos()[$plano] : null));
    $preco = c_do_moeda($grupo, $moeda);
    if (!$preco) json(['ok' => false, 'erro' => 'plano'], 400);
    $inst = c_ehinst($plano);
    $idioma = limpar_idioma($_POST['idioma'] ?? 'pt');
    $conv = c_conf('clube_convites', []);
    if ($conv && !$inst) { // teste fechado (só o Clube; os planos para instituições são abertos): só entra quem tem um código de convite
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
      'metadata' => ['conta_id' => (string)$cid] + ($ref !== '' ? ['ref' => substr($ref, 0, 40)] : []) + ($inst ? ['plano' => $plano] : []),
      'subscription_data' => ['metadata' => ['conta_id' => (string)$cid] + ($inst ? ['plano' => $plano] : [])],
      'success_url' => $base . '?clube=ok',
      'cancel_url' => $base . '?clube=cancelado',
      'locale' => c_idioma_stripe($idioma),
    ];
    $dias = $inst ? (int)c_conf('inst_teste_dias', 30) : (int)c_conf('clube_teste_dias', 7);
    if ($inst) $p['billing_address_collection'] = 'required'; // dados da instituição para a fatura
    if ($dias > 0 && !($atual && $atual['stripe_assinatura'])) $p['subscription_data']['trial_period_days'] = $dias; // um teste grátis por conta
    if ($atual && $atual['stripe_cliente']) $p['customer'] = $atual['stripe_cliente']; else $p['customer_email'] = $email;
    try { $s = $inst ? c_stripe('POST', '/v1/checkout/sessions', $p) : c_checkout_criar($p, !empty($p['customer'])); } // instituições: a moeda já vem do preço escolhido
    catch (Throwable $e) {
      error_log('clube checkout' . ($inst ? ' (' . $moeda . ')' : '') . ': ' . $e->getMessage());
      $nok = $inst ? c_do_moeda($grupo, 'nok') : null; $s = null; // cliente que já pagou em outra moeda: volta para NOK
      if ($inst && $moeda !== 'nok' && $nok && $nok !== $preco) {
        $p['line_items'] = [['price' => $nok, 'quantity' => 1]];
        try { $s = c_stripe('POST', '/v1/checkout/sessions', $p); } catch (Throwable $e2) { error_log('clube checkout (nok): ' . $e2->getMessage()); }
      }
      if (!$s) json(['ok' => false, 'erro' => 'stripe'], 502);
    }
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
  try { $db->prepare('DELETE FROM boreal_clube_perfis WHERE conta_id=?')->execute([$cid]); } catch (Throwable $e) {}
  try { $db->prepare('DELETE FROM boreal_clube_retratos WHERE conta_id=?')->execute([$cid]); } catch (Throwable $e) {}
  try { $db->prepare('DELETE FROM boreal_clube_creditos WHERE conta_id=?')->execute([$cid]); } catch (Throwable $e) {}
  try { $db->prepare('DELETE FROM boreal_diario WHERE conta_id=?')->execute([$cid]); } catch (Throwable $e) {}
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
  if ($tipo === 'checkout.session.completed' && ($o['mode'] ?? '') === 'payment' && ($o['metadata']['tipo'] ?? '') === 'creditos') {
    if (($o['payment_status'] ?? '') !== 'paid') return;
    $cid = (int)($o['client_reference_id'] ?? 0); $sid = (string)($o['id'] ?? '');
    $pacs = c_creditos_pacotes(); $n = (int)($pacs[(string)($o['metadata']['pacote'] ?? '')] ?? 0);
    if (!$cid || $sid === '' || $n < 1) return;
    $ok = $db->prepare('SELECT 1 FROM boreal_album_contas WHERE id=?'); $ok->execute([$cid]);
    if (!$ok->fetch()) return;
    $db->beginTransaction();
    try {
      $ins = $db->prepare('INSERT IGNORE INTO boreal_clube_compras (sessao, conta_id, creditos, criado_em) VALUES (?,?,?,?)');
      $ins->execute([$sid, $cid, $n, agora()]);
      if ($ins->rowCount() === 1) c_creditos_somar($db, $cid, $n);   // reenvio do mesmo aviso não soma de novo
      $db->commit();
    } catch (Throwable $e) { if ($db->inTransaction()) $db->rollBack(); throw $e; }
    return;
  }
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

/* ---- Diários de sessões: só quem tem plano para instituições ativo. Até 12 grupos por conta, 200 KB cada.
   O conteúdo é de responsabilidade da instituição (apelidos ou iniciais, sem dados de saúde). Apagar a conta apaga tudo. ---- */
function diario_tabela($db) {
  $db->exec('CREATE TABLE IF NOT EXISTS boreal_diario (conta_id INT NOT NULL, slot INT NOT NULL, nome VARCHAR(60) NOT NULL DEFAULT \'\', dados MEDIUMTEXT NOT NULL, atualizado_em VARCHAR(19) NOT NULL, PRIMARY KEY (conta_id, slot))' . ($db->getAttribute(PDO::ATTR_DRIVER_NAME) === 'mysql' ? ' CHARACTER SET utf8mb4' : ''));
}
function diario_tratar($acao, $db, $cid) {
  $e = c_estado($db, $cid);
  if (empty($e['inst'])) json(['ok' => false, 'erro' => 'plano'], 403);
  diario_tabela($db);
  $slot = (int)($_POST['slot'] ?? 1);
  if ($slot < 1 || $slot > 12) json(['ok' => false, 'erro' => 'slot'], 400);
  if ($acao === 'clube_diario_lista') {
    $st = $db->prepare('SELECT slot, nome, atualizado_em FROM boreal_diario WHERE conta_id=? ORDER BY slot'); $st->execute([$cid]);
    json(['ok' => true, 'grupos' => $st->fetchAll(PDO::FETCH_ASSOC)]);
  }
  if ($acao === 'clube_diario_ler') {
    $st = $db->prepare('SELECT nome, dados FROM boreal_diario WHERE conta_id=? AND slot=?'); $st->execute([$cid, $slot]);
    $r = $st->fetch(PDO::FETCH_ASSOC);
    json(['ok' => true, 'existe' => (bool)$r, 'nome' => $r['nome'] ?? '', 'dados' => $r ? json_decode($r['dados'], true) : null]);
  }
  if ($acao === 'clube_diario_gravar') {
    $raw = (string)($_POST['dados'] ?? '');
    if ($raw === '' || strlen($raw) > 200000 || !is_array(json_decode($raw, true))) json(['ok' => false, 'erro' => 'dados'], 400);
    $nome = mb_substr(trim(preg_replace('/[\x00-\x1f]/', ' ', (string)($_POST['nome'] ?? ''))), 0, 60);
    $ja = $db->prepare('SELECT 1 FROM boreal_diario WHERE conta_id=? AND slot=?'); $ja->execute([$cid, $slot]);
    if ($ja->fetch()) $db->prepare('UPDATE boreal_diario SET nome=?, dados=?, atualizado_em=? WHERE conta_id=? AND slot=?')->execute([$nome, $raw, agora(), $cid, $slot]);
    else $db->prepare('INSERT INTO boreal_diario (conta_id, slot, nome, dados, atualizado_em) VALUES (?,?,?,?,?)')->execute([$cid, $slot, $nome, $raw, agora()]);
    json(['ok' => true, 'em' => agora()]);
  }
  if ($acao === 'clube_diario_apagar') {
    $db->prepare('DELETE FROM boreal_diario WHERE conta_id=? AND slot=?')->execute([$cid, $slot]);
    json(['ok' => true]);
  }
  json(['ok' => false, 'erro' => 'acao'], 400);
}
