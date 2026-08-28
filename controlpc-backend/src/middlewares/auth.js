const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

// Garante que a requisição tem um token válido.
// Preenche req.usuario = { id, nome, cargo, nivel }
function autenticar(req, res, next) {
  const cabecalho = req.headers.authorization;

  if (!cabecalho || !cabecalho.startsWith('Bearer ')) {
    return next(new AppError('Token não informado. Faça login novamente.', 401));
  }

  const token = cabecalho.split(' ')[1];

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = payload;
    next();
  } catch (err) {
    return next(new AppError('Sessão expirada ou token inválido. Faça login novamente.', 401));
  }
}

module.exports = autenticar;
