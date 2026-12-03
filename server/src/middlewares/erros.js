const AppError = require("../errors/AppError");
const { responderErro } = require("./formatoV1");

function rotaNaoEncontrada(req, res) {
  responderErro(req, res, 404, "Rota não encontrada");
}

function tratadorDeErros(err, req, res, next) {
  if (err instanceof AppError) {
    return responderErro(req, res, err.status, err.message);
  }
  if (err.type === "entity.parse.failed") {
    return responderErro(req, res, 400, "JSON inválido");
  }
  console.error(err);
  return responderErro(req, res, 500, "Erro interno do servidor");
}

module.exports = { rotaNaoEncontrada, tratadorDeErros };
