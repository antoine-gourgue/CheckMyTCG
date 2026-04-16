"use client";

import { useCallback, useSyncExternalStore } from "react";

import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES } from "@/lib/constants";
import type { Language } from "@/types/language";

const STORAGE_KEY = "checkmytcg.language";

function isLanguage(value: string | null): value is Language {
  return value !== null && (SUPPORTED_LANGUAGES as readonly string[]).includes(value);
}

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getSnapshot(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(STORAGE_KEY);
}

function getServerSnapshot(): string | null {
  return null;
}

/**
 * Read and persist the user's preferred catalog language.
 */
export function useLanguage(): { language: Language; setLanguage: (next: Language) => void } {
  const stored = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const language: Language = isLanguage(stored) ? stored : DEFAULT_LANGUAGE;

  const setLanguage = useCallback((next: Language) => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEY, next);
    window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY, newValue: next }));
  }, []);

  return { language, setLanguage };
}
