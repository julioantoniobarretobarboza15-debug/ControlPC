// Erro previsível (regra de negócio, validação, permissão, etc.)
// O errorHandler sabe transformar isso na resposta HTTP correta.
class AppError extends Error {
  constructor(mensagem, statusCode = 400) {
    super(mensagem);
    this.statusCode = statusCode;
    this.isAppError = true;
  }
}

module.exports = AppError;
