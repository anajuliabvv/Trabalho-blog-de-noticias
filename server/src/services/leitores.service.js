const AppError = require("../errors/AppError");
const leitorModel = require("../models/leitor.model");

async function listar() {
  return leitorModel.buscarTodas();
}

async function buscar(id) {
  const leitor = await leitorModel.buscarPorId(id);
  if (!leitor) throw new AppError("NAO_ENCONTRADO", "Leitor não encontrado");
  return leitor;
}

async function criar({ nome, email }) {
  const [existente] = await leitorModel.buscarTodas({ email });
  if (existente) throw new AppError("CONFLITO", "Já existe um leitor com esse email");
  return leitorModel.inserir({ nome: nome.trim(), email });
}

module.exports = { listar, buscar, criar };
