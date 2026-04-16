import { z } from "zod";

import { cardPricingSchema } from "./price.schema";

export const cardBriefSchema = z.object({
  id: z.string(),
  localId: z.union([z.string(), z.number()]).optional(),
  name: z.string(),
  image: z.string().nullable().optional(),
});

export const cardDetailSchema = cardBriefSchema.extend({
  category: z.string().optional(),
  rarity: z.string().optional(),
  illustrator: z.string().optional(),
  hp: z.number().optional(),
  types: z.array(z.string()).optional(),
  stage: z.string().optional(),
  suffix: z.string().optional(),
  set: z
    .object({
      id: z.string(),
      name: z.string(),
      logo: z.string().optional(),
      symbol: z.string().optional(),
      cardCount: z
        .object({
          total: z.number().optional(),
          official: z.number().optional(),
        })
        .optional(),
    })
    .optional(),
  variants: z
    .object({
      normal: z.boolean().optional(),
      reverse: z.boolean().optional(),
      holo: z.boolean().optional(),
      firstEdition: z.boolean().optional(),
      wPromo: z.boolean().optional(),
    })
    .optional(),
  pricing: cardPricingSchema.optional(),
});
