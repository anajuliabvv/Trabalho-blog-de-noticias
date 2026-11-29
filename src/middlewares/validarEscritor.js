const AppError = require("../errors/AppError");

function validarEscritor(req, res, next) {
  const { nome, email } = req.body || {};
  if (!nome || typeof nome !== "string" || !nome.trim()) {
    return next(new AppError("VALIDACAO", 'Campo "nome" é obrigatório'));
  }
  if (!email || typeof email !== "string" || !email.includes("@")) {
    return next(new AppError("VALIDACAO", 'Campo "email" inválido'));
  }
  next();
}

module.exports = validarEscritor;
