const { getDb } = require("../config/database");
const { paraObjectId, converterIds } = require("../utils/ids");

const colecao = () => getDb().collection("escritores");

async function inserir(dados) {
  const documento = converterIds(dados);
  const resultado = await colecao().insertOne(documento);
  return { _id: resultado.insertedId, ...documento };
}

function buscarTodas(filtro = {}) {
  return colecao().find(converterIds(filtro)).sort({ _id: 1 }).toArray();
}

function buscarPorId(id) {
  return colecao().findOne({ _id: paraObjectId(id) });
}

function atualizar(id, dados) {
  return colecao().findOneAndUpdate(
    { _id: paraObjectId(id) },
    { $set: converterIds(dados) },
    { returnDocument: "after" }
  );
}

async function remover(id) {
  const resultado = await colecao().deleteOne({ _id: paraObjectId(id) });
  return resultado.deletedCount > 0;
}

module.exports = { inserir, buscarTodas, buscarPorId, atualizar, remover };
