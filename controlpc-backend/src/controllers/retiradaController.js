const retiradaService = require('../services/retiradaService');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/retiradas?professor=&aluno_lider=&id=&data=&status=
const pesquisar = asyncHandler(async (req, res) => {
  res.json(await retiradaService.pesquisar(req.query));
});

const buscarPorId = asyncHandler(async (req, res) => {
  res.json(await retiradaService.buscarPorId(req.params.id));
});

// POST /api/retiradas  — passo 3 do fluxo (confirmar retirada em lote)
const criar = asyncHandler(async (req, res) => {
  const retirada = await retiradaService.registrarRetirada(req.body, req.usuario);
  res.status(201).json(retirada);
});

// POST /api/retiradas/:id/devolucao — botão "DEVOLVER TODOS"
const devolver = asyncHandler(async (req, res) => {
  res.json(await retiradaService.registrarDevolucao(req.params.id));
});

module.exports = { pesquisar, buscarPorId, criar, devolver };
