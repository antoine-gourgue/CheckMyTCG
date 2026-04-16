import { z } from "zod";

import { setBriefSchema } from "./set.schema";

export const serieBriefSchema = z.object({
  id: z.string(),
  name: z.string(),
  logo: z.string().optional(),
});

export const serieDetailSchema = serieBriefSchema.extend({
  sets: z.array(setBriefSchema).optional(),
});
