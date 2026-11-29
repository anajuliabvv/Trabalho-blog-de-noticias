const AppError = require("../errors/AppError");

function validarLeitor(req, res, next) {
  const { nome, email } = req.body || {};
  const nomeValido = typeof nome === "string" && nome.trim();
  const emailValido = typeof email === "string" && email.includes("@");
  if (!nomeValido || !emailValido) {
    return next(new AppError("VALIDACAO", 'Campos "nome" e "email" válidos são obrigatórios'));
  }
  next();
}

module.exports = validarLeitor;
