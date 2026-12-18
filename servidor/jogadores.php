<?php
// Jogadores do Clube Boreal: apelido, avatar, historico de partidas, duelos e meta da semana.
// So membros do Clube. Nao depende de album.php: confere a sessao e a assinatura aqui mesmo.
define('BT', 1);
require __DIR__ . '/comum.php';
cors();
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') json(['ok' => false, 'erro' => 'metodo'], 405);

const J_AVATARES = ['🐿️', '🦊', '🐺', '🐻', '🦅', '🦌', '🐉', '🦉', '🛡️', '⚔️', '🪓', '🏹', '⛵', '🔥', '❄️', '🌲', '👑', '🌙', '⭐', '🍄'];
const J_META_OUROS = 3;

function j_h($t) { return hash('sha256', $t); }
function j_sessao($db) {
  $t = $_POST['sessao'] ?? '';
  if (!preg_match('/^[a-f0-9]{64}$/', $t)) json(['ok' => false, 'erro' => 'sessao'], 401);
  $st = $db->prepare("SELECT conta_id FROM boreal_album_tokens WHERE hash=? AND tipo='sessao' AND expira_em > ?");
  $st->execute([j_h($t), agora()]);
  $r = $st->fetch();
  if (!$r) json(['ok' => false, 'erro' => 'sessao'], 401);
  return (int)$r['conta_id'];
}
function j_membro($db, $cid) {
  $st = $db->prepare('SELECT status FROM boreal_clube WHERE conta_id=?'); $st->execute([$cid]);
  $s = $st->fetchColumn();
  return in_array($s, ['trialing', 'active', 'past_due'], true);
}
function j_tabelas($db) {
  $lite = $db->getAttribute(PDO::ATTR_DRIVER_NAME) === 'sqlite';
  $id = $lite ? 'INTEGER PRIMARY KEY AUTOINCREMENT' : 'INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY';
  $cs = $lite ? '' : ' CHARACTER SET utf8mb4';
  $db->exec("CREATE TABLE IF NOT EXISTS boreal_jog_perfil (conta_id INT NOT NULL, slot TINYINT NOT NULL, apelido VARCHAR(24) NOT NULL DEFAULT '', avatar VARCHAR(16) NOT NULL DEFAULT '', atualizado DATETIME NOT NULL, PRIMARY KEY (conta_id, slot))$cs");
  $db->exec("CREATE TABLE IF NOT EXISTS boreal_jog_hist (conta_id INT NOT NULL, slot TINYINT NOT NULL, jogo VARCHAR(100) NOT NULL, dif TINYINT NOT NULL, v INT NOT NULL DEFAULT 0, d INT NOT NULL DEFAULT 0, medalha TINYINT NOT NULL DEFAULT 0, melhor INT NOT NULL DEFAULT 0, ultimo DATETIME NOT NULL, PRIMARY KEY (conta_id, slot, jogo, dif))$cs");
  $db->exec("CREATE TABLE IF NOT EXISTS boreal_jog_partidas (id $id, conta_id INT NOT NULL, slot TINYINT NOT NULL, jogo VARCHAR(100) NOT NULL, dif TINYINT NOT NULL, res CHAR(1) NOT NULL, pontos INT NOT NULL, medalha TINYINT NOT NULL, em DATETIME NOT NULL)$cs");
  $db->exec("CREATE TABLE IF NOT EXISTS boreal_jog_dias (conta_id INT NOT NULL, slot TINYINT NOT NULL, dia CHAR(10) NOT NULL, PRIMARY KEY (conta_id, slot, dia))$cs");
  $db->exec("CREATE TABLE IF NOT EXISTS boreal_jog_duelos (id $id, conta_id INT NOT NULL, jogo VARCHAR(100) NOT NULL, dif TINYINT NOT NULL, vencedor TINYINT NOT NULL, placar VARCHAR(200) NOT NULL, em DATETIME NOT NULL)$cs");
  $db->exec("CREATE TABLE IF NOT EXISTS boreal_jog_meta (conta_id INT NOT NULL, slot TINYINT NOT NULL, semana CHAR(8) NOT NULL, jogos VARCHAR(600) NOT NULL DEFAULT '', pago TINYINT NOT NULL DEFAULT 0, PRIMARY KEY (conta_id, slot, semana))$cs");
  $db->exec("CREATE TABLE IF NOT EXISTS boreal_jog_pend (conta_id INT NOT NULL, slot TINYINT NOT NULL, n INT NOT NULL DEFAULT 0, PRIMARY KEY (conta_id, slot))$cs");
}
function j_slot() { $n = (int)($_POST['slot'] ?? 0); return ($n >= 1 && $n <= 4) ? $n : 0; }
function j_oslo() { return new DateTime('now', new DateTimeZone('Europe/Oslo')); }
function j_semana() { return j_oslo()->format('o-\WW'); }
function j_hoje() { return j_oslo()->format('Y-m-d'); }
function j_apelido($v) { return mb_substr(trim(preg_replace('/\s+/u', ' ', strip_tags((string)$v))), 0, 24); }
function j_um($db, $sql, $p) { $st = $db->prepare($sql); $st->execute($p); return $st->fetch(); }
function j_todos($db, $sql, $p) { $st = $db->prepare($sql); $st->execute($p); return $st->fetchAll(); }
function j_limpar_tudo($db, $cid, $slot = 0) {
  foreach (['boreal_jog_hist', 'boreal_jog_partidas', 'boreal_jog_dias', 'boreal_jog_meta', 'boreal_jog_pend'] as $t) {
    $db->prepare("DELETE FROM $t WHERE conta_id=?" . ($slot ? ' AND slot=?' : ''))->execute($slot ? [$cid, $slot] : [$cid]);
  }
}
function j_streak($dias) {
  $set = array_flip($dias); $d = j_oslo();
  if (!isset($set[$d->format('Y-m-d')])) $d->modify('-1 day');
  $n = 0;
  while (isset($set[$d->format('Y-m-d')])) { $n++; $d->modify('-1 day'); }
  return $n;
}

