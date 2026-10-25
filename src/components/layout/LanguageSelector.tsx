"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { LOCALES, LOCALE_LABELS, setLocaleCookie, type Locale } from "@/lib/locale";
import type { MainNavRegionApi } from "@/types/api/main-nav";

// Nav-row region/language selector (Home Redesign V2 template §5): the
// trigger shows the store's region (rounded Angola flag + "AO" + chevron);
// the dropdown still switches the interface language, same as before.
export default function LanguageSelector({ locale, region }: { locale: Locale; region: MainNavRegionApi }) {
  const [isOpen, setIsOpen] = useState(false);

  function selectLocale(next: Locale) {
    if (next === locale) {
      setIsOpen(false);
      return;
    }
    setLocaleCookie(next);
    // A hard reload, not router.refresh(): several client components down
    // the tree (e.g. CategoryPageBody.tsx) copy their initial server props
    // into local state once and would otherwise keep showing the old
    // locale's data until some unrelated interaction forced a refetch.
    window.location.reload();
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label={`${region.name} — idioma: ${LOCALE_LABELS[locale].name}`}
        className="flex items-center gap-[14px] text-[15px] font-medium text-ink hover:text-black/70"
      >
        {region.code === "AO" && <AngolaFlag />}
        <span>{region.code}</span>
        <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`} strokeWidth={2.5} />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} aria-hidden />
          <ul
            role="listbox"
            aria-label="Idioma"
            className="absolute right-0 top-full z-50 mt-3 w-44 rounded-md border border-neutral-200 bg-white py-1 shadow-lg"
          >
            {LOCALES.map((l) => (
              <li key={l}>
                <button
                  type="button"
                  role="option"
                  aria-selected={l === locale}
                  onClick={() => selectLocale(l)}
                  className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-neutral-50 ${
                    l === locale ? "font-semibold" : ""
                  }`}
                >
                  <span aria-hidden>{LOCALE_LABELS[l].flag}</span>
                  {LOCALE_LABELS[l].name}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

// Rounded-square Angola flag as drawn in the template (red over black,
// yellow emblem). Inline SVG rather than the 🇦🇴 emoji, which renders as a
// wavy flag on macOS and as plain "AO" letters on Windows.
function AngolaFlag() {
  return (
    <svg width="23" height="21" viewBox="0 0 23 21" aria-hidden className="shrink-0">
      <defs>
        <clipPath id="ao-flag-clip">
          <rect width="23" height="21" rx="4" />
        </clipPath>
      </defs>
      <g clipPath="url(#ao-flag-clip)">
        <rect width="23" height="10.5" fill="#CC092F" />
        <rect y="10.5" width="23" height="10.5" fill="#000" />
        <path d="M9.2 6.4a4.6 4.6 0 1 0 5.9 6.6" fill="none" stroke="#FFCB00" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M9.8 14.2 14.6 8.6l.9.8-4.7 5.6-1.6.6.6-1.4Z" fill="#FFCB00" />
        <path d="m11.1 7.5.45 1.2h1.25l-1 .75.38 1.2-1.08-.73-1.04.73.37-1.2-1-.75h1.25Z" fill="#FFCB00" />
      </g>
    </svg>
  );
}
