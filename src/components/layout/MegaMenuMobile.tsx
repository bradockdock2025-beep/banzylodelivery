"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { DynamicIcon, type IconName } from "lucide-react/dynamic";
import CategoryThumb from "./CategoryThumb";
import { useBodyScrollLock } from "@/lib/use-body-scroll-lock";
import { LOCALES, LOCALE_LABELS, setLocaleCookie, type Locale } from "@/lib/locale";
import type { NavigationMenuItemApi, NavigationMenuResponseApi } from "@/types/api/navigation";

// Full-screen two-screen panel (02_mega_menu_all_categories.md §6) — the
// AliExpress reference has no two-column hover panel on mobile, so this is
// the documented adaptation: screen 1 = top categories, tapping one slides
// to screen 2 = that category's Recommended/Shop By Brand/groups in a 4-col
// grid. Same isOpen/onClose contract as BottomSheet (Escape, scroll-lock,
// backdrop) but slides in from the left full-screen instead of up from the
// bottom — BottomSheet itself has no variant prop for that axis (checked),
// so this reimplements just that chrome rather than forcing a reuse.
export default function MegaMenuMobile({
  menu,
  isOpen,
  onClose,
  locale,
}: {
  menu: NavigationMenuResponseApi;
  isOpen: boolean;
  onClose: () => void;
  locale: Locale;
}) {
  const [activeSlug, setActiveSlug] = useState<string | null>(null);

  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  // Reset to screen 1 every time the panel opens — render-time comparison
  // (react.dev "adjusting state when a prop changes"), not a
  // useEffect+setState, to avoid the cascading-render lint error.
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) setActiveSlug(null);
  }

  const activeItem = menu.items.find((item) => item.slug === activeSlug) ?? null;

  function closeAll() {
    setActiveSlug(null);
    onClose();
  }

  return (
    <div className={`fixed inset-0 z-[60] lg:hidden ${isOpen ? "" : "pointer-events-none"}`} aria-hidden={!isOpen}>
      <div
        onClick={closeAll}
        className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${isOpen ? "opacity-100" : "opacity-0"}`}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="All Categories"
        className={`absolute inset-y-0 left-0 flex w-full max-w-sm flex-col bg-white shadow-xl transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {!activeItem ? (
          <>
            <header className="flex shrink-0 items-center justify-between border-b border-neutral-200 px-4 py-4">
              <p className="text-sm font-semibold uppercase tracking-wide">All Categories</p>
              <button type="button" onClick={closeAll} aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </header>
            <ul className="flex-1 overflow-y-auto">
              {menu.items.length === 0 ? (
                <li className="flex flex-col items-center gap-3 px-4 py-16 text-center text-sm text-neutral-500">
                  Não foi possível carregar as categorias.
                  <button type="button" onClick={closeAll} className="underline">
                    Tentar de novo
                  </button>
                </li>
              ) : (
                menu.items.map((item) =>
                  item.href ? (
                    <li key={item.slug}>
                      <a href={item.href} onClick={closeAll} className="flex items-center gap-3 border-b border-neutral-100 px-4 py-4">
                        {item.icon && <DynamicIcon name={item.icon as IconName} className="h-5 w-5 shrink-0" strokeWidth={1.5} />}
                        <span className="flex-1 text-[15px]">{item.name}</span>
                      </a>
                    </li>
                  ) : (
                    <li key={item.slug}>
                      <button
                        type="button"
                        onClick={() => setActiveSlug(item.slug)}
                        className="flex w-full items-center gap-3 border-b border-neutral-100 px-4 py-4 text-left"
                      >
                        {item.icon && <DynamicIcon name={item.icon as IconName} className="h-5 w-5 shrink-0" strokeWidth={1.5} />}
                        <span className="flex-1 text-[15px]">{item.name}</span>
                        <ChevronRight className="h-4 w-4 text-neutral-400" />
                      </button>
                    </li>
                  )
                )
              )}
            </ul>
            <MobileLanguageSection locale={locale} />
          </>
        ) : (
          <MegaMenuMobileScreen2 item={activeItem} onBack={() => setActiveSlug(null)} onClose={closeAll} />
        )}
      </div>
    </div>
  );
}

