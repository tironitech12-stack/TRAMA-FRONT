import { afterEach, describe, expect, it } from "vitest";
import { ApiError } from "./cliente";
import { cadastrar, caminhoSeguro, destinoAposEntrar, entrar, pedirLinkSenha, VERSOES_LEGAIS } from "./conta";
import { reiniciaSessaoMock } from "@/mocks/conta";

afterEach(() => reiniciaSessaoMock());

const anosAtras = (n: number) => {
  const d = new Date();
  d.setFullYear(d.getFullYear() - n);
  return d.toISOString().slice(0, 10);
};

const cadastro = (email: string, birthDate: string) =>
  cadastrar({
    email,
    password: "trama1234",
    displayName: "Teste",
    birthDate,
    acceptTerms: true,
    ...VERSOES_LEGAIS,
    consents: { marketingEmail: true, personalization: true },
  });

describe("API de conta (contra o mock)", () => {
  it("não cria conta abaixo da idade mínima (403 AGE_BELOW_MINIMUM)", async () => {
    await expect(cadastro("nova15@email.com", anosAtras(15))).rejects.toMatchObject({ status: 403, code: "AGE_BELOW_MINIMUM" });
  });

  it("conta de 16–17 anos nasce protegida e sem consentimentos opcionais", async () => {
    const { user } = await cadastro("nova16@email.com", anosAtras(16));
    expect(user.ageBand).toBe("16_17");
    expect(user.protections.privateByDefault).toBe(true);
    expect(user.consents.marketingEmail).toBe(false);
    expect(user.consents.personalization).toBe(false);
  });

  it("e-mail já cadastrado responde 409", async () => {
    const e = await cadastro("mariana@email.com", anosAtras(30)).catch((x) => x);
    expect(e).toBeInstanceOf(ApiError);
    expect(e.status).toBe(409);
  });

  it("pedido de link de senha responde igual para e-mail inexistente", async () => {
    await expect(pedirLinkSenha("ninguem@email.com")).resolves.toBeUndefined();
  });

  it("decide o destino depois de entrar", async () => {
    const { user } = await entrar({ email: "mariana@email.com", password: "trama1234" });
    expect(destinoAposEntrar(user, "/novela/x")).toBe("/novela/x");
    expect(destinoAposEntrar({ ...user, onboarding: { genresChosen: false, favoriteGenreIds: [] } }, "/x")).toBe("/generos?next=%2Fx");
  });

  it("não aceita redirecionamento para fora do app", () => {
    expect(caminhoSeguro("https://malicioso.com")).toBeNull();
    expect(caminhoSeguro("//malicioso.com")).toBeNull();
    expect(caminhoSeguro("/conta")).toBe("/conta");
  });
});
