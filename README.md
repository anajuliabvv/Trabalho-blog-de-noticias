# Blog de Notícias

**App que gerencia os posts de um blog de notícias (cadastrar, listar, editar, excluir e buscar) e usa o recurso `/posts` da API Express do Blog (com `/escritores` para escolher o autor).**

Trabalhos práticos de PTAC4 (front-end) e PTAS4 (back-end), IFMS 2026/02, feitos em dupla neste único repositório.

## Autores

- Pedro Otávio Arrais dos Santos (@irrealsant)
- Ana Júlia barbaresco viana (@anajuliabvv)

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
npm start          
npm run seed       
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
npm run dev      
```

Para apontar para outra API, copie `.env.example` para `.env` e ajuste `VITE_API_URL`.

## Testes e build

```bash
npm test         
npm run build    
```

- `src/utils/posts.test.js`: testes de unidade das funções puras (`contarPalavras`, `filtrarPosts`, `validarPost` com `toThrow`, `formatarData` com `toThrow`, `nomeDoEscritor`, `resumir`).
- `src/api.test.js`: testes do helper com `fetch` simulado (envelope, JSON no POST, status 204, mensagens de erro, falha de rede, `AbortError`).
- `src/components/*.test.jsx`: testes de componente com RTL (`CartaoPost`, `FormularioPost`, `ListaPosts` e `BuscaPosts`), sem chamar a API.
## NoSQL vs SQL

Documento real devolvido por `GET /api/v1/posts`:

```json
{
  "_id": "6b0f6cfe68949596f580862b",
  "titulo": "Prefeitura anuncia novas ciclovias",
  "escritorId": "6b0f6cfe68949596f5808628",
  "conteudo": "A prefeitura divulgou o plano de ampliação das ciclovias da cidade, com mais de vinte quilômetros de novas faixas previstas para os próximos meses.",
  "palavras": 24,
  "criadoEm": "2026-12-02T00:57:34.347Z",
  "atualizadoEm": "2026-12-02T00:57:34.347Z"
}
```

No MongoDB, um **documento** é um objeto JSON como o acima, e uma **coleção** é o conjunto de documentos do mesmo tipo (aqui, a coleção `posts`), parecida com uma tabela do SQL, mas sem schema fixo: cada documento pode ter campos diferentes. O MongoDB gera para cada documento um `_id` do tipo ObjectId, uma string de 24 caracteres hexadecimais, enquanto bancos SQL e o JSONPlaceholder usam um `id` numérico inteiro e incremental (1, 2, 3...). Por isso o front usa `post._id` como chave da lista e nas URLs de `PUT` e `DELETE`, e o campo `escritorId` guarda o `_id` do escritor, que faz o papel de uma chave estrangeira, mas sem o banco garantir a relação: quem confere isso é o service da API.
## Estrutura do front

```
src/
  api.js                      helper de API (único lugar com fetch)
  utils/posts.js              funções puras (busca, validação, formatação)
  components/                 BuscaPosts, CartaoPost, FormularioPost, ListaPosts
  App.jsx                     estados, efeitos e fluxos de CRUD
  App.css
docs/                         capturas de tela
```

## Onde cada requisito está

| Requisito | Onde |
|---|---|
| RF01 listar, estados e `AbortController` | `App.jsx` (`useEffect`), `ListaPosts.jsx` |
| RF02 cadastrar | `FormularioPost.jsx` + `salvarPost` em `App.jsx` |
| RF03 editar com cancelar | `postEmEdicao` em `App.jsx`, `FormularioPost.jsx` |
| RF04 excluir | `excluir` em `App.jsx` |
| RF05 busca no cliente | `filtrarPosts` em `utils/posts.js`, `BuscaPosts.jsx` |
| RF06 validação sem chamar a API | `validarPost` em `utils/posts.js`, usada em `FormularioPost.jsx` |
| RF07 helper de API | `src/api.js` |
| RF08 / RF09 testes | arquivos `*.test.js` e `*.test.jsx` |
| RF10 NoSQL vs SQL | seção acima |

## Capturas de tela

Lista de posts com a busca:

![Lista de posts com busca](docs/tela-lista.png)

Formulário no modo edição:

![Formulário em modo edição](docs/tela-formulario.png)

Estado de erro quando a API está parada:

![Estado de erro com botão Tentar novamente](docs/tela-erro.png)
