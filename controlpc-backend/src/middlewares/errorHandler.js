// Middleware final: transforma qualquer erro lançado nas rotas
// em uma resposta JSON consistente para o frontend.
function errorHandler(err, req, res, next) {
  if (err.isAppError) {
    return res.status(err.statusCode).json({ erro: err.message });
  }

  // Erros do driver do MySQL — não expor detalhes internos ao usuário final
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ erro: 'Já existe um registro com esses dados.' });
  }

  console.error('Erro inesperado:', err);
  return res.status(500).json({ erro: 'Erro interno no servidor.' });
}

module.exports = errorHandler;
