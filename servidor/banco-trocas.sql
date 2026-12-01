-- Trocas de figurinhas entre jogadores (etapa 2). Rode uma vez no phpMyAdmin do Domeneshop,
-- no mesmo banco das tabelas do álbum. Não mexe nas tabelas existentes.
-- Apelido: pseudônimo escolhido de listas prontas (sem texto livre, sem e-mail visível).
CREATE TABLE IF NOT EXISTS boreal_album_apelidos (
  conta_id INT UNSIGNED NOT NULL PRIMARY KEY,
  apelido VARCHAR(48) NOT NULL UNIQUE,
  criado_em DATETIME NOT NULL
) CHARACTER SET utf8mb4;

-- Ofertas do mural. As figurinhas oferecidas ficam em custódia (saem do monte de
-- repetidas do ofertante) até alguém aceitar ou a oferta ser cancelada.
CREATE TABLE IF NOT EXISTS boreal_album_ofertas (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  conta_id INT UNSIGNED NOT NULL,
  da TEXT NOT NULL,
  quer TEXT NOT NULL,
  msg TINYINT UNSIGNED NOT NULL DEFAULT 0,
  status VARCHAR(10) NOT NULL DEFAULT 'aberta',
  criada_em DATETIME NOT NULL,
  fechada_em DATETIME NULL,
  aceita_por INT UNSIGNED NULL,
  entregue TEXT NULL,
  KEY (status, id), KEY (conta_id, status), KEY (aceita_por, fechada_em)
) CHARACTER SET utf8mb4;
