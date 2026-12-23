/**
 * Regras de acesso por rota (02 §4). Função pura: testável e usada pelo src/proxy.ts.
 *
 * Níveis: anônimo → usuário → criador em onboarding → criador ativo.
 * A sessão real (cookie httpOnly emitido pelo backend) chega na Fase 1; até lá o proxy
 * só aplica estas regras com TRAMA_GUARDAS=on, para não travar as telas de demonstração.
 */

export type Sessao =
  | { tipo: "anonimo" }
  | { tipo: "usuario" }
  | { tipo: "criador"; status: "onboarding" | "active" | "suspended" };

export type Decisao = { acao: "seguir" } | { acao: "redirecionar"; para: string };

/** Rotas que exigem login (prefixos). */
const exigeLogin = ["/conta", "/minha-lista", "/seguindo", "/notificacoes", "/pagamento", "/studio"];
/** Telas de entrada: quem já está logado não precisa vê-las. */
const soAnonimo = ["/entrar", "/cadastrar", "/recuperar", "/bem-vindo"];

const comeca = (caminho: string, prefixos: string[]) =>
  prefixos.some((p) => caminho === p || caminho.startsWith(p.endsWith("/") ? p : `${p}/`));

export function decidirAcesso(caminho: string, sessao: Sessao): Decisao {
  const logado = sessao.tipo !== "anonimo";

  if (!logado && comeca(caminho, exigeLogin)) {
    return { acao: "redirecionar", para: `/entrar?volta=${encodeURIComponent(caminho)}` };
  }
  // Canal público do criador é aberto; só as mensagens exigem login.
  if (!logado && /^\/c\/[^/]+\/mensagens/.test(caminho)) {
    return { acao: "redirecionar", para: `/entrar?volta=${encodeURIComponent(caminho)}` };
  }
  if (logado && comeca(caminho, soAnonimo)) return { acao: "redirecionar", para: "/" };

  if (comeca(caminho, ["/studio"])) {
    const emOnboarding = caminho.startsWith("/studio/comecar");
    if (sessao.tipo === "usuario" && !emOnboarding) return { acao: "redirecionar", para: "/studio/comecar" };
    if (sessao.tipo === "criador") {
      if (sessao.status === "onboarding" && !emOnboarding) return { acao: "redirecionar", para: "/studio/comecar" };
      if (sessao.status !== "onboarding" && emOnboarding) return { acao: "redirecionar", para: "/studio" };
    }
  }
  return { acao: "seguir" };
}

/**
 * Lê a sessão do cookie não sensível "trama_papel" (só o papel, nunca o token).
 * Formato: "usuario" | "criador:onboarding" | "criador:active" | "criador:suspended".
 */
export function sessaoDoCookie(valor: string | undefined): Sessao {
  if (valor === "usuario") return { tipo: "usuario" };
  const m = valor?.match(/^criador:(onboarding|active|suspended)$/);
  if (m) return { tipo: "criador", status: m[1] as "onboarding" | "active" | "suspended" };
  return { tipo: "anonimo" };
}
