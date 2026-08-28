-- =========================================================
-- ControlPC — schema do banco (MySQL)
-- Baseado na estrutura definida no planejamento do projeto
-- =========================================================

CREATE DATABASE IF NOT EXISTS controlpc
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE controlpc;

-- 1. CARGOS
CREATE TABLE IF NOT EXISTS cargos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(50) NOT NULL,
    nivel INT NOT NULL UNIQUE
);

-- 2. USUÁRIOS
CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    senha_hash VARCHAR(255) NOT NULL,
    cargo_id INT NOT NULL,
    ativo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cargo_id) REFERENCES cargos(id)
);

-- 3. SALAS
CREATE TABLE IF NOT EXISTS salas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    bloco VARCHAR(50),
    numero VARCHAR(20),
    descricao TEXT,
    ativo BOOLEAN DEFAULT TRUE
);

-- 4. BAIAS
CREATE TABLE IF NOT EXISTS baias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    numero VARCHAR(20) NOT NULL,
    sala_id INT NOT NULL,
    status VARCHAR(50) DEFAULT 'Disponível',
    FOREIGN KEY (sala_id) REFERENCES salas(id)
);

-- 5. APARELHOS
-- status guarda apenas o estado "de base" do equipamento:
-- Funcionando | Em manutenção | Descartado.
-- "Em uso" NÃO é gravado aqui — é calculado a partir de uma
-- retirada em aberto (ver services/aparelhoService.js).
CREATE TABLE IF NOT EXISTS aparelhos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    numero_patrimonio VARCHAR(100) UNIQUE NOT NULL,
    tipo VARCHAR(50) NOT NULL,
    marca VARCHAR(50),
    modelo VARCHAR(50),
    numero_serie VARCHAR(100),
    sala_id INT NOT NULL,
    baia_id INT NULL,
    status VARCHAR(50) DEFAULT 'Funcionando',
    chamado_aberto BOOLEAN DEFAULT FALSE,
    numero_chamado VARCHAR(50),
    observacao TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sala_id) REFERENCES salas(id),
    FOREIGN KEY (baia_id) REFERENCES baias(id) ON DELETE SET NULL
);

-- 6. RETIRADAS (cabeçalho do lote)
CREATE TABLE IF NOT EXISTS retiradas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    responsavel_professor VARCHAR(100) NOT NULL,
    aluno_lider VARCHAR(100),
    usuario_id INT NOT NULL,
    data_retirada TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_devolucao TIMESTAMP NULL,
    observacao TEXT,
    status VARCHAR(50) DEFAULT 'Em aberto',
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- 7. ITENS DA RETIRADA (retirada em lote)
CREATE TABLE IF NOT EXISTS retirada_aparelhos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    retirada_id INT NOT NULL,
    aparelho_id INT NOT NULL,
    FOREIGN KEY (retirada_id) REFERENCES retiradas(id) ON DELETE CASCADE,
    FOREIGN KEY (aparelho_id) REFERENCES aparelhos(id)
);

-- ---------------------------------------------------------
-- Índices de apoio às consultas mais comuns
-- ---------------------------------------------------------
CREATE INDEX idx_aparelhos_sala      ON aparelhos(sala_id);
CREATE INDEX idx_aparelhos_status    ON aparelhos(status);
CREATE INDEX idx_aparelhos_tipo      ON aparelhos(tipo);
CREATE INDEX idx_retiradas_status    ON retiradas(status);
CREATE INDEX idx_retiradas_professor ON retiradas(responsavel_professor);
CREATE INDEX idx_retirada_aparelhos_retirada  ON retirada_aparelhos(retirada_id);
CREATE INDEX idx_retirada_aparelhos_aparelho  ON retirada_aparelhos(aparelho_id);

-- ---------------------------------------------------------
-- Seed: hierarquia de cargos (Operador < PAET < Coordenação < Direção)
-- ---------------------------------------------------------
INSERT INTO cargos (nome, nivel) VALUES
  ('Operador', 1),
  ('PAET', 2),
  ('Coordenação', 3),
  ('Direção', 4)
ON DUPLICATE KEY UPDATE nome = VALUES(nome);
