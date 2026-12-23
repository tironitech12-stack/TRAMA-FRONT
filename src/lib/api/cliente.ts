import type { z } from "zod";
import { Problem } from "@/lib/contratos/comum";

/**
 * Cliente HTTP único do app (02 §5).
 * - Base vem de NEXT_PUBLIC_API_URL (padrão "/api/v1", interceptado pelo MSW enquanto não há backend).
 * - Toda resposta é validada com Zod: se o backend mudar o contrato, o erro aparece aqui, não na tela.
 * - Erros viram ApiError tipado (RFC 9457). Refresh de token entra na Fase 1, junto com o login.
 */

export const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "/api/v1").replace(/\/$/, "");

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly fieldErrors?: Record<string, string[]>;

  constructor(problem: Problem) {
    super(problem.detail ?? problem.title);
    this.name = "ApiError";
    this.status = problem.status;
    this.code = problem.code;
    this.fieldErrors = problem.errors;
  }

  /** Erros de rede/servidor podem ser repetidos; 4xx não. */
  get repetivel() {
    return this.status === 0 || this.status === 408 || this.status === 429 || this.status >= 500;
  }
}

type Opcoes<T extends z.ZodType> = {
  schema: T;
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined>;
  signal?: AbortSignal;
  headers?: Record<string, string>;
};

export function montaUrl(caminho: string, query?: Opcoes<z.ZodType>["query"]) {
  const base = /^https?:\/\//.test(API_BASE) ? API_BASE : `${origemAtual()}${API_BASE}`;
  const url = new URL(`${base}${caminho.startsWith("/") ? caminho : `/${caminho}`}`);
  for (const [k, v] of Object.entries(query ?? {})) if (v !== undefined) url.searchParams.set(k, String(v));
  return url.toString();
}

function origemAtual() {
  if (typeof window !== "undefined") return window.location.origin;
  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

export async function api<T extends z.ZodType>(caminho: string, op: Opcoes<T>): Promise<z.infer<T>> {
  if (typeof window !== "undefined") await import("@/mocks/iniciar").then((m) => m.iniciarMocks());

  let resp: Response;
  try {
    resp = await fetch(montaUrl(caminho, op.query), {
      method: op.method ?? "GET",
      signal: op.signal,
      credentials: "include", // tokens em cookie httpOnly (02 §4)
      headers: {
        Accept: "application/json",
        ...(op.body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...op.headers,
      },
      body: op.body !== undefined ? JSON.stringify(op.body) : undefined,
    });
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    throw new ApiError({ title: "Sem conexão", status: 0, detail: "Verifique sua internet e tente de novo." });
  }

  const corpo: unknown = resp.status === 204 ? undefined : await resp.json().catch(() => undefined);

  if (!resp.ok) {
    const p = Problem.safeParse(corpo);
    throw new ApiError(p.success ? p.data : { title: resp.statusText || "Erro", status: resp.status });
  }

  const r = op.schema.safeParse(corpo);
  if (!r.success) {
    throw new ApiError({
      title: "Resposta inesperada do servidor",
      status: 502,
      code: "contract_mismatch",
      detail: `${op.method ?? "GET"} ${caminho}: ${r.error.issues[0]?.path.join(".")} ${r.error.issues[0]?.message}`,
    });
  }
  return r.data;
}
