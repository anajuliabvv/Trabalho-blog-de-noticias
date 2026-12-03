# API do Blog

API REST em JavaScript com Express.js e MongoDB para um blog de notícias com escritores, leitores e posts. Ela é o back-end do trabalho de PTAS4 e é consumida pelo front-end (PTAC4) que fica na raiz deste repositório. O código segue o padrão **MVC adaptado a APIs**: `routes → controllers → services → models`.

## Como rodar

Requisitos: Node.js 20.19 ou superior e Docker (para o MongoDB).

```bash
cd server               # a API fica na pasta server/ do repositório
cp .env.example .env       # credenciais do MongoDB (o .env não vai para o Git)
npm install
npm start                  # sobe o MongoDB sozinho (docker) e inicia a API em http://localhost:3000
npm run seed               # opcional: 2 escritores, 1 leitor e 2 posts de exemplo
```

Confira antes que o Docker está funcionando: `docker --version`.

Scripts:

| Script | O que faz |
|---|---|
| `npm start` / `npm run dev` | Sobem o container do MongoDB automaticamente (`prestart` e `predev`) e iniciam a API (`dev` reinicia ao salvar) |
| `npm run seed` | Sobe o MongoDB se preciso e insere os dados de exemplo |
| `npm run db:up` / `db:down` / `db:logs` | Sobem, param e mostram o log do container do MongoDB |
| `npm run start:semdocker` | Inicia só a API (para usar um MongoDB que já esteja rodando, como o Atlas) |

Para testar as rotas, abra o arquivo `requests.http` com a extensão REST Client do VS Code.

## Arquitetura (MVC)

| Camada | Pasta | Responsabilidade | Não faz |
|---|---|---|---|
| Routes | `src/routes` | Liga método + URL aos middlewares e ao controller | Regra de negócio |
| Controllers | `src/controllers` | Lê `req`, chama o service e monta a resposta (status e JSON) | Acessar o banco |
| Services | `src/services` | Regras de negócio e validação de domínio | Conhecer `req` e `res` |
| Models | `src/models` | Acesso às coleções do MongoDB (`inserir`, `buscarTodas`, `buscarPorId`, `atualizar`, `remover`) | Regra de negócio |

```
src/
  server.js              conecta ao MongoDB e dá o listen
  app.js                 monta middlewares e rotas
  seed.js                dados de exemplo
  config/                env.js (dotenv) e database.js (MongoClient)
  errors/AppError.js     erros de domínio (VALIDACAO, NAO_ENCONTRADO, CONFLITO, REGRA_NEGOCIO)
  middlewares/           logger, cors, formatoV1, validarId, validarEscritor, validarLeitor, validarPost, erros
  routes/                index.js, escritores.routes.js, leitores.routes.js, posts.routes.js
  controllers/           um por recurso
  services/              escritores, leitores, posts e regrasPost.js
  models/                escritor, leitor, post, leitura, criacao
  utils/ids.js           validação e conversão de ObjectId
public/                  página de teste (HTML, CSS e JS puros)
```

Middlewares usados: `express.json()`, `logger` e `cors` (globais), `formatoV1` (só em `/api/v1`), `validarId` e os validadores de corpo (por rota, em array, como em `router.put("/:id", [validarId(), validarEscritor], ...)`), `rotaNaoEncontrada` e `tratadorDeErros` (últimos da pilha).

## Banco de dados

Banco `blog_noticias` (variável `MONGO_DB`) com as coleções `escritores`, `leitores`, `posts`, `leituras` e `criacoes`. Cada documento tem `_id` (ObjectId, devolvido como string de 24 caracteres hexadecimais). `escritorId`, `postId` e `leitorId` guardam o `_id` do documento relacionado.  O e-mail único de escritores e leitores é conferido no service.

## Entidades

- **Escritor**: `_id`, `nome`, `email`
- **Leitor**: `_id`, `nome`, `email`
- **Post**: `_id`, `titulo`, `conteudo`, `escritorId`, `palavras`, `criadoEm`, `atualizadoEm`
- **Leitura**: `_id`, `postId`, `leitorId`, `data`

## Regras de negócio

1. Cada escritor pode publicar no máximo **3 artigos por dia**. Excluir um artigo não libera vaga (coleção `criacoes`).
2. Cada artigo pode ter no máximo **500 palavras** (validado ao criar e ao editar).

Violações retornam `422`.

## Endpoints

As rotas existem em **`/api/v1`** (usada pelo front React) e também sem prefixo (usada pela página de `public/`).

### Escritores
| Método | Rota | Descrição |
|---|---|---|
| GET | /escritores | Lista escritores |
| GET | /escritores/:id | Busca um escritor |
| POST | /escritores | Cria (`nome`, `email`) |
| PUT | /escritores/:id | Atualiza (`nome`, `email`) |
| DELETE | /escritores/:id | Exclui (bloqueado se tiver posts) |

### Leitores
| Método | Rota | Descrição |
|---|---|---|
| GET | /leitores | Lista leitores |
| GET | /leitores/:id | Busca um leitor |
| POST | /leitores | Cria (`nome`, `email`) |

### Posts
| Método | Rota | Descrição |
|---|---|---|
| GET | /posts | Lista posts. Filtros: `?q=termo&escritorId=<_id>` |
| GET | /posts/:id | Busca um post |
| POST | /posts | Publica (`titulo`, `conteudo`, `escritorId`) |
| PUT | /posts/:id | Edita (`titulo`, `conteudo`) |
| DELETE | /posts/:id | Exclui (e apaga as leituras dele) |
| POST | /posts/:id/leituras | Registra leitura (`leitorId`) |
| GET | /posts/:id/leituras | Lista leituras do post |

## Contrato da API v1

- Listas: `{ "data": [...], "meta": { "total": 2 } }`
- Erros: `{ "type": "not_found", "message": "Post não encontrado" }`

| Status | `type` |
|---|---|
| 400 | `validation_error` |
| 404 | `not_found` |
| 409 | `conflict` |
| 422 | `business_rule_error` |
| 500 | `internal_error` |

Sem o prefixo `/api/v1`, listas são arrays puros e erros vêm como `{ "erro": "mensagem" }`.

CORS liberado para `http://localhost:5173` (mude com `CORS_ORIGINS` no `.env`).

## Autores

- Pedro Otávio Arrais dos Santos (@irrealsant)
- @anajuliabvv
