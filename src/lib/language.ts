import "server-only";

import { cookies } from "next/headers";

import { DEFAULT_LANGUAGE, LANGUAGE_COOKIE, SUPPORTED_LANGUAGES } from "@/lib/constants";
import type { Language } from "@/types/language";

function isLanguage(value: string | null | undefined): value is Language {
  return typeof value === "string" && (SUPPORTED_LANGUAGES as readonly string[]).includes(value);
}

/**
 * Resolve the active catalog language from the request cookie, server-side.
 */
export async function getLanguage(): Promise<Language> {
  const store = await cookies();
  const value = store.get(LANGUAGE_COOKIE)?.value ?? null;
  return isLanguage(value) ? value : DEFAULT_LANGUAGE;
}
