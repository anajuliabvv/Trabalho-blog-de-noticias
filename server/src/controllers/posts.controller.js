const postsService = require("../services/posts.service");

async function listar(req, res) {
  res.json(await postsService.listar(req.query));
}

async function buscar(req, res) {
  res.json(await postsService.buscar(req.params.id));
}

async function criar(req, res) {
  res.status(201).json(await postsService.criar(req.body));
}

async function atualizar(req, res) {
  res.json(await postsService.atualizar(req.params.id, req.body));
}

async function excluir(req, res) {
  await postsService.excluir(req.params.id);
  res.status(204).send();
}

async function registrarLeitura(req, res) {
  res.status(201).json(await postsService.registrarLeitura(req.params.id, req.body.leitorId));
}

async function listarLeituras(req, res) {
  res.json(await postsService.listarLeituras(req.params.id));
}

module.exports = { listar, buscar, criar, atualizar, excluir, registrarLeitura, listarLeituras };
