const db = require('../database/connection');

const SELECT_BASE = `
  SELECT r.*, u.nome AS usuario_nome,
         (SELECT COUNT(*) FROM retirada_aparelhos ra WHERE ra.retirada_id = r.id) AS total_aparelhos
  FROM retiradas r
  JOIN usuarios u ON u.id = r.usuario_id
`;

async function buscarPorId(id) {
  const [linhas] = await db.query(`${SELECT_BASE} WHERE r.id = ?`, [id]);
  if (!linhas[0]) return null;

  const [aparelhos] = await db.query(
    `SELECT a.id, a.numero_patrimonio, a.tipo, a.marca, a.modelo
     FROM retirada_aparelhos ra
     JOIN aparelhos a ON a.id = ra.aparelho_id
     WHERE ra.retirada_id = ?
     ORDER BY a.numero_patrimonio`,
    [id]
  );

  return { ...linhas[0], aparelhos };
}

// Pesquisa por lote: professor, aluno líder, código ou data
async function pesquisar(filtros = {}) {
  const condicoes = [];
  const valores = [];

  if (filtros.id) { condicoes.push('r.id = ?'); valores.push(filtros.id); }
  if (filtros.professor) { condicoes.push('r.responsavel_professor LIKE ?'); valores.push(`%${filtros.professor}%`); }
  if (filtros.aluno_lider) { condicoes.push('r.aluno_lider LIKE ?'); valores.push(`%${filtros.aluno_lider}%`); }
  if (filtros.status) { condicoes.push('r.status = ?'); valores.push(filtros.status); }
  if (filtros.data) { condicoes.push('DATE(r.data_retirada) = ?'); valores.push(filtros.data); }

  const where = condicoes.length ? `WHERE ${condicoes.join(' AND ')}` : '';
  const [linhas] = await db.query(
    `${SELECT_BASE} ${where} ORDER BY r.data_retirada DESC LIMIT 100`,
    valores
  );
  return linhas;
}

// Cria a retirada em lote inteira em uma transação: se qualquer
// aparelho falhar, nada é gravado.
async function criarEmLote({ responsavel_professor, aluno_lider, usuario_id, observacao, aparelho_ids }) {
  const conexao = await db.getConnection();
  try {
    await conexao.beginTransaction();

    const [resultado] = await conexao.query(
      `INSERT INTO retiradas (responsavel_professor, aluno_lider, usuario_id, observacao)
       VALUES (?, ?, ?, ?)`,
      [responsavel_professor, aluno_lider || null, usuario_id, observacao || null]
    );
    const retiradaId = resultado.insertId;

    const linhas = aparelho_ids.map((aparelhoId) => [retiradaId, aparelhoId]);
    await conexao.query(
      'INSERT INTO retirada_aparelhos (retirada_id, aparelho_id) VALUES ?',
      [linhas]
    );

    await conexao.commit();
    return retiradaId;
  } catch (err) {
    await conexao.rollback();
    throw err;
  } finally {
    conexao.release();
  }
}

async function registrarDevolucao(id) {
  await db.query(
    `UPDATE retiradas SET status = 'Devolvido', data_devolucao = NOW() WHERE id = ?`,
    [id]
  );
  return buscarPorId(id);
}

module.exports = { buscarPorId, pesquisar, criarEmLote, registrarDevolucao };
