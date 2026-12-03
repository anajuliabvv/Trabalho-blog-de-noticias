import { describe, it, expect } from "vitest";
import {
  MAX_PALAVRAS,
  contarPalavras,
  filtrarPosts,
  formatarData,
  nomeDoEscritor,
  resumir,
  validarPost,
} from "./posts.js";

const posts = [
  { _id: "6b01ee9a636905cb88ea6be0", titulo: "Prefeitura anuncia ciclovias", conteudo: "texto" },
  { _id: "6b01ee9a636905cb88ea6be1", titulo: "Feira de tecnologia", conteudo: "texto" },
  { _id: "6b01ee9a636905cb88ea6be2", titulo: "Nova ciclovia inaugurada", conteudo: "texto" },
];

describe("contarPalavras", () => {
  it("conta palavras separadas por espaços", () => {
    expect(contarPalavras("uma duas três")).toBe(3);
  });

  it("ignora espaços extras e quebras de linha", () => {
    expect(contarPalavras("  uma   duas\n três  ")).toBe(3);
  });

  it("devolve 0 para texto vazio ou indefinido", () => {
    expect(contarPalavras("   ")).toBe(0);
    expect(contarPalavras(undefined)).toBe(0);
  });
});

describe("filtrarPosts", () => {
  it("filtra pelo título sem diferenciar maiúsculas", () => {
    const resultado = filtrarPosts(posts, "CICLOVIA");
    expect(resultado.map((p) => p._id)).toEqual(["6b01ee9a636905cb88ea6be0", "6b01ee9a636905cb88ea6be2"]);
  });

  it("devolve a lista inteira quando o termo está vazio", () => {
    expect(filtrarPosts(posts, "   ")).toEqual(posts);
  });

  it("devolve lista vazia quando nada combina", () => {
    expect(filtrarPosts(posts, "futebol")).toEqual([]);
  });

  it("não altera a lista original", () => {
    const copia = [...posts];
    filtrarPosts(posts, "feira");
    expect(posts).toEqual(copia);
  });
});

describe("validarPost", () => {
  const valido = { titulo: "Título", conteudo: "Algum texto", escritorId: "6b01ee9a636905cb88ea6bdd" };

  it("aceita um post válido", () => {
    expect(validarPost(valido)).toBe(true);
  });

  it("lança erro quando o título está vazio", () => {
    expect(() => validarPost({ ...valido, titulo: "  " })).toThrow("título");
  });

  it("lança erro quando o conteúdo está vazio", () => {
    expect(() => validarPost({ ...valido, conteudo: "" })).toThrow("conteúdo");
  });

  it("exige escritor ao cadastrar, mas não ao editar", () => {
    const semEscritor = { ...valido, escritorId: "" };
    expect(() => validarPost(semEscritor)).toThrow("escritor");
    expect(validarPost(semEscritor, { exigirEscritor: false })).toBe(true);
  });

  it("lança erro quando passa do limite de palavras", () => {
    const longo = Array(MAX_PALAVRAS + 1).fill("palavra").join(" ");
    expect(() => validarPost({ ...valido, conteudo: longo })).toThrow(`limite é ${MAX_PALAVRAS}`);
  });
});

describe("formatarData", () => {
  it("formata como dd/mm/aaaa", () => {
    expect(formatarData("2026-08-01T00:00:00")).toBe("01/08/2026");
  });

  it("lança erro para valor que não é data", () => {
    expect(() => formatarData("nao-e-data")).toThrow("Data inválida");
  });
});

describe("nomeDoEscritor e resumir", () => {
  it("encontra o nome do escritor pelo id", () => {
    expect(nomeDoEscritor([{ _id: "6b01ee9a636905cb88ea6bde", nome: "Carlos" }], "6b01ee9a636905cb88ea6bde")).toBe("Carlos");
  });

  it("usa um texto padrão quando o escritor não existe", () => {
    expect(nomeDoEscritor([], "6b01ee9a636905cb88ea6bff")).toBe("Escritor desconhecido");
  });

  it("corta textos longos com reticências", () => {
    expect(resumir("abcdefghij", 5)).toBe("abcde…");
    expect(resumir("curto", 5)).toBe("curto");
  });
});
