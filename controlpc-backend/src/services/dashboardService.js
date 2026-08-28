const db = require('../database/connection');

async function visaoGeral() {
  const [[{ total_aparelhos }]] = await db.query(
    `SELECT COUNT(*) AS total_aparelhos FROM aparelhos WHERE status != 'Descartado'`
  );

  const [[{ em_uso }]] = await db.query(
    `SELECT COUNT(DISTINCT ra.aparelho_id) AS em_uso
     FROM retirada_aparelhos ra
     JOIN retiradas r ON r.id = ra.retirada_id
     WHERE r.status = 'Em aberto'`
  );

  const [[{ em_manutencao }]] = await db.query(
    `SELECT COUNT(*) AS em_manutencao FROM aparelhos WHERE status = 'Em manutenção'`
  );

  const [[{ chamados_abertos }]] = await db.query(
    `SELECT COUNT(*) AS chamados_abertos FROM aparelhos WHERE chamado_aberto = TRUE`
  );

  const [porTipo] = await db.query(
    `SELECT tipo, COUNT(*) AS total FROM aparelhos WHERE status != 'Descartado' GROUP BY tipo`
  );

  const [retiradasAbertas] = await db.query(
    `SELECT COUNT(*) AS total FROM retiradas WHERE status = 'Em aberto'`
  );

  return {
    aparelhos: {
      total: total_aparelhos,
      em_uso,
      em_manutencao,
      disponiveis: total_aparelhos - em_uso - em_manutencao,
    },
    por_tipo: porTipo,
    chamados_abertos,
    retiradas_em_aberto: retiradasAbertas[0].total,
  };
}

module.exports = { visaoGeral };
