const AppError = require("../errors/AppError");
const postModel = require("../models/post.model");
const leituraModel = require("../models/leitura.model");
const escritorModel = require("../models/escritor.model");
const leitorModel = require("../models/leitor.model");
const regras = require("./regrasPost");

async function listar({ q, escritorId } = {}) {
  const filtro = escritorId ? { escritorId } : {};
  const posts = await postModel.buscarTodas(filtro);

  if (!q) return posts;
  const termo = String(q).toLowerCase();
  return posts.filter(
    (post) => post.titulo.toLowerCase().includes(termo) || post.conteudo.toLowerCase().includes(termo)
  );
}

async function buscar(id) {
  const post = await postModel.buscarPorId(id);
  if (!post) throw new AppError("NAO_ENCONTRADO", "Post não encontrado");
  return post;
}

async function criar({ titulo, conteudo, escritorId }) {
  if (!(await escritorModel.buscarPorId(escritorId))) {
    throw new AppError("NAO_ENCONTRADO", "Escritor não encontrado");
  }
  regras.validarLimitePalavras(conteudo);
  await regras.validarLimiteDiario(escritorId);

  const agora = new Date();
  const post = await postModel.inserir({
    titulo,
    conteudo,
    escritorId,
    palavras: regras.contarPalavras(conteudo),
    criadoEm: agora,
    atualizadoEm: agora,
  });
  await regras.registrarCriacao(escritorId);
  return post;
}

async function atualizar(id, { titulo, conteudo }) {
  await buscar(id);
  regras.validarLimitePalavras(conteudo);
  return postModel.atualizar(id, {
    titulo,
    conteudo,
    palavras: regras.contarPalavras(conteudo),
    atualizadoEm: new Date(),
  });
}

async function excluir(id) {
  await buscar(id);
  await postModel.remover(id);
  const leituras = await leituraModel.buscarTodas({ postId: id });
  for (const leitura of leituras) {
    await leituraModel.remover(leitura._id);
  }
}

async function registrarLeitura(postId, leitorId) {
  await buscar(postId);
  if (!(await leitorModel.buscarPorId(leitorId))) {
    throw new AppError("NAO_ENCONTRADO", "Leitor não encontrado");
  }
  return leituraModel.inserir({ postId, leitorId, data: new Date() });
}

async function listarLeituras(postId) {
  await buscar(postId);
  return leituraModel.buscarTodas({ postId });
}

module.exports = { listar, buscar, criar, atualizar, excluir, registrarLeitura, listarLeituras };
