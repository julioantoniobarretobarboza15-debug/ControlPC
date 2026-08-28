const authService = require('../services/authService');
const asyncHandler = require('../utils/asyncHandler');

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { usuario, senha, email } = req.body;
  // aceita tanto "email" quanto "usuario" vindo do formulário de login
  const resultado = await authService.login({ email: email || usuario, senha });
  res.json(resultado);
});

// POST /api/auth/register  (tela "Cadastre-se")
const registrar = asyncHandler(async (req, res) => {
  const resultado = await authService.registrar(req.body);
  res.status(201).json(resultado);
});

module.exports = { login, registrar };
