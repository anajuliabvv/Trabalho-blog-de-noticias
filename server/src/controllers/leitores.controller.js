const leitoresService = require("../services/leitores.service");

async function listar(req, res) {
  res.json(await leitoresService.listar());
}

async function buscar(req, res) {
  res.json(await leitoresService.buscar(req.params.id));
}

async function criar(req, res) {
  res.status(201).json(await leitoresService.criar(req.body));
}

module.exports = { listar, buscar, criar };
