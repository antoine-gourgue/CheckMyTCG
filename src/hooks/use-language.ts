"use client";

import { useCallback, useSyncExternalStore } from "react";

import { useRouter } from "next/navigation";

import { DEFAULT_LANGUAGE, LANGUAGE_COOKIE, SUPPORTED_LANGUAGES } from "@/lib/constants";
import type { Language } from "@/types/language";

const CHANGE_EVENT = "checkmytcg:language";

function isLanguage(value: string | null): value is Language {
  return value !== null && (SUPPORTED_LANGUAGES as readonly string[]).includes(value);
}

function readCookie(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.split("; ").find((row) => row.startsWith(`${LANGUAGE_COOKIE}=`));
  return match ? decodeURIComponent(match.split("=")[1] ?? "") : null;
}

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener(CHANGE_EVENT, callback);
  return () => window.removeEventListener(CHANGE_EVENT, callback);
}

function getSnapshot(): string | null {
  return readCookie();
}

function getServerSnapshot(): string | null {
  return null;
}

/**
 * Read and persist the user's preferred catalog language via cookie.
 */
export function useLanguage(): { language: Language; setLanguage: (next: Language) => void } {
  const router = useRouter();
  const stored = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const language: Language = isLanguage(stored) ? stored : DEFAULT_LANGUAGE;

  const setLanguage = useCallback(
    (next: Language) => {
      if (typeof document === "undefined") return;
      const maxAge = 60 * 60 * 24 * 365;
      document.cookie = `${LANGUAGE_COOKIE}=${next}; path=/; max-age=${maxAge}; SameSite=Lax`;
      window.dispatchEvent(new Event(CHANGE_EVENT));
      router.refresh();
    },
    [router],
  );

  return { language, setLanguage };
}
