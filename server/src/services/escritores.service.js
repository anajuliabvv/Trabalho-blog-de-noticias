const AppError = require("../errors/AppError");
const escritorModel = require("../models/escritor.model");
const postModel = require("../models/post.model");

async function listar() {
  return escritorModel.buscarTodas();
}

async function buscar(id) {
  const escritor = await escritorModel.buscarPorId(id);
  if (!escritor) throw new AppError("NAO_ENCONTRADO", "Escritor não encontrado");
  return escritor;
}

async function criar({ nome, email }) {
  const [existente] = await escritorModel.buscarTodas({ email });
  if (existente) throw new AppError("CONFLITO", "Já existe um escritor com esse email");
  return escritorModel.inserir({ nome: nome.trim(), email });
}

async function atualizar(id, { nome, email }) {
  const atual = await buscar(id);
  const [outro] = await escritorModel.buscarTodas({ email });
  if (outro && String(outro._id) !== String(atual._id)) {
    throw new AppError("CONFLITO", "Já existe um escritor com esse email");
  }
  return escritorModel.atualizar(id, { nome: nome.trim(), email });
}

async function excluir(id) {
  await buscar(id);
  const posts = await postModel.buscarTodas({ escritorId: id });
  if (posts.length > 0) {
    throw new AppError("CONFLITO", "Escritor possui posts; exclua os posts antes");
  }
  await escritorModel.remover(id);
}

module.exports = { listar, buscar, criar, atualizar, excluir };
