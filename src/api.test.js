import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiDelete, apiGet, apiPost, listarPosts, mensagemPorStatus } from "./api.js";

function respostaFalsa({ status = 200, corpo = null } = {}) {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: "",
    json: async () => {
      if (corpo === null) throw new Error("sem corpo");
      return corpo;
    },
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("helper de API", () => {
  it("extrai o campo data do envelope em listarPosts", async () => {
    const fetchFalso = vi.fn().mockResolvedValue(respostaFalsa({ corpo: { data: [{ _id: "6b01ee9a636905cb88ea6be0" }], meta: { total: 1 } } }));
    vi.stubGlobal("fetch", fetchFalso);

    expect(await listarPosts()).toEqual([{ _id: "6b01ee9a636905cb88ea6be0" }]);
    expect(fetchFalso.mock.calls[0][0]).toMatch(/\/posts$/);
  });

  it("envia JSON com Content-Type no POST", async () => {
    const fetchFalso = vi.fn().mockResolvedValue(respostaFalsa({ status: 201, corpo: { _id: "6b01ee9a636905cb88ea6be5" } }));
    vi.stubGlobal("fetch", fetchFalso);

    await apiPost("/posts", { titulo: "x" });

    const [, config] = fetchFalso.mock.calls[0];
    expect(config.method).toBe("POST");
    expect(config.headers["Content-Type"]).toBe("application/json");
    expect(config.body).toBe(JSON.stringify({ titulo: "x" }));
  });

  it("devolve null quando o status é 204", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(respostaFalsa({ status: 204 })));
    expect(await apiDelete("/posts/1")).toBeNull();
  });

  it("usa a mensagem do corpo { type, message } quando existe", async () => {
    const corpo = { type: "business_rule_error", message: "O artigo tem 501 palavras; o limite é 500" };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(respostaFalsa({ status: 422, corpo })));

    await expect(apiPost("/posts", {})).rejects.toMatchObject({
      name: "ApiError",
      status: 422,
      message: corpo.message,
    });
  });

  it("traduz o status quando o corpo não tem mensagem", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(respostaFalsa({ status: 404 })));

    const erro = await apiGet("/posts/99").catch((e) => e);
    expect(erro).toBeInstanceOf(ApiError);
    expect(erro.message).toBe("Item não encontrado.");
  });

  it("converte falha de rede em ApiError com status 0", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));

    const erro = await apiGet("/posts").catch((e) => e);
    expect(erro).toBeInstanceOf(ApiError);
    expect(erro.status).toBe(0);
  });

  it("deixa o AbortError passar sem converter", async () => {
    const abortado = new DOMException("cancelado", "AbortError");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(abortado));

    await expect(apiGet("/posts")).rejects.toMatchObject({ name: "AbortError" });
  });

  it("mensagemPorStatus cobre 5xx", () => {
    expect(mensagemPorStatus(503)).toMatch(/servidor/i);
  });
});
