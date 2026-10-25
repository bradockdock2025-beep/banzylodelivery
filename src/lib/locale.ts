// Shared between the server (layout.tsx reads the cookie via next/headers)
// and the client (LanguageSelector.tsx writes it via document.cookie) — one
// source of truth for the cookie name and the valid set, so they can't drift.
export const LOCALES = ["pt", "en", "fr", "es"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "pt";
export const LOCALE_COOKIE = "locale";

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (LOCALES as readonly string[]).includes(value);
}

export const LOCALE_LABELS: Record<Locale, { flag: string; code: string; name: string }> = {
  pt: { flag: "🇵🇹", code: "PT", name: "Português" },
  en: { flag: "🇬🇧", code: "EN", name: "English" },
  fr: { flag: "🇫🇷", code: "FR", name: "Français" },
  es: { flag: "🇪🇸", code: "ES", name: "Español" },
};

// Plain module function, not inlined at the call site — a direct
// `document.cookie = …` assignment inside a component/event-handler body
// trips this project's react-hooks/immutability lint rule ("modifying a
// variable defined outside a component or hook"); wrapping it here keeps
// the mutation out of component bodies entirely, same reasoning the
// existing customer-session.ts already applies to localStorage writes.
export function setLocaleCookie(locale: Locale): void {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; SameSite=Lax`;
}
