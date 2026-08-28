const AppError = require('../utils/AppError');

// Uso: router.post('/salas', autenticar, permitir(REQUISITO.CADASTRAR_SALA), controller)
// Precisa rodar DEPOIS do middleware "autenticar" (para ter req.usuario.nivel).
function permitir(nivelMinimo) {
  return (req, res, next) => {
    if (!req.usuario) {
      return next(new AppError('Usuário não autenticado.', 401));
    }

    if (req.usuario.nivel < nivelMinimo) {
      return next(new AppError('Você não tem permissão para executar essa ação.', 403));
    }

    next();
  };
}

module.exports = permitir;
