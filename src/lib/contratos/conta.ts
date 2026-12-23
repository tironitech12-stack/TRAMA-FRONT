import { z } from "zod";
import { ChannelRef, Genre, ID, ImageAsset, ISODate } from "./comum";

/** Conta do usuário e autenticação (02 §6 e §6.1). */

export const AgeBand = z.enum(["under_min", "minor", "16_17", "adult"]);
export type AgeBand = z.infer<typeof AgeBand>;

export const PurchaseBlocked = z.enum(["age", "guardian_approval", "no_document"]).nullable();

export const Me = z.object({
  id: ID,
  username: z.string(),
  displayName: z.string(),
  avatar: ImageAsset.optional(),
  email: z.string(),
  emailVerified: z.boolean(),
  roles: z.array(z.enum(["viewer", "creator", "admin"])),
  ageBand: AgeBand,
  accountStatus: z.enum(["active", "pending_guardian", "suspended"]),
  onboarding: z.object({ genresChosen: z.boolean(), favoriteGenreIds: z.array(ID) }),
  creator: z
    .object({ channelId: ID, status: z.enum(["onboarding", "active", "suspended"]) })
    .optional(),
  protections: z.object({
    privateByDefault: z.boolean(),
    personalizedRecs: z.boolean(),
    purchaseBlocked: PurchaseBlocked,
  }),
  consents: z.object({ marketingEmail: z.boolean(), personalization: z.boolean(), updatedAt: ISODate }),
  createdAt: ISODate,
});
export type Me = z.infer<typeof Me>;

/** Resposta de login/cadastro/reset: o token fica só em cookie httpOnly (02 §5.2). */
export const AuthResult = z.object({ user: Me, isNew: z.boolean().optional() });

export const GenreList = z.object({ items: z.array(Genre) });

export const SuggestedChannel = ChannelRef.extend({
  novelaCount: z.number().int(),
  genreIds: z.array(ID),
});
export const SuggestedChannelList = z.object({ items: z.array(SuggestedChannel) });
export type SuggestedChannel = z.infer<typeof SuggestedChannel>;

export const ResetTokenStatus = z.object({ valid: z.boolean(), email: z.string().optional() });
export const GuardianInvite = z.object({ status: z.literal("sent"), expiresAt: ISODate });

export const ConsentChoices = z.object({
  analytics: z.boolean(),
  personalization: z.boolean(),
  marketing: z.boolean(),
});
export type ConsentChoices = z.infer<typeof ConsentChoices>;

/** Corpo vazio (204) — o cliente devolve undefined. */
export const Vazio = z.undefined();
