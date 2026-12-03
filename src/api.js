const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api/v1";

export class ApiError extends Error {
  constructor(status, statusText, message) {
    super(message || `${status} ${statusText}`);
    this.name = "ApiError";
    this.status = status;
    this.statusText = statusText;
  }
}

export function mensagemPorStatus(status) {
  if (status === 400) return "Dados inválidos. Confira os campos e tente de novo.";
  if (status === 404) return "Item não encontrado.";
  if (status === 409) return "Já existe um item com esses dados.";
  if (status === 422) return "A regra de negócio não permitiu esta operação.";
  if (status >= 500) return "Erro no servidor. Tente de novo em instantes.";
  return `Erro inesperado (HTTP ${status}).`;
}

async function lerMensagemDoCorpo(resp) {
  try {
    const corpo = await resp.json();
    return typeof corpo?.message === "string" ? corpo.message : null;
  } catch {
    return null;
  }
}

async function requisicao(caminho, opcoes = {}) {
  const { signal, body, ...resto } = opcoes;
  const url = `${BASE_URL}${caminho}`;

  const configuracoes = {
    headers: { "Content-Type": "application/json" },
    ...resto,
    ...(signal ? { signal } : {}),
  };

  if (body !== undefined) {
    configuracoes.body = JSON.stringify(body);
  }

  let resp;
  try {
    resp = await fetch(url, configuracoes);
  } catch (e) {
    if (e.name === "AbortError") throw e;
    throw new ApiError(0, "Falha de rede", `Não foi possível conectar à API (${BASE_URL}). Ela está rodando?`);
  }

  if (!resp.ok) {
    const mensagemDaApi = await lerMensagemDoCorpo(resp);
    throw new ApiError(resp.status, resp.statusText, mensagemDaApi || mensagemPorStatus(resp.status));
  }

  if (resp.status === 204) return null;
  return await resp.json();
}

export async function apiGet(caminho, opcoes = {}) {
  return requisicao(caminho, { method: "GET", ...opcoes });
}

export async function apiPost(caminho, body, opcoes = {}) {
  return requisicao(caminho, { method: "POST", body, ...opcoes });
}

export async function apiPut(caminho, body, opcoes = {}) {
  return requisicao(caminho, { method: "PUT", body, ...opcoes });
}

export async function apiDelete(caminho, opcoes = {}) {
  return requisicao(caminho, { method: "DELETE", ...opcoes });
}

export async function listarPosts(opcoes = {}) {
  const resposta = await apiGet("/posts", opcoes);
  return resposta.data;
}

export async function listarEscritores(opcoes = {}) {
  const resposta = await apiGet("/escritores", opcoes);
  return resposta.data;
}

export async function listarLeitores(opcoes = {}) {
  const resposta = await apiGet("/leitores", opcoes);
  return resposta.data;
}

export const criarPost = (dados) => apiPost("/posts", dados);
export const atualizarPost = (id, dados) => apiPut(`/posts/${id}`, dados);
export const excluirPost = (id) => apiDelete(`/posts/${id}`);

export const criarEscritor = (dados) => apiPost("/escritores", dados);
export const excluirEscritor = (id) => apiDelete(`/escritores/${id}`);

export const criarLeitor = (dados) => apiPost("/leitores", dados);
export const registrarLeitura = (postId, leitorId) => apiPost(`/posts/${postId}/leituras`, { leitorId });