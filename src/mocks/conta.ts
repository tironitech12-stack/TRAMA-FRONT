import { http, HttpResponse, delay } from "msw";
import type { Genre } from "@/lib/contratos/comum";
import type { Me } from "@/lib/contratos/conta";
import { config, novelas } from "./seeds";

/**
 * Backend simulado da conta. Contas de teste (só existem no mock):
 *   mariana@email.com / trama1234          → espectadora adulta, gêneros já escolhidos
 *   universodafeira@email.com / trama1234  → criador ativo (canal Universo da Feira)
 * Links de e-mail simulados: /redefinir-senha?token=<base64 do e-mail>, token "expirado" = vencido;
 * /verificar-email?token=ok.
 * A sessão do mock fica no localStorage do navegador (chave "trama:mock:sessao").
 */

export const generos: Genre[] = [
  ["comedia", "Comédia"], ["drama", "Drama"], ["ficcao", "Ficção"], ["aventura", "Aventura"],
  ["fantasia", "Fantasia"], ["surreal", "Surreal"], ["romance", "Romance"], ["suspense", "Suspense"],
  ["terror", "Terror"], ["misterio", "Mistério"], ["familia", "Família"], ["musical", "Musical"],
].map(([slug, name]) => ({ id: `g-${slug}`, slug, name }));

type Conta = { senha: string; me: Me };

const agora = () => new Date().toISOString();

function novaConta(email: string, displayName: string, ageBand: Me["ageBand"], extra: Partial<Me> = {}): Me {
  const menor = ageBand !== "adult";
  return {
    id: `u-${email.split("@")[0]}`,
    username: email.split("@")[0].replace(/[^a-z0-9]/gi, "").toLowerCase(),
    displayName,
    email,
    emailVerified: false,
    roles: ["viewer"],
    ageBand,
    accountStatus: "active",
    onboarding: { genresChosen: false, favoriteGenreIds: [] },
    protections: { privateByDefault: menor, personalizedRecs: !menor, purchaseBlocked: menor ? "age" : null },
    consents: { marketingEmail: false, personalization: false, updatedAt: agora() },
    createdAt: agora(),
    ...extra,
  };
}

const contas = new Map<string, Conta>([
  [
    "mariana@email.com",
    {
      senha: "trama1234",
      me: novaConta("mariana@email.com", "Mariana", "adult", {
        emailVerified: true,
        onboarding: { genresChosen: true, favoriteGenreIds: ["g-comedia", "g-drama", "g-familia"] },
      }),
    },
  ],
  [
    "universodafeira@email.com",
    {
      senha: "trama1234",
      me: novaConta("universodafeira@email.com", "Universo da Feira", "adult", {
        emailVerified: true,
        roles: ["viewer", "creator"],
        onboarding: { genresChosen: true, favoriteGenreIds: ["g-comedia"] },
        creator: { channelId: "ch-universodafeira", status: "active" },
      }),
    },
  ],
]);

// Contas criadas no navegador sobrevivem a um recarregamento (só no mock).
const CHAVE_CONTAS = "trama:mock:contas";
function carregaContasSalvas() {
  if (typeof localStorage === "undefined") return;
  try {
    for (const [e, c] of JSON.parse(localStorage.getItem(CHAVE_CONTAS) ?? "[]") as [string, Conta][]) contas.set(e, c);
  } catch {
    /* ignora dados antigos */
  }
}
function salvaContas() {
  if (typeof localStorage === "undefined") return;
  const novas = [...contas].filter(([e]) => !["mariana@email.com", "universodafeira@email.com"].includes(e));
  localStorage.setItem(CHAVE_CONTAS, JSON.stringify(novas));
}
carregaContasSalvas();

// ---------- sessão do mock ----------
const CHAVE = "trama:mock:sessao";
let sessaoMemoria: string | null = null;
const temStorage = () => typeof window !== "undefined" && typeof localStorage !== "undefined";

function emailDaSessao(): string | null {
  return temStorage() ? localStorage.getItem(CHAVE) : sessaoMemoria;
}
function abreSessao(email: string | null) {
  if (temStorage()) {
    if (email) localStorage.setItem(CHAVE, email);
    else localStorage.removeItem(CHAVE);
  } else sessaoMemoria = email;
}
/** Só para testes. */
export function reiniciaSessaoMock() {
  abreSessao(null);
  if (typeof localStorage !== "undefined") localStorage.removeItem(CHAVE_CONTAS);
}

function contaAtual() {
  const e = emailDaSessao();
  return e ? contas.get(e) ?? null : null;
}

const problema = (status: number, title: string, code?: string, errors?: Record<string, string[]>) =>
  HttpResponse.json({ title, status, code, errors }, { status, headers: { "Content-Type": "application/problem+json" } });

const semSessao = () => problema(401, "Entre para continuar", "unauthenticated");

const b64 = (s: string) => (typeof btoa === "function" ? btoa(s) : Buffer.from(s).toString("base64"));
const deB64 = (s: string) => {
  try {
    return typeof atob === "function" ? atob(s) : Buffer.from(s, "base64").toString();
  } catch {
    return "";
  }
};

function idade(iso: string) {
  const [a, m, d] = iso.split("-").map(Number);
  const h = new Date();
  let i = h.getFullYear() - a;
  if (h.getMonth() + 1 < m || (h.getMonth() + 1 === m && h.getDate() < d)) i--;
  return i;
}

