<?php
// Trocas de figurinhas entre jogadores. Chamado por album.php (nunca direto).
// O servidor é a fonte da verdade: confere tudo contra o progresso salvo e a lista
// oficial de figurinhas, guarda as oferecidas em custódia e entrega de forma atômica.
if (!defined('BT')) { http_response_code(404); exit; }

function t_conf($k, $padrao) { $c = cfg(); return $c[$k] ?? $padrao; }
function t_brasa() { return [1, 2, 4, 8]; }
function t_adj() { return ['Frost', 'Storm', 'Ember', 'Iron', 'Amber', 'Silent', 'Wild', 'Golden', 'Silver', 'Swift', 'Brave', 'Wise', 'Lone', 'Dawn', 'Night', 'Moon', 'Sun', 'Rune', 'Aurora', 'Fjord']; }
function t_cri() { return ['Raven', 'Wolf', 'Bear', 'Fox', 'Eagle', 'Stag', 'Owl', 'Boar', 'Otter', 'Lynx', 'Seal', 'Falcon', 'Orca', 'Hare', 'Swan', 'Dragon', 'Troll', 'Elk']; }
function t_msgs() { return 6; } // mensagens prontas 0..5 (o texto fica no site, em cada idioma)

function t_baixar($url) {
  if ($url !== '' && $url[0] === '/') return is_file($url) ? file_get_contents($url) : false; // testes locais
  if (function_exists('curl_init')) {
    $h = curl_init($url);
    curl_setopt_array($h, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 8, CURLOPT_FOLLOWLOCATION => true, CURLOPT_USERAGENT => 'BorealSagaPlay/album']);
    $r = curl_exec($h); $cod = curl_getinfo($h, CURLINFO_HTTP_CODE); curl_close($h);
    return ($r !== false && $cod === 200) ? $r : false;
  }
  return @file_get_contents($url, false, stream_context_create(['http' => ['timeout' => 8]]));
}

/* id da figurinha => raridade (0..3), vinda do catálogo público do próprio site (cache de 6 h). */
function t_catalogo() {
  static $m = null; if ($m !== null) return $m;
  $arq = t_conf('catalogo_cache', sys_get_temp_dir() . '/boreal_catalogo.json');
  if (!(is_file($arq) && time() - filemtime($arq) < 21600)) {
    $t = t_baixar(t_conf('catalogo_url', cfg()['site'] . '/g/catalogo-pt.js'));
    if ($t && preg_match('/^window\.BT_CAT=(.*);\s*$/s', $t, $mm)) {
      $d = json_decode($mm[1], true);
      if (is_array($d['itens'] ?? null) && count($d['itens']) > 10) {
        $mapa = []; foreach ($d['itens'] as $x) $mapa[(string)$x['i']] = (int)$x['q'];
        @file_put_contents($arq, json_encode($mapa));
        return $m = $mapa;
      }
    }
  }
  if (is_file($arq)) { $mapa = json_decode(file_get_contents($arq), true); if (is_array($mapa) && $mapa) return $m = $mapa; }
  return $m = [];
}

