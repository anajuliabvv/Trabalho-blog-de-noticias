const express = require("express");
const path = require("path");
const logger = require("./middlewares/logger");
const cors = require("./middlewares/cors");
const { formatoV1 } = require("./middlewares/formatoV1");
const { rotaNaoEncontrada, tratadorDeErros } = require("./middlewares/erros");
const routes = require("./routes");

const app = express();

app.use(logger);
app.use(cors);
app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "public")));

app.get("/", (req, res) => res.json({ mensagem: "API do Blog no ar" }));

app.use("/api/v1", formatoV1, routes);
app.use(routes);

app.use(rotaNaoEncontrada);
app.use(tratadorDeErros);

module.exports = app;
