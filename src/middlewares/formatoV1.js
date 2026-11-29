const TIPOS_POR_STATUS = {
  400: "validation_error",
  404: "not_found",
  409: "conflict",
  422: "business_rule_error",
};

function tipoDoErro(status) {
  if (TIPOS_POR_STATUS[status]) return TIPOS_POR_STATUS[status];
  return status >= 500 ? "internal_error" : "error";
}

function ehRotaV1(req) {
  return req.originalUrl.startsWith("/api/v1");
}

function responderErro(req, res, status, mensagem) {
  if (ehRotaV1(req)) {
    return res.status(status).json({ type: tipoDoErro(status), message: mensagem });
  }
  return res.status(status).json({ erro: mensagem });
}

function formatoV1(req, res, next) {
  const jsonOriginal = res.json.bind(res);

  res.json = (corpo) => {
    if (Array.isArray(corpo)) {
      return jsonOriginal({ data: corpo, meta: { total: corpo.length } });
    }
    return jsonOriginal(corpo);
  };

  next();
}

module.exports = { formatoV1, responderErro };
