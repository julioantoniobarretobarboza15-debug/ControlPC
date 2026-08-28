const db = require('../database/connection');

async function listarPorSala(salaId) {
  const [linhas] = await db.query(
    'SELECT * FROM baias WHERE sala_id = ? ORDER BY numero',
    [salaId]
  );
  return linhas;
}

async function buscarPorId(id) {
  const [linhas] = await db.query('SELECT * FROM baias WHERE id = ?', [id]);
  return linhas[0] || null;
}

async function criar({ numero, sala_id, status }) {
  const [resultado] = await db.query(
    'INSERT INTO baias (numero, sala_id, status) VALUES (?, ?, ?)',
    [numero, sala_id, status || 'Disponível']
  );
  return buscarPorId(resultado.insertId);
}

async function atualizarStatus(id, status) {
  await db.query('UPDATE baias SET status = ? WHERE id = ?', [status, id]);
  return buscarPorId(id);
}

module.exports = { listarPorSala, buscarPorId, criar, atualizarStatus };
