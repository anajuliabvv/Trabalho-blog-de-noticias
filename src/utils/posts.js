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
