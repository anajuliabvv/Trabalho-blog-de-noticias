const AppError = require("../errors/AppError");
const criacaoModel = require("../models/criacao.model");

const MAX_PALAVRAS = 500;
const MAX_POSTS_POR_DIA = 3;

function contarPalavras(texto) {
  const limpo = String(texto || "").trim();
  return limpo ? limpo.split(/\s+/).length : 0;
}

function hoje() {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "America/Campo_Grande" });
}

function validarLimitePalavras(conteudo) {
  const total = contarPalavras(conteudo);
  if (total > MAX_PALAVRAS) {
    throw new AppError("REGRA_NEGOCIO", `O artigo tem ${total} palavras; o limite é ${MAX_PALAVRAS}`);
  }
}

async function validarLimiteDiario(escritorId) {
  const criadosHoje = await criacaoModel.buscarTodas({ escritorId, dia: hoje() });
  if (criadosHoje.length >= MAX_POSTS_POR_DIA) {
    throw new AppError("REGRA_NEGOCIO", `O escritor já publicou ${MAX_POSTS_POR_DIA} artigos hoje`);
  }
}

async function registrarCriacao(escritorId) {
  await criacaoModel.inserir({ escritorId, dia: hoje() });
}

module.exports = {
  MAX_PALAVRAS,
  MAX_POSTS_POR_DIA,
  contarPalavras,
  hoje,
  validarLimitePalavras,
  validarLimiteDiario,
  registrarCriacao,
};
