<?php
// Conta opcional do Álbum de Figurinhas: entrada por link no e-mail (sem senha)
// e sincronização do progresso entre aparelhos.
define('BT', 1);
require __DIR__ . '/comum.php';
require __DIR__ . '/trocas.php';
require __DIR__ . '/placar.php';
require __DIR__ . '/clube.php';
cors();
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') json(['ok' => false, 'erro' => 'metodo'], 405);

$c = cfg();
$acao = $_POST['acao'] ?? '';
$db = db();
$LINK_MIN = 15; $SESSAO_DIAS = 60; $MAX_BYTES = 300000;

function h($t) { return hash('sha256', $t); }
function mais($seg) { return gmdate('Y-m-d H:i:s', time() + $seg); }
function sessao_conta($db) {
  $t = $_POST['sessao'] ?? '';
  if (!preg_match('/^[a-f0-9]{64}$/', $t)) json(['ok' => false, 'erro' => 'sessao'], 401);
  $st = $db->prepare("SELECT conta_id FROM boreal_album_tokens WHERE hash=? AND tipo='sessao' AND expira_em > ?");
  $st->execute([h($t), agora()]);
  $r = $st->fetch();
  if (!$r) json(['ok' => false, 'erro' => 'sessao'], 401);
  return (int)$r['conta_id'];
}

