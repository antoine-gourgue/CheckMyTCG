import type { cardBriefSchema, cardDetailSchema } from "@/lib/schemas/card.schema";

import type { z } from "zod";

export type CardBrief = z.infer<typeof cardBriefSchema>;
export type CardDetail = z.infer<typeof cardDetailSchema>;
