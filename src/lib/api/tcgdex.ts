import { z } from "zod";

import { TCGDEX_BASE_URL } from "@/lib/constants";
import { cardBriefSchema, cardDetailSchema } from "@/lib/schemas/card.schema";
import { serieBriefSchema, serieDetailSchema } from "@/lib/schemas/serie.schema";
import { setBriefSchema, setDetailSchema } from "@/lib/schemas/set.schema";
import type { CardBrief, CardDetail } from "@/types/card";
import type { Language } from "@/types/language";
import type { SerieBrief, SerieDetail } from "@/types/serie";
import type { SetBrief, SetDetail } from "@/types/set";

const DEFAULT_REVALIDATE_SECONDS = 60 * 60 * 6;
const LIST_REVALIDATE_SECONDS = 60 * 60 * 24;

interface FetchOptions {
  revalidate?: number;
}

async function fetchJson<T>(
  path: string,
  schema: z.ZodType<T>,
  { revalidate = DEFAULT_REVALIDATE_SECONDS }: FetchOptions = {},
): Promise<T> {
  const url = `${TCGDEX_BASE_URL}${path}`;
  const response = await fetch(url, { next: { revalidate } });
  if (!response.ok) {
    throw new Error(`TCGdex request failed: ${response.status} ${response.statusText} (${url})`);
  }
  const json: unknown = await response.json();
  return schema.parse(json);
}

export async function fetchSeries(lang: Language): Promise<SerieBrief[]> {
  return fetchJson(`/${lang}/series`, z.array(serieBriefSchema), {
    revalidate: LIST_REVALIDATE_SECONDS,
  });
}

export async function fetchSerie(lang: Language, serieId: string): Promise<SerieDetail> {
  return fetchJson(`/${lang}/series/${encodeURIComponent(serieId)}`, serieDetailSchema, {
    revalidate: LIST_REVALIDATE_SECONDS,
  });
}

export async function fetchSets(lang: Language): Promise<SetBrief[]> {
  return fetchJson(`/${lang}/sets`, z.array(setBriefSchema), {
    revalidate: LIST_REVALIDATE_SECONDS,
  });
}

export async function fetchSet(lang: Language, setId: string): Promise<SetDetail> {
  return fetchJson(`/${lang}/sets/${encodeURIComponent(setId)}`, setDetailSchema, {
    revalidate: LIST_REVALIDATE_SECONDS,
  });
}

export async function fetchCard(lang: Language, cardId: string): Promise<CardDetail> {
  return fetchJson(`/${lang}/cards/${encodeURIComponent(cardId)}`, cardDetailSchema);
}

export async function fetchCardByLocalId(
  lang: Language,
  setId: string,
  localId: string,
): Promise<CardDetail> {
  return fetchJson(
    `/${lang}/sets/${encodeURIComponent(setId)}/${encodeURIComponent(localId)}`,
    cardDetailSchema,
  );
}

export async function searchCards(lang: Language, query: string): Promise<CardBrief[]> {
  const trimmed = query.trim();
  if (trimmed.length === 0) return [];
  const params = new URLSearchParams({ name: `like:${trimmed}` });
  return fetchJson(`/${lang}/cards?${params.toString()}`, z.array(cardBriefSchema), {
    revalidate: 60 * 10,
  });
}

/**
 * Build the public asset URL for a TCGdex card image.
 */
export function buildCardImageUrl(
  image: string,
  variant: "low" | "high" = "high",
  extension: "webp" | "png" | "jpg" = "webp",
): string {
  return `${image}/${variant}.${extension}`;
}
