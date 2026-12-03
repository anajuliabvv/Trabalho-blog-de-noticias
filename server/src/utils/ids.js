const { ObjectId } = require("mongodb");

function ehIdValido(valor) {
  return typeof valor === "string" && /^[0-9a-fA-F]{24}$/.test(valor);
}

function paraObjectId(valor) {
  return new ObjectId(String(valor));
}

// Converte para ObjectId os campos terminados em "Id" (escritorId, postId...) que forem ids válidos.
function converterIds(objeto) {
  const copia = { ...objeto };
  for (const chave of Object.keys(copia)) {
    if (chave.endsWith("Id") && ehIdValido(copia[chave])) {
      copia[chave] = paraObjectId(copia[chave]);
    }
  }
  return copia;
}

module.exports = { ehIdValido, paraObjectId, converterIds };
