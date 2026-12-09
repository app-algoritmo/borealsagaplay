-- Clube Boreal (assinatura paga). Rode uma vez no phpMyAdmin do Domeneshop.
-- Guarda só o vínculo da conta do Álbum com o cliente/assinatura do Stripe e o estado da assinatura.
-- Nenhum dado de cartão passa pelo servidor.
CREATE TABLE IF NOT EXISTS boreal_clube (
  conta_id INT UNSIGNED NOT NULL PRIMARY KEY,
  stripe_cliente VARCHAR(40) NOT NULL DEFAULT '',
  stripe_assinatura VARCHAR(40) NOT NULL DEFAULT '',
  status VARCHAR(20) NOT NULL DEFAULT '',
  plano VARCHAR(8) NULL,
  teste_ate DATETIME NULL,
  periodo_ate DATETIME NULL,
  cancela_no_fim TINYINT NOT NULL DEFAULT 0,
  indicado_por VARCHAR(40) NULL,
  criado_em DATETIME NOT NULL,
  atualizado_em DATETIME NOT NULL,
  KEY (stripe_cliente)
) CHARACTER SET utf8mb4;

CREATE TABLE IF NOT EXISTS boreal_clube_eventos (
  id VARCHAR(80) NOT NULL PRIMARY KEY,
  criado_em DATETIME NOT NULL
) CHARACTER SET utf8mb4;
