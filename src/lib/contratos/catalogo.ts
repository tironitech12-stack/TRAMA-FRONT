import { z } from "zod";
import { AgeRating, ChannelRef, Genre, ID, ImageAsset, ISODate, Money, Paginated } from "./comum";

/** Catálogo: novelas, temporadas, episódios e ofertas do paywall (02 §6). */

export const NovelaSummary = z.object({
  id: ID,
  slug: z.string(),
  title: z.string(),
  logline: z.string().optional(),
  cover: ImageAsset, // 16:9
  poster: ImageAsset.optional(), // 2:3
  genres: z.array(Genre),
  ageRating: AgeRating,
  contentDescriptors: z.array(z.string()),
  aiGenerated: z.boolean(),
  runStatus: z.enum(["ongoing", "completed"]),
  format: z.enum(["series", "miniseries", "single"]),
  channel: ChannelRef,
  stats: z.object({ views: z.number(), episodes: z.number(), followers: z.number() }),
  badges: z.array(z.enum(["new", "trending", "new_episode"])).optional(),
});
export type NovelaSummary = z.infer<typeof NovelaSummary>;

export const SeasonSummary = z.object({
  id: ID,
  number: z.number().int(),
  title: z.string().optional(),
  episodeCount: z.number().int(),
  price: Money.optional(),
});
export type SeasonSummary = z.infer<typeof SeasonSummary>;

export const Novela = NovelaSummary.extend({
  synopsis: z.string(),
  language: z.string(),
  tags: z.array(z.string()),
  seasons: z.array(SeasonSummary),
  monetization: z.object({
    freeEpisodes: z.number().int(),
    pricePerEpisode: Money.optional(),
  }),
  publishedAt: ISODate.optional(),
});
export type Novela = z.infer<typeof Novela>;

export const EpisodeSummary = z.object({
  id: ID,
  novelaId: ID,
  seasonId: ID,
  number: z.number().int(),
  code: z.string(), // "t1e04"
  title: z.string(),
  thumbnail: ImageAsset,
  durationSec: z.number().int(),
  access: z.enum(["free", "paid"]),
  price: Money.optional(),
  stats: z.object({ views: z.number(), likes: z.number(), comments: z.number() }),
  viewer: z
    .object({ locked: z.boolean(), liked: z.boolean(), progressSec: z.number().optional() })
    .optional(),
});
export type EpisodeSummary = z.infer<typeof EpisodeSummary>;

/** Opção do paywall. "Temporada" desbloqueia só os episódios restantes (PD6). */
export const Offer = z.object({
  id: ID,
  kind: z.enum(["episode", "season", "bundle"]),
  title: z.string(),
  description: z.string(),
  price: Money,
  compareAt: Money.optional(),
  recommended: z.boolean(),
  unlocks: z.object({ episodeIds: z.array(ID), seasonId: ID.optional() }),
});
export type Offer = z.infer<typeof Offer>;

export const NovelaList = Paginated(NovelaSummary);
export const EpisodeList = Paginated(EpisodeSummary);
export const OfferList = z.object({ items: z.array(Offer) });
