const db = require('../database/connection');

// "status_atual" é calculado, não gravado: se existe uma retirada em
// aberto para o aparelho, ele está "Em uso" — senão, vale o status
// de base gravado na própria linha (Funcionando / Manutenção / Descartado).
const SELECT_BASE = `
  SELECT
    a.*,
    s.nome AS sala_nome,
    b.numero AS baia_numero,
    r.id AS retirada_ativa_id,
    CASE WHEN r.id IS NOT NULL THEN 'Em uso' ELSE a.status END AS status_atual
  FROM aparelhos a
  JOIN salas s ON s.id = a.sala_id
  LEFT JOIN baias b ON b.id = a.baia_id
  LEFT JOIN retirada_aparelhos ra ON ra.aparelho_id = a.id
  LEFT JOIN retiradas r ON r.id = ra.retirada_id AND r.status = 'Em aberto'
`;

async function listar(filtros = {}) {
  const condicoes = [];
  const valores = [];

  if (filtros.tipo) { condicoes.push('a.tipo = ?'); valores.push(filtros.tipo); }
  if (filtros.marca) { condicoes.push('a.marca = ?'); valores.push(filtros.marca); }
  if (filtros.modelo) { condicoes.push('a.modelo = ?'); valores.push(filtros.modelo); }
  if (filtros.sala_id) { condicoes.push('a.sala_id = ?'); valores.push(filtros.sala_id); }
  if (filtros.numero_patrimonio) {
    condicoes.push('a.numero_patrimonio LIKE ?');
    valores.push(`%${filtros.numero_patrimonio}%`);
  }

  const where = condicoes.length ? `WHERE ${condicoes.join(' AND ')}` : '';
  const [linhas] = await db.query(`${SELECT_BASE} ${where} ORDER BY a.numero_patrimonio`, valores);

  // filtro por status_atual precisa ser aplicado depois, pois é calculado
  if (filtros.status) {
    return linhas.filter((l) => l.status_atual === filtros.status);
  }
  return linhas;
}

async function buscarPorId(id) {
  const [linhas] = await db.query(`${SELECT_BASE} WHERE a.id = ?`, [id]);
  return linhas[0] || null;
}

async function buscarPorPatrimonio(numero_patrimonio) {
  const [linhas] = await db.query(`${SELECT_BASE} WHERE a.numero_patrimonio = ?`, [numero_patrimonio]);
  return linhas[0] || null;
}

async function buscarPorIds(ids) {
  if (!ids.length) return [];
  const placeholders = ids.map(() => '?').join(',');
  const [linhas] = await db.query(`${SELECT_BASE} WHERE a.id IN (${placeholders})`, ids);
  return linhas;
}

async function criar(dados) {
  const {
    numero_patrimonio, tipo, marca, modelo, numero_serie,
    sala_id, baia_id, observacao,
  } = dados;

  const [resultado] = await db.query(
    `INSERT INTO aparelhos
      (numero_patrimonio, tipo, marca, modelo, numero_serie, sala_id, baia_id, observacao)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [numero_patrimonio, tipo, marca || null, modelo || null, numero_serie || null,
      sala_id, baia_id || null, observacao || null]
  );
  return buscarPorId(resultado.insertId);
}

async function atualizar(id, dados) {
  const {
    tipo, marca, modelo, numero_serie, sala_id, baia_id, status, observacao,
  } = dados;

  await db.query(
    `UPDATE aparelhos SET
       tipo = COALESCE(?, tipo),
       marca = COALESCE(?, marca),
       modelo = COALESCE(?, modelo),
       numero_serie = COALESCE(?, numero_serie),
       sala_id = COALESCE(?, sala_id),
       baia_id = ?,
       status = COALESCE(?, status),
       observacao = COALESCE(?, observacao)
     WHERE id = ?`,
    [tipo, marca, modelo, numero_serie, sala_id,
      baia_id === undefined ? null : baia_id, status, observacao, id]
  );
  return buscarPorId(id);
}

async function abrirChamado(id, numero_chamado) {
  await db.query(
    `UPDATE aparelhos SET chamado_aberto = TRUE, numero_chamado = ?, status = 'Em manutenção' WHERE id = ?`,
    [numero_chamado, id]
  );
  return buscarPorId(id);
}

async function fecharChamado(id) {
  await db.query(
    `UPDATE aparelhos SET chamado_aberto = FALSE, numero_chamado = NULL, status = 'Funcionando' WHERE id = ?`,
    [id]
  );
  return buscarPorId(id);
}

// Nunca deleta fisicamente (haveria perda de histórico de retiradas) —
// marca como Descartado, conforme decidido no planejamento.
async function descartar(id) {
  await db.query(`UPDATE aparelhos SET status = 'Descartado' WHERE id = ?`, [id]);
  return buscarPorId(id);
}

module.exports = {
  listar,
  buscarPorId,
  buscarPorPatrimonio,
  buscarPorIds,
  criar,
  atualizar,
  abrirChamado,
  fecharChamado,
  descartar,
};
