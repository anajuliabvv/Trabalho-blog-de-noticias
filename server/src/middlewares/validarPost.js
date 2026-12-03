const AppError = require("../errors/AppError");
const { ehIdValido } = require("../utils/ids");

function textoPreenchido(valor) {
  return typeof valor === "string" && valor.trim().length > 0;
}

function validarCriacaoPost(req, res, next) {
  const { titulo, conteudo, escritorId } = req.body || {};
  if (!textoPreenchido(titulo) || !textoPreenchido(conteudo) || !escritorId) {
    return next(new AppError("VALIDACAO", 'Campos "titulo", "conteudo" e "escritorId" são obrigatórios'));
  }
  if (!ehIdValido(String(escritorId))) {
    return next(new AppError("VALIDACAO", 'Campo "escritorId" inválido'));
  }
  next();
}

function validarEdicaoPost(req, res, next) {
  const { titulo, conteudo } = req.body || {};
  if (!textoPreenchido(titulo) || !textoPreenchido(conteudo)) {
    return next(new AppError("VALIDACAO", 'Campos "titulo" e "conteudo" são obrigatórios'));
  }
  next();
}

function validarLeitura(req, res, next) {
  const { leitorId } = req.body || {};
  if (!leitorId || !ehIdValido(String(leitorId))) {
    return next(new AppError("VALIDACAO", 'Campo "leitorId" inválido'));
  }
  next();
}

module.exports = { validarCriacaoPost, validarEdicaoPost, validarLeitura };
