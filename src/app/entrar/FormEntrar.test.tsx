import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { FormEntrar } from "./FormEntrar";
import { reiniciaSessaoMock } from "@/mocks/conta";

const replace = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace, push: vi.fn() }),
  useSearchParams: () => new URLSearchParams("next=/minha-lista"),
  usePathname: () => "/entrar",
}));

function renderiza() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={qc}>
      <FormEntrar />
    </QueryClientProvider>,
  );
}

afterEach(() => {
  replace.mockReset();
  reiniciaSessaoMock();
  document.cookie = "trama_papel=; Max-Age=0; Path=/";
});

describe("Login (ESP-03)", () => {
  it("mostra erros de campo no envio vazio, sem chamar a API", async () => {
    renderiza();
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByText("Informe seu e-mail.")).toBeInTheDocument();
    expect(screen.getByLabelText("E-mail")).toHaveAttribute("aria-invalid", "true");
    expect(replace).not.toHaveBeenCalled();
  });

  it("avisa sem culpar quando e-mail ou senha não conferem", async () => {
    renderiza();
    await userEvent.type(screen.getByLabelText("E-mail"), "mariana@email.com");
    await userEvent.type(screen.getByLabelText("Senha"), "errada123");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("E-mail ou senha não conferem");
  });

  it("entra, grava o papel e volta para o destino pedido", async () => {
    renderiza();
    await userEvent.type(screen.getByLabelText("E-mail"), "mariana@email.com");
    await userEvent.type(screen.getByLabelText("Senha"), "trama1234");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
    await vi.waitFor(() => expect(replace).toHaveBeenCalledWith("/minha-lista"));
    expect(document.cookie).toContain("trama_papel=usuario");
  });

  it("mostra e esconde a senha", async () => {
    renderiza();
    const senha = screen.getByLabelText("Senha");
    expect(senha).toHaveAttribute("type", "password");
    await userEvent.click(screen.getByRole("button", { name: "Mostrar senha" }));
    expect(senha).toHaveAttribute("type", "text");
  });
});
