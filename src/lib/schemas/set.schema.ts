import { z } from "zod";

import { cardBriefSchema } from "./card.schema";

export const setBriefSchema = z.object({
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
});

export const setDetailSchema = setBriefSchema.extend({
  releaseDate: z.string().optional(),
  legal: z
    .object({
      standard: z.boolean().optional(),
      expanded: z.boolean().optional(),
    })
    .optional(),
  serie: z
    .object({
      id: z.string(),
      name: z.string(),
      logo: z.string().optional(),
    })
    .optional(),
  cards: z.array(cardBriefSchema).optional(),
});
