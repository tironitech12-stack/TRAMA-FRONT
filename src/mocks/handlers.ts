import { http, HttpResponse, delay } from "msw";
import { API_BASE } from "@/lib/api/cliente";
import { config, episodiosDe, novelas, ofertasPara } from "./seeds";
import { handlersConta } from "./conta";

/**
 * Handlers do MSW: simulam o backend até ele existir (02 §9).
 * Para trocar pelo backend real: NEXT_PUBLIC_API_MOCKING=off e NEXT_PUBLIC_API_URL=https://api...
 * Cenários de teste: adicione ?cenario=vazio|erro|lento a qualquer chamada.
 */

const url = (p: string) => `*${API_BASE.replace(/^https?:\/\/[^/]+/, "")}${p}`;

const problema = (status: number, title: string, code?: string) =>
  HttpResponse.json({ title, status, code }, { status, headers: { "Content-Type": "application/problem+json" } });

async function cenario(request: Request) {
  const c = new URL(request.url).searchParams.get("cenario");
  if (c === "lento") await delay(2500);
  if (c === "erro") return problema(500, "Erro simulado", "mock_error");
  return c;
}

export const handlers = [
  ...handlersConta(url),

  http.get(url("/config"), () => HttpResponse.json(config)),

  http.get(url("/novelas"), async ({ request }) => {
    const c = await cenario(request);
    if (c instanceof Response) return c;
    if (c === "vazio") return HttpResponse.json({ items: [], nextCursor: null });
    const p = new URL(request.url).searchParams;
    const genero = p.get("genre");
    const q = p.get("q")?.toLocaleLowerCase("pt-BR");
    const items = novelas.filter(
      (n) =>
        (!genero || n.genres.some((g) => g.slug === genero)) &&
        (!q || n.title.toLocaleLowerCase("pt-BR").includes(q) || n.channel.name.toLocaleLowerCase("pt-BR").includes(q)),
    );
    return HttpResponse.json({ items, nextCursor: null });
  }),

  http.get(url("/novelas/:slug"), async ({ request, params }) => {
    const c = await cenario(request);
    if (c instanceof Response) return c;
    const n = novelas.find((x) => x.slug === params.slug || x.id === params.slug);
    return n ? HttpResponse.json(n) : problema(404, "Novela não encontrada", "novela_not_found");
  }),

  http.get(url("/novelas/:id/episodes"), async ({ request, params }) => {
    const c = await cenario(request);
    if (c instanceof Response) return c;
    return HttpResponse.json({ items: episodiosDe(String(params.id)), nextCursor: null });
  }),

  http.get(url("/offers"), ({ request }) => {
    const p = new URL(request.url).searchParams;
    const novelaId = p.get("novelaId");
    if (!novelaId) return problema(400, "novelaId é obrigatório", "validation_error");
    return HttpResponse.json({ items: ofertasPara(novelaId, p.get("episodeId") ?? undefined) });
  }),
];
