# Blog de Notícias

**App que gerencia os posts de um blog de notícias (cadastrar, listar, editar, excluir e buscar) e usa o recurso `/posts` da API Express do Blog (com `/escritores` para escolher o autor).**

Trabalhos práticos de PTAC4 (front-end) e PTAS4 (back-end), IFMS 2026/02, feitos em dupla neste único repositório.

## Autores

- Pedro Otávio Arrais dos Santos (@irrealsant)
- @anajuliabvv

## Estrutura do repositório

| Pasta | O que é |
|---|---|
| raiz | Front-end em Vite + React 18 (PTAC4) |
| `server/` | API em Express + MongoDB, no padrão MVC (PTAS4), documentada em `server/README.md` |

## API usada

**Opção A: API Express do Blog (PTAS4), que está na pasta `server/` deste repositório.**

- Base URL: `http://localhost:3000/api/v1`
- Rotas em `/api/v1`, listas no envelope `{ data, meta }`, erros em `{ type, message }` e CORS liberado para `http://localhost:5173`.

Como rodar a API (precisa de Node.js 20.19+ e Docker):

```bash
cd server
cp .env.example .env
npm install
npm start          # sobe o MongoDB em Docker sozinho e inicia a API em http://localhost:3000
npm run seed       # em outro terminal: 2 escritores, 1 leitor e 2 posts de exemplo
```

Os dados ficam no MongoDB (volume do Docker) e continuam depois de reiniciar a API. Todo post pertence a um escritor, então é preciso ter pelo menos um escritor (o `npm run seed` cria dois).

### Campos e rotas

| Campo do post | Tipo | Observação |
|---|---|---|
| `_id` | texto (ObjectId, 24 hex) | gerado pelo MongoDB |
| `titulo` | texto | obrigatório |
| `conteudo` | texto | obrigatório, no máximo 500 palavras |
| `escritorId` | texto (`_id` do escritor) | obrigatório ao criar; não muda na edição |
| `palavras` | número | calculado pela API |
| `criadoEm` / `atualizadoEm` | data ISO | calculados pela API |

| Ação do app | Requisição |
|---|---|
| Listar posts (RF01) | `GET /api/v1/posts` → `{ data, meta }` |
| Listar escritores (select do formulário) | `GET /api/v1/escritores` → `{ data, meta }` |
| Cadastrar (RF02) | `POST /api/v1/posts` com `titulo`, `conteudo`, `escritorId` → `201` |
| Editar (RF03) | `PUT /api/v1/posts/:id` com `titulo`, `conteudo` → `200` |
| Excluir (RF04) | `DELETE /api/v1/posts/:id` → `204` |

Erros de regra de negócio vêm com status `422` (artigo com mais de 500 palavras ou escritor com 3 artigos no dia) e a mensagem aparece no formulário.

## Como rodar o cliente

Requisitos: Node.js 18 ou superior e a API rodando (acima).

```bash
npm install
npm run dev      # http://localhost:5173
```

Para apontar para outra API, copie `.env.example` para `.env` e ajuste `VITE_API_URL`.

## Testes e build

```bash
npm test         # Vitest + React Testing Library (todos verdes)
npm run build    # gera a pasta dist/
```

- `src/utils/posts.test.js`: testes de unidade das funções puras (`contarPalavras`, `filtrarPosts`, `validarPost` com `toThrow`, `formatarData` com `toThrow`, `nomeDoEscritor`, `resumir`).
- `src/api.test.js`: testes do helper com `fetch` simulado (envelope, JSON no POST, status 204, mensagens de erro, falha de rede, `AbortError`).
- `src/components/*.test.jsx`: testes de componente com RTL (`CartaoPost`, `FormularioPost`, `ListaPosts` e `BuscaPosts`), sem chamar a API.
