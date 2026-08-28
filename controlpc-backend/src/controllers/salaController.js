const salaService = require('../services/salaService');
const asyncHandler = require('../utils/asyncHandler');

const listar = asyncHandler(async (req, res) => {
  res.json(await salaService.listar());
});

const buscarPorId = asyncHandler(async (req, res) => {
  res.json(await salaService.buscarPorId(req.params.id));
});

const criar = asyncHandler(async (req, res) => {
  res.status(201).json(await salaService.criar(req.body));
});

const atualizar = asyncHandler(async (req, res) => {
  res.json(await salaService.atualizar(req.params.id, req.body));
});

const desativar = asyncHandler(async (req, res) => {
  res.json(await salaService.desativar(req.params.id));
});

const criarBaia = asyncHandler(async (req, res) => {
  res.status(201).json(await salaService.criarBaia(req.params.id, req.body));
});

module.exports = { listar, buscarPorId, criar, atualizar, desativar, criarBaia };
