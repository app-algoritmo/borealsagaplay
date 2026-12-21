-- Planos para instituições e diários de sessões. As tabelas também são criadas sozinhas no primeiro uso;
-- este arquivo é só um plano B (phpMyAdmin do Domeneshop, aba SQL). Pode rodar mais de uma vez.
-- Os planos (prof, escola, centro, destino) ficam na coluna `plano` da tabela boreal_clube, que já existe.
CREATE TABLE IF NOT EXISTS boreal_diario (
  conta_id INT NOT NULL,
  slot INT NOT NULL,
  nome VARCHAR(60) NOT NULL DEFAULT '',
  dados MEDIUMTEXT NOT NULL,
  atualizado_em VARCHAR(19) NOT NULL,
  PRIMARY KEY (conta_id, slot)
) CHARACTER SET utf8mb4;
