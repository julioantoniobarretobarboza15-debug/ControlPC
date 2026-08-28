const salaModel = require('../models/salaModel');
const baiaModel = require('../models/baiaModel');
const AppError = require('../utils/AppError');

async function listar() {
  return salaModel.listar();
}

async function buscarPorId(id) {
  const sala = await salaModel.buscarPorId(id);
  if (!sala) throw new AppError('Sala não encontrada.', 404);
  const baias = await baiaModel.listarPorSala(id);
  return { ...sala, baias };
}

async function criar(dados) {
  if (!dados.nome) throw new AppError('Informe o nome da sala.', 400);
  return salaModel.criar(dados);
}

async function atualizar(id, dados) {
  await buscarPorId(id); // garante que existe
  return salaModel.atualizar(id, dados);
}

async function desativar(id) {
  await buscarPorId(id);
  await salaModel.desativar(id);
  return { mensagem: 'Sala desativada.' };
}

async function criarBaia(salaId, { numero, status }) {
  await buscarPorId(salaId);
  if (!numero) throw new AppError('Informe o número da baia.', 400);
  return baiaModel.criar({ numero, sala_id: salaId, status });
}

module.exports = { listar, buscarPorId, criar, atualizar, desativar, criarBaia };