function MegaMenuMobileScreen2({
  item,
  onBack,
  onClose,
}: {
  item: NavigationMenuItemApi;
  onBack: () => void;
  onClose: () => void;
}) {
  return (
    <>
      <header className="flex shrink-0 items-center gap-3 border-b border-neutral-200 px-4 py-4">
        <button type="button" onClick={onBack} aria-label="Back">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <p className="flex-1 truncate text-sm font-semibold uppercase tracking-wide">{item.name}</p>
        <Link href={`/c/${item.slug}`} onClick={onClose} className="shrink-0 text-xs font-semibold underline">
          Ver tudo
        </Link>
        <button type="button" onClick={onClose} aria-label="Close">
          <X className="h-5 w-5" />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto">
        {item.recommended.length > 0 && (
          <MobileSection title="Recommended">
            {item.recommended.map((entry) => (
              <Link key={entry.slug} href={`/c/${entry.slug}`} onClick={onClose} className="flex flex-col items-center gap-2 text-center">
                <CategoryThumb src={entry.imageUrl} alt={entry.name} size={72} />
                <span className="line-clamp-2 text-[11px] text-neutral-700">{entry.name}</span>
              </Link>
            ))}
          </MobileSection>
        )}

        {item.featuredBrands.length > 0 && (
          <MobileSection title="Shop By Brand">
            {item.featuredBrands.map((brand) => (
              <Link
                key={brand.slug}
                href={`/c/${item.slug}?brand=${brand.slug}`}
                onClick={onClose}
                className="flex flex-col items-center gap-2 text-center"
              >
                <CategoryThumb src={brand.logoUrl} alt={brand.name} size={72} shape="round" />
                <span className="line-clamp-2 text-[11px] text-neutral-700">{brand.name}</span>
              </Link>
            ))}
          </MobileSection>
        )}

        {item.children.map((group) => (
          <div key={group.slug} className="border-b border-neutral-200 px-4 py-4 last:border-b-0">
            <Link href={`/c/${group.slug}`} onClick={onClose} className="mb-3 block text-sm font-semibold">
              {group.name}
            </Link>
            {group.children.length > 0 && (
              <div className="grid grid-cols-4 gap-3">
                {group.children.map((sub) => (
                  <Link key={sub.slug} href={`/c/${sub.slug}`} onClick={onClose} className="flex flex-col items-center gap-2 text-center">
                    <CategoryThumb src={sub.imageUrl} alt={sub.name} size={72} />
                    <span className="line-clamp-2 text-[11px] text-neutral-700">{sub.name}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}

// "Idioma dentro do menu ☰ (fundo do painel)" (04_top_navbar.md §3) — a
// flat list of 4 buttons rather than LanguageSelector.tsx's dropdown: this
// is already inside a full-screen panel, nesting another popover in it
// would be an awkward double-overlay on a small screen.
function MobileLanguageSection({ locale }: { locale: Locale }) {
  function selectLocale(next: Locale) {
    if (next === locale) return;
    setLocaleCookie(next);
    window.location.reload();
  }

  return (
    <div className="shrink-0 border-t border-neutral-200 px-4 py-4">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">Idioma</p>
      <div className="flex flex-wrap gap-2">
        {LOCALES.map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => selectLocale(l)}
            aria-pressed={l === locale}
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs ${
              l === locale ? "border-black font-semibold" : "border-neutral-300 text-neutral-600"
            }`}
          >
            <span aria-hidden>{LOCALE_LABELS[l].flag}</span>
            {LOCALE_LABELS[l].code}
          </button>
        ))}
      </div>
    </div>
  );
}

function MobileSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-neutral-200 px-4 py-4">
      <p className="mb-3 text-sm font-semibold">{title}</p>
      <div className="grid grid-cols-4 gap-3">{children}</div>
    </div>
  );
}
