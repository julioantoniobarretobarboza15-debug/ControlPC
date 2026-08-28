const db = require('../database/connection');

async function listar() {
  const [linhas] = await db.query('SELECT id, nome, nivel FROM cargos ORDER BY nivel');
  return linhas;
}

async function buscarPorId(id) {
  const [linhas] = await db.query('SELECT id, nome, nivel FROM cargos WHERE id = ?', [id]);
  return linhas[0] || null;
}

module.exports = { listar, buscarPorId };
