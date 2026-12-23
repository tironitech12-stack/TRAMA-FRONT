/**
 * Regras de acesso por rota (02 §4). Função pura: testável e usada pelo src/proxy.ts.
 *
 * Níveis: anônimo → usuário → criador em onboarding → criador ativo.
 * O proxy lê só o cookie de papel (não sensível); quem autoriza de verdade é o backend.
 * TRAMA_GUARDAS=off desliga as regras para demonstrar telas sem login.
 */

export type Sessao =
  | { tipo: "anonimo" }
  | { tipo: "usuario" }
  | { tipo: "criador"; status: "onboarding" | "active" | "suspended" };

export type Decisao = { acao: "seguir" } | { acao: "redirecionar"; para: string };

/** Rotas que exigem login (prefixos). */
const exigeLogin = ["/conta", "/minha-lista", "/seguindo", "/notificacoes", "/pagamento", "/studio", "/generos"];
/** Telas de entrada: quem já está logado não precisa vê-las. */
const soAnonimo = ["/entrar", "/cadastrar", "/recuperar", "/redefinir-senha"];

const comeca = (caminho: string, prefixos: string[]) =>
  prefixos.some((p) => caminho === p || caminho.startsWith(p.endsWith("/") ? p : `${p}/`));

export function decidirAcesso(caminho: string, sessao: Sessao): Decisao {
  const logado = sessao.tipo !== "anonimo";

  if (!logado && comeca(caminho, exigeLogin)) {
    return { acao: "redirecionar", para: `/entrar?next=${encodeURIComponent(caminho)}` };
  }
  // Canal público do criador é aberto; só as mensagens exigem login.
  if (!logado && /^\/c\/[^/]+\/mensagens/.test(caminho)) {
    return { acao: "redirecionar", para: `/entrar?next=${encodeURIComponent(caminho)}` };
  }
  // Exato: /cadastrar/idade é visto logo após criar a conta.
  if (logado && soAnonimo.includes(caminho)) return { acao: "redirecionar", para: "/" };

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