function t_blob_vazio() { return ['app' => 'boreal-album', 'v' => 1, 'stuck' => [], 'bag' => [], 'won' => [], 'dup' => [], 'lend' => '', 'dpk' => 0, 'wpk' => 0, 'ember' => 0, 'opened' => 0, 'day' => '', 'rev' => 0]; }
function t_blob_ler($db, $cid) {
  $st = $db->prepare('SELECT dados FROM boreal_album_progresso WHERE conta_id=?'); $st->execute([$cid]);
  $d = $st->fetchColumn(); $a = $d ? json_decode($d, true) : null;
  if (!is_array($a)) $a = t_blob_vazio();
  $a['rev'] = (int)($a['rev'] ?? 0);
  foreach (['stuck', 'bag', 'won'] as $k) $a[$k] = array_values((array)($a[$k] ?? []));
  $a['dup'] = (array)($a['dup'] ?? []);
  return $a;
}
function t_blob_gravar($db, $cid, $a) {
  $a['rev'] = (int)($a['rev'] ?? 0) + 1;
  $a['dup'] = (object)$a['dup'];
  $js = json_encode($a);
  $st = $db->prepare('SELECT 1 FROM boreal_album_progresso WHERE conta_id=?'); $st->execute([$cid]);
  if ($st->fetch()) $db->prepare('UPDATE boreal_album_progresso SET dados=?, atualizado_em=? WHERE conta_id=?')->execute([$js, agora(), $cid]);
  else $db->prepare('INSERT INTO boreal_album_progresso (conta_id, dados, atualizado_em) VALUES (?,?,?)')->execute([$cid, $js, agora()]);
  $a['dup'] = (array)$a['dup'];
  return $a;
}
function t_bloquear($db, $ids) {
  $ids = array_values(array_unique($ids)); sort($ids);
  foreach ($ids as $i) $db->prepare('UPDATE boreal_album_progresso SET atualizado_em=atualizado_em WHERE conta_id=?')->execute([$i]);
}
function t_tem($a, $id) { return in_array($id, $a['stuck'], true) || in_array($id, $a['bag'], true); }
function t_entregar(&$a, $id, $cat) {
  if (t_tem($a, $id)) {
    $n = (int)($a['dup'][$id] ?? 0);
    if ($n < 99) $a['dup'][$id] = $n + 1; else $a['ember'] = min(99999, (int)$a['ember'] + t_brasa()[$cat[$id]]);
  } else $a['bag'][] = $id;
}
function t_devolver(&$a, $id, $cat) { $n = (int)($a['dup'][$id] ?? 0); if ($n < 99) $a['dup'][$id] = $n + 1; else $a['ember'] = min(99999, (int)$a['ember'] + t_brasa()[$cat[$id]]); }
function t_tirar(&$a, $id) { $n = (int)($a['dup'][$id] ?? 0) - 1; if ($n > 0) $a['dup'][$id] = $n; else unset($a['dup'][$id]); }
function t_apelido($db, $cid) {
  $st = $db->prepare('SELECT apelido FROM boreal_album_apelidos WHERE conta_id=?'); $st->execute([$cid]); $r = $st->fetchColumn();
  return $r ?: null;
}
function t_json_lista($v, $max) {
  $a = json_decode((string)$v, true);
  return (is_array($a) && count($a) >= 1 && count($a) <= $max) ? array_values($a) : null;
}
function t_ids_validos($lista, $cat) {
  foreach ($lista as $i) if (!is_string($i) || !isset($cat[$i])) return false;
  return true;
}
function t_queros_validos($lista, $cat) {
  $o = [];
  foreach ($lista as $q) {
    if (is_array($q) && isset($q['i']) && is_string($q['i']) && isset($cat[$q['i']])) $o[] = ['i' => $q['i']];
    elseif (is_array($q) && isset($q['q']) && is_int($q['q']) && $q['q'] >= 0 && $q['q'] <= 3) $o[] = ['q' => $q['q']];
    else return null;
  }
  return $o;
}
function t_leg_semana($db, $cid, $cat) {
  $n = 0; $desde = gmdate('Y-m-d H:i:s', time() - 7 * 86400);
  $st = $db->prepare("SELECT da FROM boreal_album_ofertas WHERE conta_id=? AND (status='aberta' OR (status='aceita' AND fechada_em >= ?))");
  $st->execute([$cid, $desde]);
  foreach ($st->fetchAll() as $r) foreach ((array)json_decode($r['da'], true) as $i) if (($cat[$i] ?? -1) === 3) $n++;
  $st = $db->prepare("SELECT entregue FROM boreal_album_ofertas WHERE aceita_por=? AND status='aceita' AND fechada_em >= ?");
  $st->execute([$cid, $desde]);
  foreach ($st->fetchAll() as $r) foreach ((array)json_decode($r['entregue'], true) as $i) if (($cat[$i] ?? -1) === 3) $n++;
  return $n;
}
function t_elegivel($db, $cid, $blob, $cat) {
  $st = $db->prepare('SELECT criado_em FROM boreal_album_contas WHERE id=?'); $st->execute([$cid]);
  $dias = (time() - strtotime($st->fetchColumn() . ' UTC')) / 86400;
  $md = (int)t_conf('troca_min_dias', 3); $mf = (int)t_conf('troca_min_figs', 30);
  $figs = 0; foreach ($blob['stuck'] as $i) if (isset($cat[$i])) $figs++;
  $falta = [];
  if (!t_apelido($db, $cid)) $falta[] = 'apelido';
  if ($dias < $md) $falta[] = 'dias';
  if ($figs < $mf) $falta[] = 'figs';
  return ['ok' => !$falta, 'falta' => $falta, 'dias' => max(0, (int)ceil($md - $dias)), 'figs' => max(0, $mf - $figs)];
}
function t_oferta_pub($r, $ap, $cat) {
  $da = json_decode($r['da'], true); $quer = json_decode($r['quer'], true);
  $dq = []; foreach ($da as $i) $dq[] = $cat[$i] ?? 0;
  foreach ($quer as &$q) if (isset($q['i'])) $q['q'] = $cat[$q['i']] ?? 0;
  unset($q);
  return ['id' => (int)$r['id'], 'ap' => $ap, 'da' => $da, 'dq' => $dq, 'quer' => $quer, 'msg' => (int)$r['msg'], 't' => $r['criada_em'], 'status' => $r['status']];
}
function t_resp($db, $cid, $extra = []) {
  $b = t_blob_ler($db, $cid);
  return array_merge(['ok' => true, 'dados' => $b, 'rev' => $b['rev']], $extra);
}

