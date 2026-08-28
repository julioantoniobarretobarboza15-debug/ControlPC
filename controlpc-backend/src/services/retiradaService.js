const retiradaModel = require('../models/retiradaModel');
const aparelhoModel = require('../models/aparelhoModel');
const AppError = require('../utils/AppError');

async function buscarPorId(id) {
  const retirada = await retiradaModel.buscarPorId(id);
  if (!retirada) throw new AppError('Retirada não encontrada.', 404);
  return retirada;
}

async function pesquisar(filtros) {
  return retiradaModel.pesquisar(filtros);
}

// Passo 2/3 do fluxo de retirada: seleciona os aparelhos (por id
// ou por faixa "de/até") e confirma o lote inteiro em uma transação.
async function registrarRetirada({ responsavel_professor, aluno_lider, observacao, aparelho_ids }, usuarioLogado) {
  if (!responsavel_professor) {
    throw new AppError('Informe o professor responsável.', 400);
  }
  if (!Array.isArray(aparelho_ids) || aparelho_ids.length === 0) {
    throw new AppError('Selecione ao menos um aparelho para a retirada.', 400);
  }

  const aparelhos = await aparelhoModel.buscarPorIds(aparelho_ids);

  if (aparelhos.length !== aparelho_ids.length) {
    throw new AppError('Um ou mais aparelhos selecionados não foram encontrados.', 400);
  }

  const indisponiveis = aparelhos.filter((a) => a.status_atual !== 'Funcionando');
  if (indisponiveis.length > 0) {
    const lista = indisponiveis.map((a) => `${a.numero_patrimonio} (${a.status_atual})`).join(', ');
    throw new AppError(`Os seguintes aparelhos não estão disponíveis para retirada: ${lista}.`, 409);
  }

  const retiradaId = await retiradaModel.criarEmLote({
    responsavel_professor,
    aluno_lider,
    observacao,
    usuario_id: usuarioLogado.id,
    aparelho_ids,
  });

  return buscarPorId(retiradaId);
}

// Devolução do lote inteiro (como no fluxo "DEVOLVER TODOS" do wireframe)
async function registrarDevolucao(id) {
  const retirada = await buscarPorId(id);

  if (retirada.status !== 'Em aberto') {
    throw new AppError('Esta retirada já foi devolvida.', 409);
  }

  return retiradaModel.registrarDevolucao(id);
}

module.exports = { buscarPorId, pesquisar, registrarRetirada, registrarDevolucao };
