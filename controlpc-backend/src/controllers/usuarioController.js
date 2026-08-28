const usuarioService = require('../services/usuarioService');
const asyncHandler = require('../utils/asyncHandler');

const listar = asyncHandler(async (req, res) => {
  res.json(await usuarioService.listar());
});

const buscarPorId = asyncHandler(async (req, res) => {
  res.json(await usuarioService.buscarPorId(req.params.id));
});

const criar = asyncHandler(async (req, res) => {
  const usuario = await usuarioService.criar(req.body, req.usuario);
  res.status(201).json(usuario);
});

const atualizar = asyncHandler(async (req, res) => {
  const usuario = await usuarioService.atualizar(req.params.id, req.body, req.usuario);
  res.json(usuario);
});

const desativar = asyncHandler(async (req, res) => {
  res.json(await usuarioService.desativar(req.params.id, req.usuario));
});

module.exports = { listar, buscarPorId, criar, atualizar, desativar };
