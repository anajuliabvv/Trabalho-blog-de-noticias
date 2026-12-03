import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import PainelPessoas from "./PainelPessoas.jsx";

const pessoas = [{ _id: "6b01ee9a636905cb88ea6bdd", nome: "Ana Souza", email: "ana@blog.com" }];

describe("PainelPessoas", () => {
  it("valida o e-mail e não envia quando é inválido", () => {
    const onAdicionar = vi.fn();
    render(<PainelPessoas id="esc" titulo="Escritores" rotuloBotao="Adicionar escritor" pessoas={[]} onAdicionar={onAdicionar} />);

    fireEvent.change(screen.getByLabelText("Nome"), { target: { value: "Bia" } });
    fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "sem-arroba" } });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar escritor" }));

    expect(screen.getByRole("alert")).toHaveTextContent("e-mail válido");
    expect(onAdicionar).not.toHaveBeenCalled();
  });

  it("envia nome e e-mail e limpa os campos após o sucesso", async () => {
    const onAdicionar = vi.fn().mockResolvedValue(true);
    render(<PainelPessoas id="lei" titulo="Leitores" rotuloBotao="Adicionar leitor" pessoas={pessoas} onAdicionar={onAdicionar} />);

    fireEvent.change(screen.getByLabelText("Nome"), { target: { value: "Bia" } });
    fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "bia@blog.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar leitor" }));

    await waitFor(() => expect(onAdicionar).toHaveBeenCalledWith({ nome: "Bia", email: "bia@blog.com" }));
    await waitFor(() => expect(screen.getByLabelText("Nome")).toHaveValue(""));
  });

  it("mostra o botão Excluir só quando onExcluir existe", () => {
    const onExcluir = vi.fn();
    const { rerender } = render(<PainelPessoas id="esc" titulo="Escritores" rotuloBotao="Adicionar" pessoas={pessoas} onAdicionar={() => {}} onExcluir={onExcluir} />);
    fireEvent.click(screen.getByRole("button", { name: "Excluir Ana Souza" }));
    expect(onExcluir).toHaveBeenCalledWith(pessoas[0]);

    rerender(<PainelPessoas id="esc" titulo="Escritores" rotuloBotao="Adicionar" pessoas={pessoas} onAdicionar={() => {}} />);
    expect(screen.queryByRole("button", { name: /Excluir/ })).toBeNull();
  });
});