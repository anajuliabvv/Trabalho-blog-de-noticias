import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import FormularioPost from "./FormularioPost.jsx";

const post = {
  _id: "6b01ee9a636905cb88ea6be0",
  titulo: "Prefeitura anuncia ciclovias",
  conteudo: "A prefeitura divulgou o plano de ampliação.",
  escritorId: "6b01ee9a636905cb88ea6bdd",
  palavras: 7,
  criadoEm: "2026-08-01T00:00:00",
};
const escritores = [{ _id: "6b01ee9a636905cb88ea6bdd", nome: "Ana Souza" }];

describe("FormularioPost", () => {
  it("mostra mensagem de validação e não envia quando está vazio", () => {
    const onSalvar = vi.fn();
    render(<FormularioPost escritores={escritores} postEmEdicao={null} enviando={false} erroApi={null} onSalvar={onSalvar} onCancelar={() => {}} />);

    fireEvent.click(screen.getByRole("button", { name: "Publicar" }));

    expect(screen.getByRole("alert")).toHaveTextContent("O título é obrigatório.");
    expect(onSalvar).not.toHaveBeenCalled();
  });

  it("envia os dados preenchidos e limpa o formulário após o sucesso", async () => {
    const onSalvar = vi.fn().mockResolvedValue(true);
    render(<FormularioPost escritores={escritores} postEmEdicao={null} enviando={false} erroApi={null} onSalvar={onSalvar} onCancelar={() => {}} />);

    fireEvent.change(screen.getByLabelText("Título"), { target: { value: "Novo título" } });
    fireEvent.change(screen.getByLabelText("Escritor"), { target: { value: "6b01ee9a636905cb88ea6bdd" } });
    fireEvent.change(screen.getByLabelText("Conteúdo"), { target: { value: "Texto do post" } });
    fireEvent.click(screen.getByRole("button", { name: "Publicar" }));

    await waitFor(() => expect(onSalvar).toHaveBeenCalledTimes(1));
    expect(onSalvar.mock.calls[0][0]).toEqual({ titulo: "Novo título", conteudo: "Texto do post", escritorId: "6b01ee9a636905cb88ea6bdd" });
    await waitFor(() => expect(screen.getByLabelText("Título")).toHaveValue(""));
  });

  it("preenche o formulário no modo edição e mostra o botão Cancelar", () => {
    render(<FormularioPost escritores={escritores} postEmEdicao={post} enviando={false} erroApi={null} onSalvar={() => {}} onCancelar={() => {}} />);

    expect(screen.getByLabelText("Título")).toHaveValue(post.titulo);
    expect(screen.getByRole("button", { name: "Salvar alterações" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cancelar" })).toBeInTheDocument();
  });
});
