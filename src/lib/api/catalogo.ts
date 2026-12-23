import { queryOptions } from "@tanstack/react-query";
import { AppConfig } from "@/lib/contratos/comum";
import { EpisodeList, Novela, NovelaList, OfferList } from "@/lib/contratos/catalogo";
import { api } from "./cliente";

/**
 * Endpoints do catálogo + chaves do TanStack Query (02 §8).
 * Convenção de chave: [domínio, recurso, ...parâmetros].
 */

export const chaves = {
  config: ["app", "config"] as const,
  novelas: (filtro: { genre?: string; q?: string; sort?: string } = {}) => ["catalogo", "novelas", filtro] as const,
  novela: (slug: string) => ["catalogo", "novela", slug] as const,
  episodios: (novelaId: string, seasonId?: string) => ["catalogo", "episodios", novelaId, seasonId ?? "all"] as const,
  ofertas: (novelaId: string, episodeId?: string) => ["pagamentos", "ofertas", novelaId, episodeId ?? ""] as const,
};

export const configQuery = () =>
  queryOptions({
    queryKey: chaves.config,
    queryFn: ({ signal }) => api("/config", { schema: AppConfig, signal }),
    staleTime: 60 * 60 * 1000,
  });

export const novelasQuery = (filtro: { genre?: string; q?: string; sort?: string } = {}) =>
  queryOptions({
    queryKey: chaves.novelas(filtro),
    queryFn: ({ signal }) => api("/novelas", { schema: NovelaList, query: filtro, signal }),
  });

export const novelaQuery = (slug: string) =>
  queryOptions({
    queryKey: chaves.novela(slug),
    queryFn: ({ signal }) => api(`/novelas/${encodeURIComponent(slug)}`, { schema: Novela, signal }),
  });

export const episodiosQuery = (novelaId: string, seasonId?: string) =>
  queryOptions({
    queryKey: chaves.episodios(novelaId, seasonId),
    queryFn: ({ signal }) =>
      api(`/novelas/${novelaId}/episodes`, { schema: EpisodeList, query: { seasonId }, signal }),
  });

export const ofertasQuery = (novelaId: string, episodeId?: string) =>
  queryOptions({
    queryKey: chaves.ofertas(novelaId, episodeId),
    queryFn: ({ signal }) => api("/offers", { schema: OfferList, query: { novelaId, episodeId }, signal }),
  });
