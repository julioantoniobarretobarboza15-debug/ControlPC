const aparelhoService = require('../services/aparelhoService');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/aparelhos?tipo=&marca=&modelo=&sala_id=&status=&numero_patrimonio=
const listar = asyncHandler(async (req, res) => {
  res.json(await aparelhoService.listar(req.query));
});

const buscarPorId = asyncHandler(async (req, res) => {
  res.json(await aparelhoService.buscarPorId(req.params.id));
});

const criar = asyncHandler(async (req, res) => {
  res.status(201).json(await aparelhoService.criar(req.body));
});

const atualizar = asyncHandler(async (req, res) => {
  res.json(await aparelhoService.atualizar(req.params.id, req.body));
});

const abrirChamado = asyncHandler(async (req, res) => {
  res.json(await aparelhoService.abrirChamado(req.params.id, req.body));
});

const fecharChamado = asyncHandler(async (req, res) => {
  res.json(await aparelhoService.fecharChamado(req.params.id));
});

const descartar = asyncHandler(async (req, res) => {
  res.json(await aparelhoService.descartar(req.params.id));
});

module.exports = { listar, buscarPorId, criar, atualizar, abrirChamado, fecharChamado, descartar };
