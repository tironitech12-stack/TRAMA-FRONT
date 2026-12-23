import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { EstadoErro, EstadoVazio } from "./estados";
import { SeloIdade } from "./ui";

describe("estados de tela", () => {
  it("estado vazio mostra título e ação", () => {
    render(<EstadoVazio titulo="Sua lista ainda está vazia" acao={{ rotulo: "Explorar novelas", href: "/descobrir" }} />);
    expect(screen.getByRole("heading", { name: "Sua lista ainda está vazia" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Explorar novelas" })).toHaveAttribute("href", "/descobrir");
  });

  it("estado de erro oferece tentar de novo", () => {
    const aoTentar = vi.fn();
    render(<EstadoErro aoTentar={aoTentar} />);
    fireEvent.click(screen.getByRole("button", { name: /tentar de novo/i }));
    expect(aoTentar).toHaveBeenCalledOnce();
  });

  it("selo de classificação tem rótulo acessível, inclusive a faixa 6", () => {
    render(<SeloIdade valor="6" />);
    expect(screen.getByLabelText("Não recomendado para menores de 6 anos")).toBeInTheDocument();
  });
});
