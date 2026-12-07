import { useSyncExternalStore } from "react";
import french from "../locales/fr.json";

export type Language = "en" | "fr";
const STORAGE_KEY = "sikafields-language";
const listeners = new Set<() => void>();
let language: Language = "en";
try {
  const requested = new URLSearchParams(window.location.search).get("lang");
  if (requested === "en" || requested === "fr") language = requested;
  else if (localStorage.getItem(STORAGE_KEY) === "fr") language = "fr";
} catch {
  // Translation still works when browser storage is disabled.
}

export function getLanguage(): Language {
  return language;
}

export function setLanguage(next: Language): void {
  language = next;
  document.documentElement.lang = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Keep the selection for this tab when storage is unavailable.
  }
  const url = new URL(window.location.href);
  if (url.searchParams.has("lang")) {
    url.searchParams.set("lang", next);
    window.history.replaceState(window.history.state, "", url);
  }
  listeners.forEach((notify) => notify());
}

export function useLanguage(): Language {
  return useSyncExternalStore(
    (notify) => {
      listeners.add(notify);
      return () => { listeners.delete(notify); };
    },
    getLanguage,
    () => "en",
  );
}

const dictionary: Record<string, string> = french;

/** Translate display text only; identifiers, URLs and application data stay unchanged. */
export function translate(text: string, locale = language): string {
  if (locale !== "fr") return text;
  const normalized = text.replace(/\s+/g, " ").trim();
  const translation = dictionary[normalized]
    ?? (/^\d+ posts$/.test(normalized) ? normalized.replace(" posts", " publications") : undefined)
    ?? (/^\d+ of \d+ posts$/.test(normalized) ? normalized.replace(" of ", " sur ").replace(" posts", " publications") : undefined)
    ?? (/^[\d,.]+ of [\d,.]+ ha$/.test(normalized) ? normalized.replace(" of ", " sur ") : undefined)
    ?? (/^Pending of [\d,.]+ ha$/.test(normalized) ? normalized.replace("Pending of ", "En attente sur ") : undefined);
  if (!translation) return text;
  const leading = text.match(/^\s*/)?.[0] ?? "";
  const trailing = text.match(/\s*$/)?.[0] ?? "";
  return `${leading}${translation}${trailing}`;
}

export function isPublicLanguageEnabled(): boolean {
  return !/\/admin(?:\/|$)|\/studio(?:\/|$)|\/sign-(?:in|up)(?:\/|$)/.test(window.location.pathname);
}

/** Search both source and displayed copy, with accents optional. */
export function matchesLocalizedSearch(query: string, texts: string[]): boolean {
  const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const needle = normalize(query);
  return texts.some((value) => normalize(value).includes(needle) || normalize(translate(value)).includes(needle));
}
