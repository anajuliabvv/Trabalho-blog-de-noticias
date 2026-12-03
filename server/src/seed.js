const { conectar, desconectar } = require("./config/database");
const escritorModel = require("./models/escritor.model");
const leitorModel = require("./models/leitor.model");
const postModel = require("./models/post.model");
const { contarPalavras } = require("./services/regrasPost");

async function popular() {
  await conectar();

  if ((await escritorModel.buscarTodas()).length > 0) {
    console.log("O banco já tem dados; nada foi inserido.");
    return;
  }

  const ana = await escritorModel.inserir({ nome: "Ana Souza", email: "ana@blog.com" });
  const carlos = await escritorModel.inserir({ nome: "Carlos Lima", email: "carlos@blog.com" });
  await leitorModel.inserir({ nome: "Maria Leitora", email: "maria@leitor.com" });

  const exemplos = [
    { titulo: "Prefeitura anuncia novas ciclovias", escritorId: ana._id, conteudo: "A prefeitura divulgou o plano de ampliação das ciclovias da cidade, com mais de vinte quilômetros de novas faixas previstas para os próximos meses." },
    { titulo: "Feira de tecnologia reúne estudantes", escritorId: carlos._id, conteudo: "Estudantes de escolas técnicas apresentaram projetos de robótica e automação durante a feira realizada no fim de semana." },
  ];

  for (const exemplo of exemplos) {
    const agora = new Date();
    await postModel.inserir({ ...exemplo, palavras: contarPalavras(exemplo.conteudo), criadoEm: agora, atualizadoEm: agora });
  }

  console.log("Dados de exemplo inseridos: 2 escritores, 1 leitor e 2 posts.");
}

popular()
  .catch((erro) => {
    console.error("Falha no seed:", erro.message);
    process.exitCode = 1;
  })
  .finally(desconectar);