try {
  $db->prepare("DELETE FROM boreal_album_tokens WHERE expira_em < ?")->execute([agora()]);

  if ($acao === 'entrar') {
    $idioma = limpar_idioma($_POST['idioma'] ?? 'pt');
    $email = strtolower(trim($_POST['email'] ?? ''));
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 190) json(['ok' => false, 'erro' => 'email'], 400);
    if (($_POST['consentimento'] ?? '') !== '1') json(['ok' => false, 'erro' => 'aceite'], 400);
    $ver = $c['consentimento_versao'];
    $st = $db->prepare('SELECT * FROM boreal_album_contas WHERE email=?'); $st->execute([$email]); $a = $st->fetch();
    if (!$a) {
      $db->prepare('INSERT INTO boreal_album_contas (email, idioma, consentimento_versao, criado_em) VALUES (?,?,?,?)')->execute([$email, $idioma, $ver, agora()]);
      $st->execute([$email]); $a = $st->fetch();
    }
    $ultimo = $a['ultimo_link'] ? strtotime($a['ultimo_link'] . ' UTC') : 0;
    if (time() - $ultimo >= 60) { // um link por minuto; quem pede de novo antes recebe o mesmo "ok", sem pista
      $tk = bin2hex(random_bytes(32));
      $db->prepare('INSERT INTO boreal_album_tokens (hash, conta_id, tipo, expira_em) VALUES (?,?,?,?)')->execute([h($tk), $a['id'], 'link', mais($LINK_MIN * 60)]);
      $db->prepare('UPDATE boreal_album_contas SET ultimo_link=?, idioma=? WHERE id=?')->execute([agora(), $idioma, $a['id']]);
      $ap = $c['album_paginas'] ?? ['pt' => '/pt/album/', 'en' => '/album/', 'no' => '/no/album/', 'es' => '/es/album/'];
      $pg = $ap[$idioma] ?? $ap['pt'];
      $link = $c['site'] . $pg . '#entrar=' . $tk;
      if (($_POST['volta'] ?? '') === 'clube') $link = c_pagina($idioma) . '#entrar=' . $tk; // quem entrou pela página do Clube volta para ela
      $T = [
        'pt' => ['Seu link para o Álbum de Figurinhas', "Olá!\n\nAbra este link para entrar no seu Álbum de Figurinhas do Boreal Saga Play. Ele vale por $LINK_MIN minutos e só funciona uma vez:\n\n$link\n\nSe não foi você que pediu, ignore esta mensagem: nada será feito."],
        'en' => ['Your link to the Sticker Album', "Hello!\n\nOpen this link to sign in to your Boreal Saga Play Sticker Album. It is valid for $LINK_MIN minutes and works only once:\n\n$link\n\nIf you did not ask for it, ignore this message: nothing will happen."],
        'es' => ['Tu enlace al Álbum de cromos', "¡Hola!\n\nAbre este enlace para entrar en tu Álbum de cromos de Boreal Saga Play. Es válido durante $LINK_MIN minutos y solo funciona una vez:\n\n$link\n\nSi no lo has pedido tú, ignora este mensaje: no pasará nada."],
        'no' => ['Lenken din til klistremerkealbumet', "Hei!\n\nÅpne denne lenken for å logge inn på klistremerkealbumet ditt i Boreal Saga Play. Den gjelder i $LINK_MIN minutter og virker bare én gang:\n\n$link\n\nHvis du ikke ba om den, kan du ignorere denne meldingen: ingenting skjer."],
      ][$idioma];
      enviar_email($email, $T[0], $T[1]);
    }
    json(['ok' => true]);
  }

  if ($acao === 'trocar') {
    $t = $_POST['token'] ?? '';
    if (!preg_match('/^[a-f0-9]{64}$/', $t)) json(['ok' => false, 'erro' => 'link'], 400);
    $st = $db->prepare("SELECT conta_id FROM boreal_album_tokens WHERE hash=? AND tipo='link' AND expira_em > ?");
    $st->execute([h($t), agora()]); $r = $st->fetch();
    if (!$r) json(['ok' => false, 'erro' => 'link'], 400);
    $db->prepare('DELETE FROM boreal_album_tokens WHERE hash=?')->execute([h($t)]);
    $s = bin2hex(random_bytes(32));
    $db->prepare('INSERT INTO boreal_album_tokens (hash, conta_id, tipo, expira_em) VALUES (?,?,?,?)')->execute([h($s), $r['conta_id'], 'sessao', mais($SESSAO_DIAS * 86400)]);
    $e = $db->prepare('SELECT email FROM boreal_album_contas WHERE id=?'); $e->execute([$r['conta_id']]);
    json(['ok' => true, 'sessao' => $s, 'email' => $e->fetchColumn()]);
  }

  $id = sessao_conta($db);

  if ($acao === 'obter') {
    $b = t_blob_ler($db, $id);
    $st = $db->prepare('SELECT 1 FROM boreal_album_progresso WHERE conta_id=?'); $st->execute([$id]);
    json(['ok' => true, 'dados' => $st->fetch() ? $b : null, 'rev' => $b['rev']]);
  }

  if ($acao === 'salvar') {
    $raw = $_POST['dados'] ?? '';
    if (strlen($raw) > $MAX_BYTES) json(['ok' => false, 'erro' => 'grande'], 413);
    $d = json_decode($raw, true);
    if (!is_array($d) || ($d['app'] ?? '') !== 'boreal-album') json(['ok' => false, 'erro' => 'dados'], 400);
    $limpo = ['app' => 'boreal-album', 'v' => 1];
    foreach (['stuck', 'bag', 'won'] as $k) {
      $limpo[$k] = [];
      foreach ((array)($d[$k] ?? []) as $x) if (is_string($x) && strlen($x) <= 200 && preg_match('/^[A-Za-z0-9_\-.]+$/', $x)) $limpo[$k][] = $x;
    }
    $limpo['dup'] = [];
    foreach ((array)($d['dup'] ?? []) as $x => $n) {
      $x = (string)$x; $n = (int)$n;
      if ($n > 0 && strlen($x) <= 200 && preg_match('/^[A-Za-z0-9_\-.]+$/', $x) && count($limpo['dup']) < 2000) $limpo['dup'][$x] = min(99, $n);
    }
    $limpo['lend'] = preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)($d['lend'] ?? '')) ? $d['lend'] : '';
    foreach (['dpk', 'wpk', 'ember', 'opened'] as $k) $limpo[$k] = max(0, min(99999, (int)($d[$k] ?? 0)));
    $limpo['day'] = preg_match('/^\d{4}-\d{2}-\d{2}$/', $d['day'] ?? '') ? $d['day'] : '';
    $limpo['dup'] = (object)$limpo['dup'];
    // Controle de versão: se o servidor mudou (outro aparelho ou uma troca), o aparelho refaz a conta em cima do que o servidor tem.
    $base = isset($_POST['base_rev']) ? (int)$_POST['base_rev'] : -1;
    $db->beginTransaction();
    try {
      t_bloquear($db, [$id]);
      $atual = t_blob_ler($db, $id);
      if ($base !== $atual['rev']) {
        $db->rollBack();
        $st = $db->prepare('SELECT 1 FROM boreal_album_progresso WHERE conta_id=?'); $st->execute([$id]);
        json(['ok' => false, 'erro' => 'conflito', 'dados' => $st->fetch() ? $atual : null, 'rev' => $atual['rev']], 409);
      }
      $limpo['rev'] = $atual['rev'];
      $novo = t_blob_gravar($db, $id, $limpo);
      $db->commit();
    } catch (Throwable $e) { if ($db->inTransaction()) $db->rollBack(); throw $e; }
    json(['ok' => true, 'rev' => $novo['rev']]);
  }

  if ($acao === 'sair') {
    $db->prepare('DELETE FROM boreal_album_tokens WHERE hash=?')->execute([h($_POST['sessao'])]);
    json(['ok' => true]);
  }

  if (strpos($acao, 'troca_') === 0) trocas_tratar($acao, $db, $id);
  if (strpos($acao, 'placar_') === 0) placar_tratar($acao, $db, $id);
  if (strpos($acao, 'clube_') === 0) clube_tratar($acao, $db, $id);

  if ($acao === 'apagar') { // direito de apagar (LGPD/GDPR): some tudo da conta
    clube_apagar($db, $id);
    $db->prepare('DELETE FROM boreal_album_ofertas WHERE conta_id=?')->execute([$id]);
    $db->prepare('UPDATE boreal_album_ofertas SET aceita_por=NULL WHERE aceita_por=?')->execute([$id]);
    try { $db->prepare('DELETE FROM boreal_placar WHERE conta_id=?')->execute([$id]); } catch (Throwable $e) {}
    $db->prepare('DELETE FROM boreal_album_apelidos WHERE conta_id=?')->execute([$id]);
    $db->prepare('DELETE FROM boreal_album_progresso WHERE conta_id=?')->execute([$id]);
    $db->prepare('DELETE FROM boreal_album_tokens WHERE conta_id=?')->execute([$id]);
    $db->prepare('DELETE FROM boreal_album_contas WHERE id=?')->execute([$id]);
    json(['ok' => true]);
  }

  json(['ok' => false, 'erro' => 'acao'], 400);
} catch (Throwable $e) {
  error_log('album.php: ' . $e->getMessage());
  json(['ok' => false, 'erro' => 'servidor'], 500);
}
