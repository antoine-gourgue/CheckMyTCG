import type { setBriefSchema, setDetailSchema } from "@/lib/schemas/set.schema";

import type { z } from "zod";

export type SetBrief = z.infer<typeof setBriefSchema>;
export type SetDetail = z.infer<typeof setDetailSchema>;
