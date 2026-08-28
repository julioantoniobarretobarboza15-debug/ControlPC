const db = require('../database/connection');

async function listar({ apenasAtivas = true } = {}) {
  const where = apenasAtivas ? 'WHERE ativo = TRUE' : '';
  const [linhas] = await db.query(`SELECT * FROM salas ${where} ORDER BY nome`);
  return linhas;
}

async function buscarPorId(id) {
  const [linhas] = await db.query('SELECT * FROM salas WHERE id = ?', [id]);
  return linhas[0] || null;
}

async function criar({ nome, bloco, numero, descricao }) {
  const [resultado] = await db.query(
    'INSERT INTO salas (nome, bloco, numero, descricao) VALUES (?, ?, ?, ?)',
    [nome, bloco || null, numero || null, descricao || null]
  );
  return buscarPorId(resultado.insertId);
}

async function atualizar(id, { nome, bloco, numero, descricao }) {
  await db.query(
    `UPDATE salas SET
       nome = COALESCE(?, nome),
       bloco = COALESCE(?, bloco),
       numero = COALESCE(?, numero),
       descricao = COALESCE(?, descricao)
     WHERE id = ?`,
    [nome, bloco, numero, descricao, id]
  );
  return buscarPorId(id);
}

// Soft delete — mantém histórico de aparelhos/retiradas ligados à sala
async function desativar(id) {
  await db.query('UPDATE salas SET ativo = FALSE WHERE id = ?', [id]);
}

module.exports = { listar, buscarPorId, criar, atualizar, desativar };
