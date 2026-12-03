const AppError = require("../errors/AppError");
const { ehIdValido } = require("../utils/ids");

function validarId(nomeDoParametro = "id") {
  return (req, res, next) => {
    if (!ehIdValido(req.params[nomeDoParametro])) {
      return next(new AppError("VALIDACAO", "Id inválido"));
    }
    next();
  };
}

module.exports = validarId;
