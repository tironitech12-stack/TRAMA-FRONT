import { queryOptions, type QueryClient } from "@tanstack/react-query";
import {
  AuthResult,
  GenreList,
  GuardianInvite,
  Me,
  ResetTokenStatus,
  SuggestedChannelList,
  Vazio,
  type ConsentChoices,
} from "@/lib/contratos/conta";
import { api, ApiError } from "./cliente";

/**
 * Conta e autenticação (ESP-03…08, 22, 23, 25).
 * Tokens: só em cookie httpOnly emitido pelo backend/BFF. O front guarda apenas o cookie
 * NÃO sensível "trama_papel", que o proxy usa para redirecionar (a autorização real é do backend).
 */

export const chavesConta = {
  me: ["conta", "me"] as const,
  generos: ["catalogo", "generos"] as const,
  sugeridos: (ids: string[]) => ["conta", "canais-sugeridos", ids] as const,
};

/** GET /me → Me, ou null se não houver sessão (401). */
export const meQuery = () =>
  queryOptions({
    queryKey: chavesConta.me,
    queryFn: async ({ signal }) => {
      try {
        return await api("/me", { schema: Me, signal });
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) {
          gravaPapel(null); // sessão expirou: o proxy não deve mais tratar como logado
          return null;
        }
        throw e;
      }
    },
    staleTime: 5 * 60 * 1000,
  });

export const generosQuery = () =>
  queryOptions({
    queryKey: chavesConta.generos,
    queryFn: ({ signal }) => api("/genres", { schema: GenreList, signal }),
    staleTime: 60 * 60 * 1000,
  });

export const canaisSugeridosQuery = (genreIds: string[]) =>
  queryOptions({
    queryKey: chavesConta.sugeridos(genreIds),
    queryFn: ({ signal }) =>
      api("/channels/suggested", { schema: SuggestedChannelList, query: { genreIds: genreIds.join(",") }, signal }),
  });

// ---------- papel da sessão (cookie não sensível) ----------

export function papelDe(me: Me | null): string | null {
  if (!me) return null;
  if (me.creator) return `criador:${me.creator.status}`;
  return "usuario";
}

function gravaPapel(me: Me | null) {
  if (typeof document === "undefined") return;
  const papel = papelDe(me);
  document.cookie = papel
    ? `trama_papel=${papel}; Path=/; Max-Age=${60 * 60 * 24 * 30}; SameSite=Lax`
    : "trama_papel=; Path=/; Max-Age=0; SameSite=Lax";
}

/** Atualiza cache e cookie depois de qualquer operação que muda a sessão. */
export function aplicaSessao(qc: QueryClient, me: Me | null) {
  qc.setQueryData(chavesConta.me, me);
  gravaPapel(me);
}

/** Destino depois de entrar: gêneros se ainda não escolheu, senão `next` (só caminhos internos). */
export function destinoAposEntrar(me: Me, next?: string | null) {
  if (me.accountStatus === "pending_guardian") return "/cadastrar/idade";
  if (!me.onboarding.genresChosen) return `/generos${next ? `?next=${encodeURIComponent(next)}` : ""}`;
  return caminhoSeguro(next) ?? "/";
}

/** Evita redirecionamento aberto: aceita só caminhos internos. */
export function caminhoSeguro(next?: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : null;
}

// ---------- mutações ----------

export const entrar = (body: { email: string; password: string }) =>
  api("/auth/login", { method: "POST", body, schema: AuthResult });

export const entrarSocial = (body: { provider: "google" | "apple"; idToken: string }) =>
  api("/auth/social", { method: "POST", body, schema: AuthResult });

export const cadastrar = (body: {
  email: string;
  password: string;
  displayName: string;
  birthDate: string;
  acceptTerms: true;
  termsVersion: string;
  privacyVersion: string;
  consents: { marketingEmail: boolean; personalization: boolean };
}) => api("/auth/register", { method: "POST", body, schema: AuthResult });

export const sair = () => api("/auth/logout", { method: "POST", schema: Vazio });

export const pedirLinkSenha = (email: string) =>
  api("/auth/password/forgot", { method: "POST", body: { email }, schema: Vazio });

export const validarTokenSenha = (token: string) =>
  api("/auth/password/reset/validate", { query: { token }, schema: ResetTokenStatus });

export const redefinirSenha = (token: string, newPassword: string) =>
  api("/auth/password/reset", { method: "POST", body: { token, newPassword }, schema: AuthResult });

export const verificarEmail = (token: string) =>
  api("/auth/email/verify", { method: "POST", body: { token }, schema: Me });

export const reenviarVerificacao = () => api("/auth/email/resend", { method: "POST", schema: Vazio });

export const salvarGeneros = (genreIds: string[]) =>
  api("/me/genres", { method: "PUT", body: { genreIds }, schema: Me });

export const seguirCanal = (channelId: string) =>
  api(`/channels/${channelId}/follow`, { method: "POST", schema: Vazio });

export const convidarResponsavel = (guardianEmail: string) =>
  api("/me/guardian-invite", { method: "POST", body: { guardianEmail }, schema: GuardianInvite });

export const registrarConsentimento = (body: { deviceId: string; policyVersion: string; choices: ConsentChoices }) =>
  api("/consents", { method: "POST", body, schema: Vazio });

/** Versões dos documentos aceitos no cadastro (o backend confirma em GET /legal/*). */
export const VERSOES_LEGAIS = { termsVersion: "2026-12", privacyVersion: "2026-12", cookiesVersion: "2026-12" };
