import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "@/mocks/servidor";
import { api, ApiError } from "./cliente";
import { novelaQuery, novelasQuery, ofertasQuery } from "./catalogo";
import { Novela } from "@/lib/contratos/catalogo";

const rodar = <T,>(q: { queryFn?: unknown }) =>
  (q.queryFn as (ctx: { signal: AbortSignal }) => Promise<T>)({ signal: new AbortController().signal });

describe("cliente da API sobre os mocks", () => {
  it("lista novelas validando o contrato", async () => {
    const r = await rodar<{ items: { slug: string }[] }>(novelasQuery());
    expect(r.items.map((n) => n.slug)).toContain("confusao-na-feira");
  });

  it("filtra por gênero e unifica Humor como Comédia", async () => {
    const r = await rodar<{ items: { genres: { slug: string }[] }[] }>(novelasQuery({ genre: "comedia" }));
    expect(r.items.length).toBeGreaterThan(0);
    expect(r.items.every((n) => n.genres.some((g) => g.slug === "comedia"))).toBe(true);
  });

  it("transforma 404 em ApiError com código", async () => {
    await expect(rodar(novelaQuery("nao-existe"))).rejects.toMatchObject({
      name: "ApiError",
      status: 404,
      code: "novela_not_found",
    });
  });

  it("acusa quando o backend quebra o contrato", async () => {
    server.use(http.get("*/api/v1/novelas/:slug", () => HttpResponse.json({ id: 1 })));
    const erro = (await rodar(novelaQuery("qualquer")).catch((e: unknown) => e)) as ApiError;
    expect(erro).toBeInstanceOf(ApiError);
    expect(erro.code).toBe("contract_mismatch");
  });

  it("erro de servidor é repetível, 4xx não", () => {
    expect(new ApiError({ title: "x", status: 503 }).repetivel).toBe(true);
    expect(new ApiError({ title: "x", status: 404 }).repetivel).toBe(false);
  });
});

describe("ofertas do paywall", () => {
  it("temporada desbloqueia só os episódios restantes e vem recomendada", async () => {
    const novela = await api("/novelas/confusao-na-feira", { schema: Novela });
    const { items } = await rodar<{ items: { kind: string; recommended: boolean; unlocks: { episodeIds: string[] } }[] }>(
      ofertasQuery(novela.id),
    );
    const ep = items.find((o) => o.kind === "episode")!;
    const temp = items.find((o) => o.kind === "season")!;
    expect(ep.unlocks.episodeIds).toHaveLength(1);
    expect(temp.recommended).toBe(true);
    expect(temp.unlocks.episodeIds.length).toBe(novela.stats.episodes - novela.monetization.freeEpisodes);
  });
});
