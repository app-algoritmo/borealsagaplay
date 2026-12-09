<?php
// Recebe os avisos do Stripe (assinatura criada, renovada, cancelada...). Endereço para colar no Stripe:
//   https://api.dsnorge.com/boreal/clube-webhook.php
define('BT', 1);
require __DIR__ . '/comum.php';
require __DIR__ . '/clube.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { http_response_code(405); exit; }
$corpo = file_get_contents('php://input');
$segredo = c_conf('stripe_webhook_segredo', '');
if ($segredo === '' || !c_assinatura_ok($corpo, $_SERVER['HTTP_STRIPE_SIGNATURE'] ?? '', $segredo)) { http_response_code(400); echo 'assinatura'; exit; }
$ev = json_decode($corpo, true);
if (!is_array($ev) || empty($ev['id'])) { http_response_code(400); exit; }

try {
  $db = db();
  $db->prepare('DELETE FROM boreal_clube_eventos WHERE criado_em < ?')->execute([gmdate('Y-m-d H:i:s', time() - 30 * 86400)]);
  $st = $db->prepare('SELECT 1 FROM boreal_clube_eventos WHERE id=?'); $st->execute([$ev['id']]);
  if (!$st->fetch()) {
    c_tratar_evento($db, $ev);
    $db->prepare('INSERT INTO boreal_clube_eventos (id, criado_em) VALUES (?,?)')->execute([$ev['id'], agora()]);
  }
  http_response_code(200); echo 'ok';
} catch (Throwable $e) {
  error_log('clube-webhook: ' . $e->getMessage());
  http_response_code(500); echo 'erro'; // o Stripe tenta de novo
}
