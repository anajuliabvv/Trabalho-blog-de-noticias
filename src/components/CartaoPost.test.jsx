import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import CartaoPost from "./CartaoPost.jsx";

const post = {
  _id: "6b01ee9a636905cb88ea6be0",
  titulo: "Prefeitura anuncia ciclovias",
  conteudo: "A prefeitura divulgou o plano de ampliação.",
  escritorId: "6b01ee9a636905cb88ea6bdd",
  palavras: 7,
  criadoEm: "2026-08-01T00:00:00",
};
const escritores = [{ _id: "6b01ee9a636905cb88ea6bdd", nome: "Ana Souza" }];

describe("CartaoPost", () => {
  it("mostra título, autor, data, palavras e conteúdo", () => {
    render(<CartaoPost post={post} nomeEscritor="Ana Souza" onEditar={() => {}} onExcluir={() => {}} />);

    expect(screen.getByRole("heading", { name: post.titulo })).toBeInTheDocument();
    expect(screen.getByText("Por Ana Souza")).toBeInTheDocument();
    expect(screen.getByText("01/08/2026")).toBeInTheDocument();
    expect(screen.getByText("7 palavras")).toBeInTheDocument();
    expect(screen.getByText(post.conteudo)).toBeInTheDocument();
  });

  it("chama onEditar e onExcluir com o post ao clicar nos botões", () => {
    const onEditar = vi.fn();
    const onExcluir = vi.fn();
    render(<CartaoPost post={post} nomeEscritor="Ana Souza" onEditar={onEditar} onExcluir={onExcluir} />);

    fireEvent.click(screen.getByRole("button", { name: /editar/i }));
    fireEvent.click(screen.getByRole("button", { name: /excluir/i }));

    expect(onEditar).toHaveBeenCalledWith(post);
    expect(onExcluir).toHaveBeenCalledWith(post);
  });
});
