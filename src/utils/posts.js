export const MAX_PALAVRAS = 500;

export function contarPalavras(texto) {
  const limpo = String(texto ?? "").trim();
  return limpo ? limpo.split(/\s+/).length : 0;
}

export function filtrarPosts(lista, termo) {
  const busca = String(termo ?? "").trim().toLowerCase();
  if (!busca) return lista;
  return lista.filter((post) => post.titulo.toLowerCase().includes(busca));
}

export function validarPost(dados, { exigirEscritor = true } = {}) {
  if (!String(dados.titulo ?? "").trim()) {
    throw new Error("O título é obrigatório.");
  }
  if (!String(dados.conteudo ?? "").trim()) {
    throw new Error("O conteúdo é obrigatório.");
  }
  if (exigirEscritor && !dados.escritorId) {
    throw new Error("Escolha o escritor do post.");
  }
  const total = contarPalavras(dados.conteudo);
  if (total > MAX_PALAVRAS) {
    throw new Error(`O conteúdo tem ${total} palavras; o limite é ${MAX_PALAVRAS}.`);
  }
  return true;
}

export function formatarData(valor) {
  const d = new Date(valor);
  if (Number.isNaN(d.getTime())) {
    throw new Error("Data inválida");
  }
  const dia = String(d.getDate()).padStart(2, "0");
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  return `${dia}/${mes}/${d.getFullYear()}`;
}

export function nomeDoEscritor(escritores, id) {
  const escritor = escritores.find((e) => String(e._id) === String(id));
  return escritor ? escritor.nome : "Escritor desconhecido";
}

export function resumir(texto, limite = 220) {
  const limpo = String(texto ?? "").trim();
  if (limpo.length <= limite) return limpo;
  return `${limpo.slice(0, limite).trimEnd()}…`;
}
