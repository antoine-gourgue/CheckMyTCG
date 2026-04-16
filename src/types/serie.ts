import type { serieBriefSchema, serieDetailSchema } from "@/lib/schemas/serie.schema";

import type { z } from "zod";

export type SerieBrief = z.infer<typeof serieBriefSchema>;
export type SerieDetail = z.infer<typeof serieDetailSchema>;
