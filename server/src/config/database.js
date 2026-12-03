const { MongoClient } = require("mongodb");
const { mongoUri, dbName } = require("./env");

const client = new MongoClient(mongoUri);
let db = null;

async function conectar() {
  if (db) return db;
  await client.connect();
  db = client.db(dbName);
  return db;
}

function getDb() {
  if (!db) throw new Error("Banco não conectado: chame conectar() antes de usar os models.");
  return db;
}

async function desconectar() {
  await client.close();
  db = null;
}

module.exports = { conectar, getDb, desconectar };
