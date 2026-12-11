import { useSyncExternalStore } from "react";
import { en } from "./en";
import { fr, type Dictionary } from "./fr";

export const LANGUAGES = ["fr", "en"] as const;
export type Language = (typeof LANGUAGES)[number];

/** French stays the site's language until the player picks another one. */
export const DEFAULT_LANGUAGE: Language = "fr";

/** Same prefix as the game's own keys (packages/game/src/ui/settings.ts). */
const STORAGE_KEY = "brick-blaster.language";

const DICTIONARIES: Record<Language, Dictionary> = { fr, en };

/** Locale of the Intl formats: British English writes dates day first, as French does. */
const LOCALES: Record<Language, string> = { fr: "fr-FR", en: "en-GB" };

export const isLanguage = (value: unknown): value is Language =>
  LANGUAGES.includes(value as Language);

/** Anything but a known language, or no storage at all (private mode, tests), reads as French. */
function readStored(): Language {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return isLanguage(stored) ? stored : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

let current: Language = readStored();
const listeners = new Set<() => void>();

const syncDocument = () => {
  if (typeof document !== "undefined") document.documentElement.lang = current;
};
syncDocument();

export const getLanguage = (): Language => current;

export function setLanguage(language: Language): void {
  if (language === current) return;
  current = language;
  try {
    window.localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // Without storage the choice lasts until the page is closed.
  }
  syncDocument();
  for (const listener of listeners) listener();
}

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

/** Current language; re-renders on setLanguage(). */
export function useLanguage(): Language {
  return useSyncExternalStore(subscribe, getLanguage, getLanguage);
}

/** The dictionary of the current language, for components. */
export const useT = (): Dictionary => DICTIONARIES[useLanguage()];

/**
 * The dictionary of the current language, for helpers called while a page renders: App
 * subscribes to the language, so every page renders again when it changes.
 */
export const t = (): Dictionary => DICTIONARIES[current];

export const locale = (): string => LOCALES[current];
