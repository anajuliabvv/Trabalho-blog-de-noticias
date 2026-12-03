const app = require("./app");
const { port } = require("./config/env");
const { conectar, desconectar } = require("./config/database");

async function iniciar() {
  await conectar();

  const servidor = app.listen(port, () => {
    console.log(`API do Blog rodando em http://localhost:${port}`);
  });

  async function encerrar() {
    servidor.close();
    await desconectar();
    process.exit(0);
  }
  process.on("SIGINT", encerrar);
  process.on("SIGTERM", encerrar);
}

iniciar().catch((erro) => {
  console.error("Falha ao iniciar a API:", erro.message);
  process.exit(1);
});