function trocas_tratar($acao, $db, $cid) {
  $cat = t_catalogo();
  if (!$cat) json(['ok' => false, 'erro' => 'catalogo'], 503);
  $MAX_ABERTAS = (int)t_conf('troca_max_abertas', 5); $MAX_DIA = (int)t_conf('troca_max_dia', 10);

  if ($acao === 'troca_estado') {
    $b = t_blob_ler($db, $cid); $el = t_elegivel($db, $cid, $b, $cat);
    $mural = [];
    if ($el['ok']) {
      $st = $db->prepare("SELECT o.*, a.apelido FROM boreal_album_ofertas o JOIN boreal_album_apelidos a ON a.conta_id=o.conta_id WHERE o.status='aberta' AND o.conta_id<>? ORDER BY o.id DESC LIMIT 80");
      $st->execute([$cid]);
      foreach ($st->fetchAll() as $r) $mural[] = t_oferta_pub($r, $r['apelido'], $cat);
    }
    $minhas = [];
    $desde = gmdate('Y-m-d H:i:s', time() - 14 * 86400);
    $st = $db->prepare("SELECT o.*, a.apelido AS por FROM boreal_album_ofertas o LEFT JOIN boreal_album_apelidos a ON a.conta_id=o.aceita_por WHERE o.conta_id=? AND (o.status='aberta' OR (o.status='aceita' AND o.fechada_em >= ?)) ORDER BY o.id DESC LIMIT 30");
    $st->execute([$cid, $desde]);
    foreach ($st->fetchAll() as $r) { $o = t_oferta_pub($r, null, $cat); $o['por'] = $r['por'];
      $o['entregue'] = $r['entregue'] ? json_decode($r['entregue'], true) : null;
      $o['eq'] = []; foreach ((array)$o['entregue'] as $i) $o['eq'][] = $cat[$i] ?? 0; $minhas[] = $o; }
    json(['ok' => true, 'apelido' => t_apelido($db, $cid), 'elegivel' => $el, 'mural' => $mural, 'minhas' => $minhas,
          'max_abertas' => $MAX_ABERTAS, 'rev' => $b['rev'], 'dados' => $b]);
  }

  if ($acao === 'troca_apelido_opcoes') {
    if (t_apelido($db, $cid)) json(['ok' => false, 'erro' => 'ja_tem'], 400);
    $ops = []; $adj = t_adj(); $cri = t_cri(); $tent = 0;
    while (count($ops) < 6 && $tent++ < 40) {
      $a = $adj[random_int(0, count($adj) - 1)] . '-' . $cri[random_int(0, count($cri) - 1)] . '-' . random_int(10, 9999);
      $st = $db->prepare('SELECT 1 FROM boreal_album_apelidos WHERE apelido=?'); $st->execute([$a]);
      if (!$st->fetch() && !in_array($a, $ops, true)) $ops[] = $a;
    }
    json(['ok' => true, 'opcoes' => $ops]);
  }

  if ($acao === 'troca_apelido') {
    if (t_apelido($db, $cid)) json(['ok' => false, 'erro' => 'ja_tem'], 400);
    $a = (string)($_POST['apelido'] ?? '');
    $p = explode('-', $a);
    if (count($p) !== 3 || !in_array($p[0], t_adj(), true) || !in_array($p[1], t_cri(), true) || !ctype_digit($p[2]) || (int)$p[2] < 10 || (int)$p[2] > 9999 || $p[2] !== (string)(int)$p[2])
      json(['ok' => false, 'erro' => 'apelido'], 400);
    try { $db->prepare('INSERT INTO boreal_album_apelidos (conta_id, apelido, criado_em) VALUES (?,?,?)')->execute([$cid, $a, agora()]); }
    catch (Throwable $e) { json(['ok' => false, 'erro' => 'apelido_uso'], 409); }
    json(['ok' => true, 'apelido' => $a]);
  }

  if ($acao === 'troca_ofertar') {
    $da = t_json_lista($_POST['da'] ?? '', 4); $quer = t_json_lista($_POST['quer'] ?? '', 4);
    $msg = (int)($_POST['msg'] ?? 0);
    if (!$da || !$quer || !t_ids_validos($da, $cat) || ($quer = t_queros_validos($quer, $cat)) === null || $msg < 0 || $msg >= t_msgs()) json(['ok' => false, 'erro' => 'dados'], 400);
    $db->beginTransaction();
    try {
      t_bloquear($db, [$cid]);
      $b = t_blob_ler($db, $cid);
      $el = t_elegivel($db, $cid, $b, $cat);
      if (!$el['ok']) { $db->rollBack(); json(['ok' => false, 'erro' => 'inelegivel', 'elegivel' => $el], 403); }
      foreach (array_count_values($da) as $i => $n) if ($n > (int)($b['dup'][$i] ?? 0)) { $db->rollBack(); json(['ok' => false, 'erro' => 'sem_figurinha'], 409); }
      $st = $db->prepare("SELECT COUNT(*) FROM boreal_album_ofertas WHERE conta_id=? AND status='aberta'"); $st->execute([$cid]);
      if ((int)$st->fetchColumn() >= $MAX_ABERTAS) { $db->rollBack(); json(['ok' => false, 'erro' => 'limite_abertas'], 429); }
      $st = $db->prepare('SELECT COUNT(*) FROM boreal_album_ofertas WHERE conta_id=? AND criada_em >= ?'); $st->execute([$cid, gmdate('Y-m-d H:i:s', time() - 86400)]);
      if ((int)$st->fetchColumn() >= $MAX_DIA) { $db->rollBack(); json(['ok' => false, 'erro' => 'limite_dia'], 429); }
      $leg = 0; foreach ($da as $i) if ($cat[$i] === 3) $leg++;
      if ($leg > 0 && $leg + t_leg_semana($db, $cid, $cat) > 1) { $db->rollBack(); json(['ok' => false, 'erro' => 'limite_lendaria'], 429); }
      foreach ($da as $i) t_tirar($b, $i);
      $b = t_blob_gravar($db, $cid, $b);
      $db->prepare('INSERT INTO boreal_album_ofertas (conta_id, da, quer, msg, status, criada_em) VALUES (?,?,?,?,?,?)')->execute([$cid, json_encode($da), json_encode($quer), $msg, 'aberta', agora()]);
      $db->commit();
    } catch (Throwable $e) { if ($db->inTransaction()) $db->rollBack(); throw $e; }
    json(['ok' => true, 'dados' => $b, 'rev' => $b['rev']]);
  }

  if ($acao === 'troca_cancelar') {
    $oid = (int)($_POST['id'] ?? 0);
    $db->beginTransaction();
    try {
      t_bloquear($db, [$cid]);
      $st = $db->prepare("SELECT * FROM boreal_album_ofertas WHERE id=? AND conta_id=? AND status='aberta'"); $st->execute([$oid, $cid]); $o = $st->fetch();
      if (!$o) { $db->rollBack(); json(['ok' => false, 'erro' => 'indisponivel'], 409); }
      $u = $db->prepare("UPDATE boreal_album_ofertas SET status='cancelada', fechada_em=? WHERE id=? AND status='aberta'"); $u->execute([agora(), $oid]);
      if ($u->rowCount() !== 1) { $db->rollBack(); json(['ok' => false, 'erro' => 'indisponivel'], 409); }
      $b = t_blob_ler($db, $cid);
      foreach ((array)json_decode($o['da'], true) as $i) t_devolver($b, $i, $cat);
      $b = t_blob_gravar($db, $cid, $b);
      $db->commit();
    } catch (Throwable $e) { if ($db->inTransaction()) $db->rollBack(); throw $e; }
    json(['ok' => true, 'dados' => $b, 'rev' => $b['rev']]);
  }

  if ($acao === 'troca_aceitar') {
    $oid = (int)($_POST['id'] ?? 0);
    $dou = t_json_lista($_POST['da'] ?? '', 4);
    if (!$dou || !t_ids_validos($dou, $cat)) json(['ok' => false, 'erro' => 'dados'], 400);
    $db->beginTransaction();
    try {
      $st = $db->prepare("SELECT * FROM boreal_album_ofertas WHERE id=? AND status='aberta'"); $st->execute([$oid]); $o = $st->fetch();
      if (!$o || (int)$o['conta_id'] === $cid) { $db->rollBack(); json(['ok' => false, 'erro' => 'indisponivel'], 409); }
      $ofe = (int)$o['conta_id'];
      t_bloquear($db, [$cid, $ofe]);
      $quer = json_decode($o['quer'], true); $da = json_decode($o['da'], true);
      if (count($dou) !== count($quer)) { $db->rollBack(); json(['ok' => false, 'erro' => 'dados'], 400); }
      foreach ($quer as $k => $q) {
        $ok = isset($q['i']) ? $dou[$k] === $q['i'] : ($cat[$dou[$k]] === $q['q']);
        if (!$ok) { $db->rollBack(); json(['ok' => false, 'erro' => 'dados'], 400); }
      }
      $bA = t_blob_ler($db, $cid); $bO = t_blob_ler($db, $ofe);
      $el = t_elegivel($db, $cid, $bA, $cat);
      if (!$el['ok']) { $db->rollBack(); json(['ok' => false, 'erro' => 'inelegivel', 'elegivel' => $el], 403); }
      foreach (array_count_values($dou) as $i => $n) if ($n > (int)($bA['dup'][$i] ?? 0)) { $db->rollBack(); json(['ok' => false, 'erro' => 'sem_figurinha'], 409); }
      $st = $db->prepare("SELECT COUNT(*) FROM boreal_album_ofertas WHERE aceita_por=? AND status='aceita' AND fechada_em >= ?"); $st->execute([$cid, gmdate('Y-m-d H:i:s', time() - 86400)]);
      if ((int)$st->fetchColumn() >= $MAX_DIA) { $db->rollBack(); json(['ok' => false, 'erro' => 'limite_dia'], 429); }
      $leg = 0; foreach ($dou as $i) if ($cat[$i] === 3) $leg++;
      if ($leg > 0 && $leg + t_leg_semana($db, $cid, $cat) > 1) { $db->rollBack(); json(['ok' => false, 'erro' => 'limite_lendaria'], 429); }
      $u = $db->prepare("UPDATE boreal_album_ofertas SET status='aceita', aceita_por=?, fechada_em=?, entregue=? WHERE id=? AND status='aberta'");
      $u->execute([$cid, agora(), json_encode($dou), $oid]);
      if ($u->rowCount() !== 1) { $db->rollBack(); json(['ok' => false, 'erro' => 'indisponivel'], 409); }
      foreach ($dou as $i) t_tirar($bA, $i);
      foreach ($da as $i) t_entregar($bA, $i, $cat);
      foreach ($dou as $i) t_entregar($bO, $i, $cat);
      $bA = t_blob_gravar($db, $cid, $bA); t_blob_gravar($db, $ofe, $bO);
      $db->commit();
    } catch (Throwable $e) { if ($db->inTransaction()) $db->rollBack(); throw $e; }
    json(['ok' => true, 'dados' => $bA, 'rev' => $bA['rev'], 'recebeu' => $da]);
  }

  json(['ok' => false, 'erro' => 'acao'], 400);
}
