import type { AppConfig, Genre } from "@/lib/contratos/comum";
import type { EpisodeSummary, Novela, Offer } from "@/lib/contratos/catalogo";
import { novelas as dadosTela, tituloEpisodio, type Novela as NovelaTela } from "@/lib/mocks/dados";

/**
 * Seeds do MSW no formato dos contratos da API.
 * Derivados de src/lib/mocks/dados.ts (os dados que as telas atuais usam), para existir
 * uma fonte só até cada tela migrar para o cliente da API.
 */

const img = (url: string, width = 1280, height = 720, alt?: string) => ({ url, width, height, alt });
const brl = (amountCents: number) => ({ amountCents, currency: "BRL" as const });

// "Humor" e "Comédia" viram um gênero só: Comédia (PD12).
const generos: Record<string, Genre> = {
  comedia: { id: "g-comedia", slug: "comedia", name: "Comédia", color: "#F43F5E" },
  drama: { id: "g-drama", slug: "drama", name: "Drama" },
  fantasia: { id: "g-fantasia", slug: "fantasia", name: "Fantasia" },
  surreal: { id: "g-surreal", slug: "surreal", name: "Surreal" },
};
const generoDe = (g: NovelaTela["genero"]) =>
  g === "Humor" || g === "Comédia" ? generos.comedia : generos[g.toLowerCase()] ?? generos.drama;

export const config: AppConfig = {
  minAge: 16,
  guardianFlowEnabled: false,
  premiumEnabled: false,
  freeEpisodes: { min: 1, max: 5, default: 3 },
  refundWindowDays: 7,
  payoutMinimum: brl(2000),
  seller: { legalName: "TRAMA Tecnologia Ltda. (exemplo)", cnpj: "00.000.000/0001-00" },
};

function paraNovela(n: NovelaTela, i: number): Novela {
  const id = `n-${i + 1}`;
  return {
    id,
    slug: n.slug,
    title: n.titulo,
    logline: n.sinopse.split(/(?<=[.!?])\s/)[0],
    cover: img(n.wide, 1280, 720, n.titulo),
    poster: img(n.capa, 800, 1200, n.titulo),
    genres: [generoDe(n.genero)],
    ageRating: n.classificacao,
    contentDescriptors: [],
    aiGenerated: true,
    runStatus: "ongoing",
    format: "series",
    channel: {
      id: `ch-${n.criador.handle}`,
      handle: n.criador.handle,
      name: n.criador.nome,
      avatar: img(n.criador.avatar, 256, 256, n.criador.nome),
      isVerified: n.criador.verificado,
    },
    stats: { views: n.visualizacoes, episodes: n.episodios, followers: Math.round(n.visualizacoes / 7) },
    badges: n.emAlta ? ["trending"] : undefined,
    synopsis: n.sinopse,
    language: "pt-BR",
    tags: n.tags,
    seasons: [{ id: `${id}-t1`, number: 1, episodeCount: n.episodios, price: brl(n.precoTemporadaCentavos) }],
    monetization: { freeEpisodes: n.gratis, pricePerEpisode: brl(n.precoEpisodioCentavos) },
    publishedAt: "2026-11-01T19:00:00-03:00",
  };
}

export const novelas: Novela[] = dadosTela.map(paraNovela);
const telaPorId = new Map(novelas.map((n, i) => [n.id, dadosTela[i]]));

const miniaturas = ["/img/ep01.jpg", "/img/ep02.jpg", "/img/ep08.jpg", "/img/ep09.jpg", "/img/ep10.jpg"];

export function episodiosDe(novelaId: string, comprados: Set<string> = new Set()): EpisodeSummary[] {
  const n = novelas.find((x) => x.id === novelaId);
  const t = telaPorId.get(novelaId);
  if (!n || !t) return [];
  return Array.from({ length: n.stats.episodes }, (_, k) => {
    const numero = k + 1;
    const id = `${novelaId}-e${numero}`;
    const pago = numero > n.monetization.freeEpisodes;
    return {
      id,
      novelaId,
      seasonId: n.seasons[0].id,
      number: numero,
      code: `t1e${String(numero).padStart(2, "0")}`,
      title: tituloEpisodio(t, numero),
      thumbnail: img(miniaturas[k % miniaturas.length], 640, 360),
      durationSec: 120 + ((numero * 37) % 90),
      access: pago ? "paid" : "free",
      price: pago ? n.monetization.pricePerEpisode : undefined,
      stats: { views: Math.max(0, n.stats.views - k * 3100), likes: 900 - k * 11, comments: 120 - k },
      viewer: { locked: pago && !comprados.has(id), liked: false },
    };
  });
}

/** Ofertas do paywall: próximo episódio bloqueado + o restante da temporada (PD6). */
export function ofertasPara(novelaId: string, episodeId?: string): Offer[] {
  const n = novelas.find((x) => x.id === novelaId);
  if (!n) return [];
  const bloqueados = episodiosDe(novelaId).filter((e) => e.viewer?.locked);
  if (bloqueados.length === 0) return [];
  const alvo = bloqueados.find((e) => e.id === episodeId) ?? bloqueados[0];
  const restantes = bloqueados.filter((e) => e.number >= alvo.number);
  const precoEp = n.monetization.pricePerEpisode ?? brl(290);
  const precoTemp = n.seasons[0].price ?? brl(1490);
  const nn = (x: number) => String(x).padStart(2, "0");
  return [
    {
      id: `of-${alvo.id}`,
      kind: "episode",
      title: "Próximo episódio",
      description: `Desbloqueia o Episódio ${nn(alvo.number)} (1 episódio)`,
      price: precoEp,
      recommended: false,
      unlocks: { episodeIds: [alvo.id] },
    },
    {
      id: `of-${n.seasons[0].id}-${alvo.number}`,
      kind: "season",
      title: "Temporada completa",
      description: `Desbloqueia os Episódios ${nn(alvo.number)} ao ${nn(restantes.at(-1)!.number)} (${restantes.length} episódios)`,
      price: precoTemp,
      compareAt: brl(precoEp.amountCents * restantes.length),
      recommended: true,
      unlocks: { episodeIds: restantes.map((e) => e.id), seasonId: n.seasons[0].id },
    },
  ];
}
