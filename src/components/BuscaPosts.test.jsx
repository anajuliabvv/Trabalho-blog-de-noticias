import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import BuscaPosts from "./BuscaPosts.jsx";

const post = {
  _id: "6b01ee9a636905cb88ea6be0",
  titulo: "Prefeitura anuncia ciclovias",
  conteudo: "A prefeitura divulgou o plano de ampliação.",
  escritorId: "6b01ee9a636905cb88ea6bdd",
  palavras: 7,
  criadoEm: "2026-08-01T00:00:00",
};
const escritores = [{ _id: "6b01ee9a636905cb88ea6bdd", nome: "Ana Souza" }];

describe("BuscaPosts", () => {
  it("avisa o pai a cada digitação", () => {
    const onChange = vi.fn();
    render(<BuscaPosts valor="" onChange={onChange} />);

    fireEvent.change(screen.getByLabelText("Buscar por título"), { target: { value: "ciclo" } });
    expect(onChange).toHaveBeenCalledWith("ciclo");
  });
});