try {
  $db = db();
  $acao = $_POST['acao'] ?? '';
  $cid = j_sessao($db);

  if ($acao === 'jog_apagar_tudo') { // direito de apagar: o site chama isto antes de apagar a conta
    try { j_limpar_tudo($db, $cid); foreach (['boreal_jog_perfil', 'boreal_jog_duelos'] as $t) $db->prepare("DELETE FROM $t WHERE conta_id=?")->execute([$cid]); } catch (Throwable $e) {}
    json(['ok' => true]);
  }
  if (!j_membro($db, $cid)) json(['ok' => false, 'erro' => 'clube'], 403);
  try { $db->query('SELECT 1 FROM boreal_jog_pend LIMIT 1'); } catch (Throwable $e) { j_tabelas($db); }
  if (random_int(1, 40) === 1) { // limpeza de sobras de contas que nao existem mais
    try { foreach (['boreal_jog_perfil', 'boreal_jog_hist', 'boreal_jog_partidas', 'boreal_jog_dias', 'boreal_jog_duelos', 'boreal_jog_meta', 'boreal_jog_pend'] as $t) $db->exec("DELETE FROM $t WHERE conta_id NOT IN (SELECT id FROM boreal_album_contas)"); } catch (Throwable $e) {}
  }

  if ($acao === 'jog_perfis') {
    $o = [];
    foreach (j_todos($db, 'SELECT slot, apelido, avatar FROM boreal_jog_perfil WHERE conta_id=?', [$cid]) as $r) $o[(int)$r['slot']] = ['slot' => (int)$r['slot'], 'apelido' => $r['apelido'], 'avatar' => $r['avatar']];
    try { foreach (j_todos($db, 'SELECT slot, nome FROM boreal_clube_perfis WHERE conta_id=?', [$cid]) as $r) if (!isset($o[(int)$r['slot']])) $o[(int)$r['slot']] = ['slot' => (int)$r['slot'], 'apelido' => $r['nome'], 'avatar' => '']; } catch (Throwable $e) {}
    ksort($o);
    json(['ok' => true, 'perfis' => array_values($o), 'avatares' => J_AVATARES]);
  }

  if ($acao === 'jog_perfil_salvar') {
    $slot = j_slot(); $ap = j_apelido($_POST['apelido'] ?? ''); $av = (string)($_POST['avatar'] ?? '');
    if (!$slot) json(['ok' => false, 'erro' => 'slot'], 400);
    if ($ap === '') json(['ok' => false, 'erro' => 'nome'], 400);
    if (!in_array($av, J_AVATARES, true)) $av = '';
    if (j_um($db, 'SELECT 1 FROM boreal_jog_perfil WHERE conta_id=? AND slot=?', [$cid, $slot])) $db->prepare('UPDATE boreal_jog_perfil SET apelido=?, avatar=?, atualizado=? WHERE conta_id=? AND slot=?')->execute([$ap, $av, agora(), $cid, $slot]);
    else $db->prepare('INSERT INTO boreal_jog_perfil (conta_id, slot, apelido, avatar, atualizado) VALUES (?,?,?,?,?)')->execute([$cid, $slot, $ap, $av, agora()]);
    if ($slot >= 2) { // mantem o nome igual ao do Album
      try {
        if (j_um($db, 'SELECT 1 FROM boreal_clube_perfis WHERE conta_id=? AND slot=?', [$cid, $slot])) $db->prepare('UPDATE boreal_clube_perfis SET nome=? WHERE conta_id=? AND slot=?')->execute([$ap, $cid, $slot]);
        else $db->prepare('INSERT INTO boreal_clube_perfis (conta_id, slot, nome, dados, atualizado_em) VALUES (?,?,?,NULL,?)')->execute([$cid, $slot, $ap, agora()]);
      } catch (Throwable $e) {}
    }
    json(['ok' => true, 'slot' => $slot, 'apelido' => $ap, 'avatar' => $av]);
  }

  if ($acao === 'jog_perfil_apagar') {
    $slot = j_slot(); if (!$slot) json(['ok' => false, 'erro' => 'slot'], 400);
    j_limpar_tudo($db, $cid, $slot);
    $db->prepare('DELETE FROM boreal_jog_perfil WHERE conta_id=? AND slot=?')->execute([$cid, $slot]);
    if ($slot >= 2) { try { $db->prepare('DELETE FROM boreal_clube_perfis WHERE conta_id=? AND slot=?')->execute([$cid, $slot]); } catch (Throwable $e) {} }
    json(['ok' => true]);
  }

  if ($acao === 'jog_hist_apagar') {
    $slot = j_slot(); if (!$slot) json(['ok' => false, 'erro' => 'slot'], 400);
    j_limpar_tudo($db, $cid, $slot);
    json(['ok' => true]);
  }

  if ($acao === 'jog_registrar') {
    $slot = j_slot(); $jogo = (string)($_POST['jogo'] ?? ''); $dif = (int)($_POST['dif'] ?? -1); $res = (string)($_POST['res'] ?? '');
    $pts = max(0, min(9999999, (int)($_POST['pontos'] ?? 0))); $med = max(0, min(3, (int)($_POST['medalha'] ?? 0)));
    if (!$slot || !preg_match('/^[a-z0-9\-]{1,100}$/', $jogo) || $dif < 0 || $dif > 3 || !in_array($res, ['v', 'd'], true)) json(['ok' => false, 'erro' => 'dados'], 400);
    if ($res === 'd') $med = 0;
    $agora = agora(); $dia = j_hoje();
    $h = j_um($db, 'SELECT v, d, medalha, melhor FROM boreal_jog_hist WHERE conta_id=? AND slot=? AND jogo=? AND dif=?', [$cid, $slot, $jogo, $dif]);
    if ($h) $db->prepare('UPDATE boreal_jog_hist SET v=?, d=?, medalha=?, melhor=?, ultimo=? WHERE conta_id=? AND slot=? AND jogo=? AND dif=?')
      ->execute([(int)$h['v'] + ($res === 'v' ? 1 : 0), (int)$h['d'] + ($res === 'd' ? 1 : 0), max((int)$h['medalha'], $med), max((int)$h['melhor'], $pts), $agora, $cid, $slot, $jogo, $dif]);
    else $db->prepare('INSERT INTO boreal_jog_hist (conta_id, slot, jogo, dif, v, d, medalha, melhor, ultimo) VALUES (?,?,?,?,?,?,?,?,?)')
      ->execute([$cid, $slot, $jogo, $dif, $res === 'v' ? 1 : 0, $res === 'd' ? 1 : 0, $med, $pts, $agora]);
    $db->prepare('INSERT INTO boreal_jog_partidas (conta_id, slot, jogo, dif, res, pontos, medalha, em) VALUES (?,?,?,?,?,?,?,?)')->execute([$cid, $slot, $jogo, $dif, $res, $pts, $med, $agora]);
    $ids = j_todos($db, 'SELECT id FROM boreal_jog_partidas WHERE conta_id=? AND slot=? ORDER BY id DESC', [$cid, $slot]);
    if (count($ids) > 30) { $corte = (int)$ids[29]['id']; $db->prepare('DELETE FROM boreal_jog_partidas WHERE conta_id=? AND slot=? AND id < ?')->execute([$cid, $slot, $corte]); }
    if (!j_um($db, 'SELECT 1 FROM boreal_jog_dias WHERE conta_id=? AND slot=? AND dia=?', [$cid, $slot, $dia])) $db->prepare('INSERT INTO boreal_jog_dias (conta_id, slot, dia) VALUES (?,?,?)')->execute([$cid, $slot, $dia]);
    // meta da semana: ouro em 3 jogos diferentes
    $sem = j_semana(); $premio = false;
    $m = j_um($db, 'SELECT jogos, pago FROM boreal_jog_meta WHERE conta_id=? AND slot=? AND semana=?', [$cid, $slot, $sem]);
    $lista = $m && $m['jogos'] !== '' ? explode(',', $m['jogos']) : []; $pago = $m ? (int)$m['pago'] : 0;
    if ($res === 'v' && $med === 3 && !in_array($jogo, $lista, true) && count($lista) < 20) $lista[] = $jogo;
    if (!$pago && count($lista) >= J_META_OUROS) {
      $pago = 1; $premio = true;
      if (j_um($db, 'SELECT 1 FROM boreal_jog_pend WHERE conta_id=? AND slot=?', [$cid, $slot])) $db->prepare('UPDATE boreal_jog_pend SET n = n + 1 WHERE conta_id=? AND slot=?')->execute([$cid, $slot]);
      else $db->prepare('INSERT INTO boreal_jog_pend (conta_id, slot, n) VALUES (?,?,1)')->execute([$cid, $slot]);
    }
    if ($m) $db->prepare('UPDATE boreal_jog_meta SET jogos=?, pago=? WHERE conta_id=? AND slot=? AND semana=?')->execute([implode(',', $lista), $pago, $cid, $slot, $sem]);
    else $db->prepare('INSERT INTO boreal_jog_meta (conta_id, slot, semana, jogos, pago) VALUES (?,?,?,?,?)')->execute([$cid, $slot, $sem, implode(',', $lista), $pago]);
    json(['ok' => true, 'premio' => $premio, 'meta' => ['ouros' => min(count($lista), J_META_OUROS), 'alvo' => J_META_OUROS, 'pago' => (bool)$pago]]);
  }

  if ($acao === 'jog_duelo') {
    $jogo = (string)($_POST['jogo'] ?? ''); $dif = (int)($_POST['dif'] ?? -1); $pl = json_decode((string)($_POST['placar'] ?? ''), true);
    if (!preg_match('/^[a-z0-9\-]{1,100}$/', $jogo) || $dif < 0 || $dif > 3 || !is_array($pl) || count($pl) < 2 || count($pl) > 4) json(['ok' => false, 'erro' => 'dados'], 400);
    $lim = []; $max = -1; $venc = 0; $emp = false;
    foreach ($pl as $x) {
      $s = (int)($x['slot'] ?? 0); $p = max(0, min(9999999, (int)($x['pontos'] ?? 0)));
      if ($s < 1 || $s > 4) json(['ok' => false, 'erro' => 'dados'], 400);
      $lim[] = ['slot' => $s, 'pontos' => $p];
      if ($p > $max) { $max = $p; $venc = $s; $emp = false; } elseif ($p === $max) $emp = true;
    }
    if ($emp) $venc = 0;
    $db->prepare('INSERT INTO boreal_jog_duelos (conta_id, jogo, dif, vencedor, placar, em) VALUES (?,?,?,?,?,?)')->execute([$cid, $jogo, $dif, $venc, json_encode($lim), agora()]);
    $ids = j_todos($db, 'SELECT id FROM boreal_jog_duelos WHERE conta_id=? ORDER BY id DESC', [$cid]);
    if (count($ids) > 60) $db->prepare('DELETE FROM boreal_jog_duelos WHERE conta_id=? AND id < ?')->execute([$cid, (int)$ids[59]['id']]);
    json(['ok' => true, 'vencedor' => $venc]);
  }

  if ($acao === 'jog_recolher') {
    $slot = j_slot(); if (!$slot) json(['ok' => false, 'erro' => 'slot'], 400);
    $db->beginTransaction();
    $r = j_um($db, 'SELECT n FROM boreal_jog_pend WHERE conta_id=? AND slot=?', [$cid, $slot]); $n = $r ? (int)$r['n'] : 0;
    if ($n > 0) $db->prepare('UPDATE boreal_jog_pend SET n=0 WHERE conta_id=? AND slot=?')->execute([$cid, $slot]);
    $db->commit();
    json(['ok' => true, 'n' => min($n, 20)]);
  }

  if ($acao === 'jog_painel') {
    $perf = [];
    foreach (j_todos($db, 'SELECT slot, apelido, avatar FROM boreal_jog_perfil WHERE conta_id=?', [$cid]) as $r) $perf[(int)$r['slot']] = $r;
    try { foreach (j_todos($db, 'SELECT slot, nome FROM boreal_clube_perfis WHERE conta_id=?', [$cid]) as $r) if (!isset($perf[(int)$r['slot']])) $perf[(int)$r['slot']] = ['apelido' => $r['nome'], 'avatar' => '']; } catch (Throwable $e) {}
    $sem = j_semana(); $duel = [];
    foreach (j_todos($db, 'SELECT vencedor, placar FROM boreal_jog_duelos WHERE conta_id=?', [$cid]) as $r) {
      $pl = json_decode($r['placar'], true) ?: [];
      foreach ($pl as $x) { $s = (int)$x['slot']; if (!isset($duel[$s])) $duel[$s] = ['v' => 0, 'd' => 0, 'e' => 0]; if ((int)$r['vencedor'] === 0) $duel[$s]['e']++; elseif ((int)$r['vencedor'] === $s) $duel[$s]['v']++; else $duel[$s]['d']++; }
    }
    $out = [];
    for ($slot = 1; $slot <= 4; $slot++) {
      $tem = j_um($db, 'SELECT 1 FROM boreal_jog_hist WHERE conta_id=? AND slot=?', [$cid, $slot]);
      if ($slot !== 1 && !isset($perf[$slot]) && !$tem) continue;
      $t = j_um($db, 'SELECT COALESCE(SUM(v),0) AS v, COALESCE(SUM(d),0) AS d, COALESCE(SUM(CASE WHEN medalha=3 THEN 1 ELSE 0 END),0) AS ouro, COALESCE(SUM(CASE WHEN medalha=2 THEN 1 ELSE 0 END),0) AS prata, COALESCE(SUM(CASE WHEN medalha=1 THEN 1 ELSE 0 END),0) AS bronze, COUNT(*) AS jogos FROM boreal_jog_hist WHERE conta_id=? AND slot=?', [$cid, $slot]);
      $dias = array_column(j_todos($db, 'SELECT dia FROM boreal_jog_dias WHERE conta_id=? AND slot=? ORDER BY dia DESC LIMIT 400', [$cid, $slot]), 'dia');
      $ult = j_todos($db, 'SELECT jogo, dif, res, pontos, medalha, em FROM boreal_jog_partidas WHERE conta_id=? AND slot=? ORDER BY id DESC LIMIT 10', [$cid, $slot]);
      $mj = j_um($db, 'SELECT jogos, pago FROM boreal_jog_meta WHERE conta_id=? AND slot=? AND semana=?', [$cid, $slot, $sem]);
      $nm = $mj && $mj['jogos'] !== '' ? count(explode(',', $mj['jogos'])) : 0;
      $out[] = [
        'slot' => $slot, 'apelido' => $perf[$slot]['apelido'] ?? '', 'avatar' => $perf[$slot]['avatar'] ?? '',
        'vitorias' => (int)$t['v'], 'derrotas' => (int)$t['d'], 'partidas' => (int)$t['v'] + (int)$t['d'], 'ouro' => (int)$t['ouro'], 'prata' => (int)$t['prata'], 'bronze' => (int)$t['bronze'], 'jogos' => (int)$t['jogos'],
        'sequencia' => j_streak($dias), 'ultimas' => $ult,
        'meta' => ['ouros' => min($nm, J_META_OUROS), 'alvo' => J_META_OUROS, 'pago' => $mj ? (bool)$mj['pago'] : false],
        'duelos' => $duel[$slot] ?? ['v' => 0, 'd' => 0, 'e' => 0],
      ];
    }
    json(['ok' => true, 'jogadores' => $out, 'semana' => $sem]);
  }

  json(['ok' => false, 'erro' => 'acao'], 400);
} catch (Throwable $e) {
  error_log('jogadores.php: ' . $e->getMessage());
  json(['ok' => false, 'erro' => 'servidor'], 500);
}
