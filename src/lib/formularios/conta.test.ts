import { describe, expect, it } from "vitest";
import { cadastroSchema, dataBrParaIso, forcaSenha, idadeEm, mascaraEmail, redefinirSchema } from "./conta";

describe("formulários de conta", () => {
  it("converte data brasileira e rejeita datas inexistentes", () => {
    expect(dataBrParaIso("07/03/2001")).toBe("2001-03-07");
    expect(dataBrParaIso("31/02/2001")).toBeNull();
    expect(dataBrParaIso("2001-03-07")).toBeNull();
  });

  it("calcula idade completa considerando o aniversário", () => {
    const hoje = new Date(2026, 11, 23);
    expect(idadeEm("2010-12-23", hoje)).toBe(16);
    expect(idadeEm("2010-12-24", hoje)).toBe(15);
  });

  it("mede a força da senha", () => {
    expect(forcaSenha("")).toBe(0);
    expect(forcaSenha("abc")).toBe(1);
    expect(forcaSenha("abcdefg1")).toBe(2);
    expect(forcaSenha("abcdefg1!xyz")).toBe(3);
  });

  it("mascara o e-mail", () => {
    expect(mascaraEmail("mariana@email.com")).toBe("m*****a@email.com");
  });

  it("exige aceite dos termos e senha com número; consentimentos opcionais começam falsos", () => {
    const base = {
      displayName: "Mariana",
      email: "mariana@email.com",
      password: "trama1234",
      birthDate: "07/03/2001",
      acceptTerms: true,
      marketingEmail: false,
      personalization: false,
    };
    expect(cadastroSchema.safeParse(base).success).toBe(true);
    expect(cadastroSchema.safeParse({ ...base, acceptTerms: false }).success).toBe(false);
    expect(cadastroSchema.safeParse({ ...base, password: "semnumero" }).success).toBe(false);
    expect(cadastroSchema.safeParse({ ...base, birthDate: "31/02/2001" }).success).toBe(false);
  });

  it("aponta senhas diferentes no campo de confirmação", () => {
    const r = redefinirSchema.safeParse({ newPassword: "trama1234", confirmacao: "trama12345" });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].path).toEqual(["confirmacao"]);
  });
});
