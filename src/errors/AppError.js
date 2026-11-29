const STATUS_POR_TIPO = {
  VALIDACAO: 400,
  NAO_ENCONTRADO: 404,
  CONFLITO: 409,
  REGRA_NEGOCIO: 422,
};

class AppError extends Error {
  constructor(tipo, mensagem) {
    super(mensagem);
    this.name = "AppError";
    this.tipo = tipo;
    this.status = STATUS_POR_TIPO[tipo] || 500;
  }
}

module.exports = AppError;
