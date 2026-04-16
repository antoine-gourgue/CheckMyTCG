import type { Language } from "@/types/language";

export const APP_NAME = "CheckMyTCG";

export const LANGUAGE_COOKIE = "checkmytcg.lang";

export const TCGDEX_BASE_URL =
  process.env.NEXT_PUBLIC_TCGDEX_BASE_URL ?? "https://api.tcgdex.net/v2";

export const DEFAULT_LANGUAGE: Language =
  (process.env.NEXT_PUBLIC_DEFAULT_LANGUAGE as Language | undefined) ?? "fr";

export const SUPPORTED_LANGUAGES = ["fr", "en", "ja"] as const satisfies readonly Language[];

export const LANGUAGE_LABELS: Record<Language, string> = {
  fr: "Français",
  en: "English",
  ja: "日本語",
};

export const CARD_BACK_IMAGE: Record<Language, string> = {
  fr: "/card-backs/international.webp",
  en: "/card-backs/international.webp",
  ja: "/card-backs/japanese.webp",
};