export const handlersConta = (url: (p: string) => string) => [
  http.get(url("/me"), () => {
    const c = contaAtual();
    return c ? HttpResponse.json(c.me) : semSessao();
  }),

  http.post(url("/auth/login"), async ({ request }) => {
    await delay(300);
    const { email, password } = (await request.json()) as { email: string; password: string };
    const c = contas.get(email.trim().toLowerCase());
    if (email.includes("bloqueado")) return problema(429, "Muitas tentativas", "rate_limited");
    if (!c || c.senha !== password) return problema(401, "E-mail ou senha não conferem", "invalid_credentials");
    abreSessao(c.me.email);
    return HttpResponse.json({ user: c.me });
  }),

  http.post(url("/auth/social"), async ({ request }) => {
    const { provider } = (await request.json()) as { provider: string };
    const email = `${provider}.teste@email.com`;
    const nova = !contas.has(email);
    if (nova) contas.set(email, { senha: "", me: novaConta(email, provider === "google" ? "Conta Google" : "Conta Apple", "adult", { emailVerified: true }) });
    abreSessao(email);
    return HttpResponse.json({ user: contas.get(email)!.me, isNew: nova });
  }),

  http.post(url("/auth/register"), async ({ request }) => {
    await delay(400);
    const b = (await request.json()) as {
      email: string; password: string; displayName: string; birthDate: string; acceptTerms: boolean;
      consents: { marketingEmail: boolean; personalization: boolean };
    };
    const email = b.email.trim().toLowerCase();
    if (!b.acceptTerms) return problema(422, "Aceite os termos", "validation_error", { acceptTerms: ["Obrigatório"] });
    if (contas.has(email)) return problema(409, "Este e-mail já tem conta", "email_taken", { email: ["Este e-mail já tem conta."] });
    const anos = idade(b.birthDate);
    if (anos < config.minAge) return problema(403, "Idade abaixo do mínimo", "AGE_BELOW_MINIMUM");
    const faixa: Me["ageBand"] = anos < 16 ? "minor" : anos < 18 ? "16_17" : "adult";
    const me = novaConta(email, b.displayName.trim(), faixa, {
      // menor nunca recebe marketing nem personalização (estudo legal §2.3)
      consents: {
        marketingEmail: faixa === "adult" && b.consents.marketingEmail,
        personalization: faixa === "adult" && b.consents.personalization,
        updatedAt: agora(),
      },
      accountStatus: faixa === "minor" && config.guardianFlowEnabled ? "pending_guardian" : "active",
    });
    contas.set(email, { senha: b.password, me });
    salvaContas();
    abreSessao(email);
    return HttpResponse.json({ user: me, isNew: true });
  }),

  http.post(url("/auth/logout"), () => {
    abreSessao(null);
    return new HttpResponse(null, { status: 204 });
  }),

  http.post(url("/auth/password/forgot"), async ({ request }) => {
    await delay(300);
    const { email } = (await request.json()) as { email: string };
    if (email.includes("bloqueado")) return problema(429, "Aguarde para pedir outro link", "rate_limited");
    // Responde 204 mesmo se o e-mail não existir (não revela contas).
    return new HttpResponse(null, { status: 204 });
  }),

  http.get(url("/auth/password/reset/validate"), ({ request }) => {
    const token = new URL(request.url).searchParams.get("token") ?? "";
    const email = deB64(token);
    if (token === "expirado" || !contas.has(email)) return HttpResponse.json({ valid: false });
    return HttpResponse.json({ valid: true, email });
  }),

  http.post(url("/auth/password/reset"), async ({ request }) => {
    const { token, newPassword } = (await request.json()) as { token: string; newPassword: string };
    const c = contas.get(deB64(token));
    if (!c || token === "expirado") return problema(410, "Este link expirou", "token_expired");
    c.senha = newPassword;
    salvaContas();
    abreSessao(c.me.email);
    return HttpResponse.json({ user: c.me });
  }),

  http.post(url("/auth/email/verify"), async ({ request }) => {
    await delay(400);
    const { token } = (await request.json()) as { token: string };
    if (token !== "ok") return problema(410, "Este link expirou", "token_expired");
    const c = contaAtual() ?? contas.get("mariana@email.com")!;
    c.me = { ...c.me, emailVerified: true };
    salvaContas();
    return HttpResponse.json(c.me);
  }),

  http.post(url("/auth/email/resend"), () => (contaAtual() ? new HttpResponse(null, { status: 204 }) : semSessao())),

  http.get(url("/genres"), () => HttpResponse.json({ items: generos })),

  http.put(url("/me/genres"), async ({ request }) => {
    const c = contaAtual();
    if (!c) return semSessao();
    const { genreIds } = (await request.json()) as { genreIds: string[] };
    c.me = { ...c.me, onboarding: { genresChosen: true, favoriteGenreIds: genreIds } };
    salvaContas();
    return HttpResponse.json(c.me);
  }),

  http.get(url("/channels/suggested"), () => {
    const vistos = new Map<string, (typeof novelas)[number]["channel"] & { novelaCount: number; genreIds: string[] }>();
    for (const n of novelas) {
      const atual = vistos.get(n.channel.id);
      vistos.set(n.channel.id, {
        ...n.channel,
        novelaCount: (atual?.novelaCount ?? 0) + 1,
        genreIds: [...new Set([...(atual?.genreIds ?? []), ...n.genres.map((g) => g.id)])],
      });
    }
    return HttpResponse.json({ items: [...vistos.values()] });
  }),

  http.post(url("/channels/:id/follow"), () => (contaAtual() ? new HttpResponse(null, { status: 204 }) : semSessao())),

  http.post(url("/me/guardian-invite"), () =>
    HttpResponse.json({ status: "sent", expiresAt: new Date(Date.now() + 7 * 864e5).toISOString() }),
  ),

  http.post(url("/consents"), () => new HttpResponse(null, { status: 204 })),
];

export { b64 as tokenDeEmail };
