const escritoresService = require("../services/escritores.service");

async function listar(req, res) {
  res.json(await escritoresService.listar());
}

async function buscar(req, res) {
  res.json(await escritoresService.buscar(req.params.id));
}

async function criar(req, res) {
  res.status(201).json(await escritoresService.criar(req.body));
}

async function atualizar(req, res) {
  res.json(await escritoresService.atualizar(req.params.id, req.body));
}

async function excluir(req, res) {
  await escritoresService.excluir(req.params.id);
  res.status(204).send();
}

module.exports = { listar, buscar, criar, atualizar, excluir };
