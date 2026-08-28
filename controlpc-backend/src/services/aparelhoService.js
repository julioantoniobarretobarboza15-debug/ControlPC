const aparelhoModel = require('../models/aparelhoModel');
const salaModel = require('../models/salaModel');
const AppError = require('../utils/AppError');

async function listar(filtros) {
  return aparelhoModel.listar(filtros);
}

async function buscarPorId(id) {
  const aparelho = await aparelhoModel.buscarPorId(id);
  if (!aparelho) throw new AppError('Aparelho não encontrado.', 404);
  return aparelho;
}

async function criar(dados) {
  const { numero_patrimonio, tipo, sala_id } = dados;
  if (!numero_patrimonio || !tipo || !sala_id) {
    throw new AppError('Informe número de patrimônio, tipo e sala.', 400);
  }

  const sala = await salaModel.buscarPorId(sala_id);
  if (!sala) throw new AppError('Sala informada não existe.', 400);

  if (await aparelhoModel.buscarPorPatrimonio(numero_patrimonio)) {
    throw new AppError('Já existe um aparelho com esse número de patrimônio.', 409);
  }

  return aparelhoModel.criar(dados);
}

async function atualizar(id, dados) {
  await buscarPorId(id);
  return aparelhoModel.atualizar(id, dados);
}

async function abrirChamado(id, { numero_chamado }) {
  const aparelho = await buscarPorId(id);
  if (aparelho.chamado_aberto) {
    throw new AppError('Já existe um chamado aberto para este aparelho.', 409);
  }
  return aparelhoModel.abrirChamado(id, numero_chamado || null);
}

async function fecharChamado(id) {
  await buscarPorId(id);
  return aparelhoModel.fecharChamado(id);
}

// "Excluir" = descartar (soft delete). Nunca some do banco, pois
// retiradas antigas continuam referenciando o aparelho.
async function descartar(id) {
  const aparelho = await buscarPorId(id);
  if (aparelho.status_atual === 'Em uso') {
    throw new AppError('Não é possível descartar um aparelho que está em uso. Registre a devolução primeiro.', 409);
  }
  return aparelhoModel.descartar(id);
}

module.exports = { listar, buscarPorId, criar, atualizar, abrirChamado, fecharChamado, descartar };
