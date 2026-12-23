import { z } from "zod";

/**
 * Contratos compartilhados com o backend. Fonte: docs/plano/02-arquitetura.md §6.
 * Os nomes de campo seguem o plano (inglês, camelCase) para casar com a API.
 */

export const ID = z.string().min(1);
export const ISODate = z.string();

/** Dinheiro sempre em centavos — nunca float de reais. */
export const Money = z.object({
  amountCents: z.number().int().nonnegative(),
  currency: z.literal("BRL"),
});
export type Money = z.infer<typeof Money>;

export const ImageAsset = z.object({
  url: z.string(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  blurhash: z.string().optional(),
  alt: z.string().optional(),
});
export type ImageAsset = z.infer<typeof ImageAsset>;

/** Faixas da classificação indicativa vigentes (inclui a 6, criada em out/2025). */
export const AgeRating = z.enum(["L", "6", "10", "12", "14", "16", "18"]);
export type AgeRating = z.infer<typeof AgeRating>;

export const Genre = z.object({
  id: ID,
  slug: z.string(),
  name: z.string(),
  color: z.string().optional(),
});
export type Genre = z.infer<typeof Genre>;

export const ChannelRef = z.object({
  id: ID,
  handle: z.string(),
  name: z.string(),
  avatar: ImageAsset.optional(),
  isVerified: z.boolean(),
});
export type ChannelRef = z.infer<typeof ChannelRef>;

/** Lista paginada por cursor (§7: todas as listas usam cursor). */
export function Paginated<T extends z.ZodType>(item: T) {
  return z.object({
    items: z.array(item),
    nextCursor: z.string().nullable(),
  });
}

/** Erro no formato RFC 9457 (problem+json). */
export const Problem = z.object({
  type: z.string().optional(),
  title: z.string(),
  status: z.number().int(),
  detail: z.string().optional(),
  code: z.string().optional(),
  errors: z.record(z.string(), z.array(z.string())).optional(),
});
export type Problem = z.infer<typeof Problem>;

/**
 * Regras de negócio que NÃO ficam fixas no front (06 §6): o backend manda em /config.
 * Ex.: idade mínima, faixa de episódios grátis, prazo de reembolso, saque mínimo.
 */
export const AppConfig = z.object({
  minAge: z.number().int(),
  guardianFlowEnabled: z.boolean(),
  premiumEnabled: z.boolean(),
  freeEpisodes: z.object({ min: z.number().int(), max: z.number().int(), default: z.number().int() }),
  refundWindowDays: z.number().int(),
  payoutMinimum: Money,
  seller: z.object({ legalName: z.string(), cnpj: z.string() }),
});
export type AppConfig = z.infer<typeof AppConfig>;
