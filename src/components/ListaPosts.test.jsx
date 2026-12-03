import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import ListaPosts from "./ListaPosts.jsx";

const post = {
  _id: "6b01ee9a636905cb88ea6be0",
  titulo: "Prefeitura anuncia ciclovias",
  conteudo: "A prefeitura divulgou o plano de ampliação.",
  escritorId: "6b01ee9a636905cb88ea6bdd",
  palavras: 7,
  criadoEm: "2026-08-01T00:00:00",
};
const escritores = [{ _id: "6b01ee9a636905cb88ea6bdd", nome: "Ana Souza" }];

describe("ListaPosts", () => {
  const base = { posts: [], totalGeral: 0, termo: "", escritores, carregando: false, erro: null, onTentarNovamente: () => {}, onEditar: () => {}, onExcluir: () => {} };

  it("mostra o estado carregando", () => {
    render(<ListaPosts {...base} carregando />);
    expect(screen.getByRole("status")).toHaveTextContent("Carregando posts");
  });

  it("mostra o erro e permite tentar novamente", () => {
    const onTentarNovamente = vi.fn();
    render(<ListaPosts {...base} erro="Não foi possível conectar à API" onTentarNovamente={onTentarNovamente} />);

    expect(screen.getByRole("alert")).toHaveTextContent("Não foi possível conectar");
    fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(onTentarNovamente).toHaveBeenCalled();
  });

  it("mostra o estado vazio quando não há posts", () => {
    render(<ListaPosts {...base} />);
    expect(screen.getByText(/Nenhum post publicado ainda/)).toBeInTheDocument();
  });

  it("mostra mensagem de busca sem resultado", () => {
    render(<ListaPosts {...base} totalGeral={3} termo="futebol" />);
    expect(screen.getByText(/Nenhum post encontrado para/)).toHaveTextContent("futebol");
  });

  it("renderiza um cartão por post", () => {
    render(<ListaPosts {...base} posts={[post]} totalGeral={1} />);
    expect(screen.getAllByRole("article")).toHaveLength(1);
  });
});
