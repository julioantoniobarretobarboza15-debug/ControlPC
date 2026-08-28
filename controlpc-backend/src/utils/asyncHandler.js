// Encapsula uma rota async, encaminhando qualquer erro para o
// middleware de tratamento de erros em vez de precisar de try/catch
// em cada controller.
module.exports = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
