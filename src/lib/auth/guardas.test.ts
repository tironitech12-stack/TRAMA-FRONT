import { describe, expect, it } from "vitest";
import { decidirAcesso, sessaoDoCookie } from "./guardas";

const anon = { tipo: "anonimo" } as const;
const usuario = { tipo: "usuario" } as const;

describe("guardas de rota", () => {
  it("deixa o anônimo navegar pelo catálogo", () => {
    for (const p of ["/", "/descobrir", "/novela/confusao-na-feira", "/c/universodafeira"]) {
      expect(decidirAcesso(p, anon)).toEqual({ acao: "seguir" });
    }
  });

  it("manda o anônimo para o login guardando a volta", () => {
    expect(decidirAcesso("/pagamento/confusao-na-feira", anon)).toEqual({
      acao: "redirecionar",
      para: "/entrar?next=%2Fpagamento%2Fconfusao-na-feira",
    });
    expect(decidirAcesso("/c/universodafeira/mensagens", anon).acao).toBe("redirecionar");
  });

  it("não confunde prefixo parecido", () => {
    expect(decidirAcesso("/contato", anon)).toEqual({ acao: "seguir" });
  });

  it("tira o logado das telas de entrada, mas não da tela de idade pós-cadastro", () => {
    expect(decidirAcesso("/entrar", usuario)).toEqual({ acao: "redirecionar", para: "/" });
    expect(decidirAcesso("/cadastrar/idade", usuario)).toEqual({ acao: "seguir" });
    expect(decidirAcesso("/generos", usuario)).toEqual({ acao: "seguir" });
  });

  it("leva quem ainda não é criador para o onboarding do Studio", () => {
    expect(decidirAcesso("/studio/novelas", usuario)).toEqual({ acao: "redirecionar", para: "/studio/comecar" });
    expect(decidirAcesso("/studio/comecar", usuario)).toEqual({ acao: "seguir" });
  });

  it("criador ativo não volta ao onboarding", () => {
    const ativo = { tipo: "criador", status: "active" } as const;
    expect(decidirAcesso("/studio/comecar", ativo)).toEqual({ acao: "redirecionar", para: "/studio" });
    expect(decidirAcesso("/studio/ganhos", ativo)).toEqual({ acao: "seguir" });
  });

  it("lê o papel do cookie e ignora lixo", () => {
    expect(sessaoDoCookie("criador:active")).toEqual({ tipo: "criador", status: "active" });
    expect(sessaoDoCookie("admin")).toEqual({ tipo: "anonimo" });
    expect(sessaoDoCookie(undefined)).toEqual({ tipo: "anonimo" });
  });
});
