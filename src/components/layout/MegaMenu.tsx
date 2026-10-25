"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { DynamicIcon, type IconName } from "lucide-react/dynamic";
import CategoryThumb from "./CategoryThumb";
import { SITE_CONTAINER } from "./site-container";
import { useBodyScrollLock } from "@/lib/use-body-scroll-lock";
import type {
  NavigationMenuChildApi,
  NavigationMenuItemApi,
  NavigationMenuResponseApi,
} from "@/types/api/navigation";

// Desktop two-column panel (02_mega_menu_all_categories.md). Opens/closes are
// driven entirely by Header.tsx's hover timers — this component only owns
// which left-column item is active and the "menu aim" hover-settle delay.
export default function MegaMenu({
  menu,
  isOpen,
  onClose,
  onPanelMouseEnter,
  onOverlayMouseEnter,
}: {
  menu: NavigationMenuResponseApi;
  isOpen: boolean;
  onClose: () => void;
  /** Mouse entered the actual panel content — cancel any pending close. */
  onPanelMouseEnter: () => void;
  /** Mouse entered the dimmed backdrop (i.e. left button+panel) — start the close countdown. */
  onOverlayMouseEnter: () => void;
}) {
  const pathname = usePathname();
  const [activeIndex, setActiveIndex] = useState(0);
  const hoverTimerRef = useRef<number | null>(null);

  // Re-anchor to the current page's category every time the menu opens —
  // never leaves it on a stale index from a previous open. Render-time
  // "adjusting state when a prop changes" (react.dev) instead of a
  // useEffect+setState, which would double-render on every open.
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      const match = /^\/c\/([^/]+)/.exec(pathname);
      const idx = match ? menu.items.findIndex((item) => containsSlug(item, match[1])) : -1;
      setActiveIndex(idx >= 0 ? idx : 0);
    }
  }

  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowDown") setActiveIndex((i) => Math.min(i + 1, menu.items.length - 1));
      if (e.key === "ArrowUp") setActiveIndex((i) => Math.max(i - 1, 0));
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, onClose, menu.items.length]);

  if (!isOpen) return null;

  // Simplified "menu aim" (Amazon's technique, 02 §2 "Hover — trocar de
  // categoria"): rather than literal cursor-angle math, debounce the switch
  // 100ms per item. Moving fast across several items toward the right panel
  // never lets any single item's timer complete; pausing or moving slowly
  // down the column does. Also preloads that item's images immediately (not
  // after the debounce), so the panel never shows blank thumbnails once it
  // does switch (02 §4).
  function handleItemEnter(index: number, item: NavigationMenuItemApi) {
    if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    preloadItemImages(item);
    hoverTimerRef.current = window.setTimeout(() => setActiveIndex(index), 100);
  }

  const activeItem = menu.items[activeIndex];

  return (
    <>
      {/* lg only, like the panel itself: below lg MegaMenuMobile handles the
       * same open state with its own backdrop — rendering this one too used
       * to stack two dimmed overlays on tablets (sm–lg). */}
      <div className="fixed inset-0 z-40 hidden bg-black/40 lg:block" onClick={onClose} onMouseEnter={onOverlayMouseEnter} aria-hidden />

      {/* Positioned in the header's shared container so the panel's left
       * edge lines up with the "Todas as Categorias" tab right above it. The
       * full-width wrapper ignores the pointer — only the panel itself
       * counts as "inside" for the hover-close logic. */}
      <div className="pointer-events-none absolute inset-x-0 top-full z-50 hidden lg:block">
        <div className={SITE_CONTAINER}>
          <div
            id="mega-menu-panel"
            role="dialog"
            aria-label="Todas as Categorias"
            onMouseEnter={onPanelMouseEnter}
            className="pointer-events-auto flex rounded-b-md border border-t-0 border-neutral-200 bg-white shadow-xl"
            style={{ maxHeight: "min(70vh, 640px)" }}
          >
            {menu.items.length === 0 ? (
              <div className="flex w-full flex-col items-center justify-center gap-3 py-16 text-sm text-neutral-500">
                <p>Não foi possível carregar as categorias.</p>
                <button type="button" onClick={onClose} className="underline">
                  Tentar de novo
                </button>
              </div>
            ) : (
              <>
                <ul className="w-[30%] shrink-0 overflow-y-auto bg-neutral-50 py-2">
                  {menu.items.map((item, index) => (
                    <li key={item.slug}>
                      <Link
                        href={item.href ?? `/c/${item.slug}`}
                        onMouseEnter={() => handleItemEnter(index, item)}
                        onClick={onClose}
                        className={`flex h-11 items-center gap-3 px-5 text-sm ${
                          index === activeIndex ? "bg-white font-semibold" : "text-neutral-700"
                        }`}
                      >
                        {/* The API's icon field is an open string (lucide names, admin-entered)
                         * — cast to IconName is a type-only bypass; DynamicIcon itself handles
                         * an unrecognized name safely (renders nothing, logs once), never throws. */}
                        {item.icon && <DynamicIcon name={item.icon as IconName} className="h-5 w-5 shrink-0" strokeWidth={1.5} />}
                        {item.name}
                      </Link>
                    </li>
                  ))}
                </ul>

                {activeItem && <MegaMenuPanel item={activeItem} onNavigate={onClose} />}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function MegaMenuPanel({ item, onNavigate }: { item: NavigationMenuItemApi; onNavigate: () => void }) {
  return (
    <div className="flex-1 overflow-y-auto py-5">
      {item.recommended.length > 0 && (
        <PanelSection title="Recommended">
          <div className="grid grid-cols-7 gap-4">
            {item.recommended.map((entry) => (
              <Link
                key={entry.slug}
                href={`/c/${entry.slug}`}
                onClick={onNavigate}
                className="flex flex-col items-center gap-2 text-center"
              >
                <CategoryThumb src={entry.imageUrl} alt={entry.name} />
                <span className="line-clamp-2 text-xs text-neutral-700">{entry.name}</span>
              </Link>
            ))}
          </div>
        </PanelSection>
      )}

      {item.featuredBrands.length > 0 && (
        <PanelSection title="Shop By Brand">
          <div className="grid grid-cols-7 gap-4">
            {item.featuredBrands.map((brand) => (
              <Link
                key={brand.slug}
                href={`/c/${item.slug}?brand=${brand.slug}`}
                onClick={onNavigate}
                className="flex flex-col items-center gap-2 text-center"
              >
                <CategoryThumb src={brand.logoUrl} alt={brand.name} shape="round" />
                <span className="line-clamp-2 text-xs text-neutral-700">{brand.name}</span>
              </Link>
            ))}
          </div>
        </PanelSection>
      )}

      {/* Shortcuts (kind: "rule") fall out of this same loop naturally: they
       * have an empty children[] already, so they render as a title-only
       * block with no subcategory grid underneath — no special-casing needed
       * (01_GUIA-MENU.md §"Atalhos": "tratar como mais um grupo sem
       * subcategorias"). */}
      {item.children.map((group) => (
        <PanelSection key={group.slug} title={group.name} titleHref={`/c/${group.slug}`} onNavigate={onNavigate}>
          {group.children.length > 0 && (
            <div className="grid grid-cols-7 gap-4">
              {group.children.map((sub) => (
                <Link
                  key={sub.slug}
                  href={`/c/${sub.slug}`}
                  onClick={onNavigate}
                  className="flex flex-col items-center gap-2 text-center"
                >
                  <CategoryThumb src={sub.imageUrl} alt={sub.name} />
                  <span className="line-clamp-2 text-xs text-neutral-700">{sub.name}</span>
                </Link>
              ))}
            </div>
          )}
        </PanelSection>
      ))}
    </div>
  );
}

function PanelSection({
  title,
  titleHref,
  onNavigate,
  children,
}: {
  title: string;
  titleHref?: string;
  onNavigate?: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-neutral-200 px-6 py-4 last:border-b-0">
      {titleHref ? (
        <Link href={titleHref} onClick={onNavigate} className="mb-3 block text-[15px] font-semibold hover:underline">
          {title}
        </Link>
      ) : (
        <p className="mb-3 text-[15px] font-semibold">{title}</p>
      )}
      {children}
    </div>
  );
}

function containsSlug(item: NavigationMenuItemApi, target: string): boolean {
  if (item.slug === target) return true;
  return item.children.some((child) => childContainsSlug(child, target));
}

function childContainsSlug(node: NavigationMenuChildApi, target: string): boolean {
  if (node.slug === target) return true;
  return node.children.some((child) => childContainsSlug(child, target));
}

function preloadItemImages(item: NavigationMenuItemApi) {
  const urls = [
    ...item.recommended.map((e) => e.imageUrl),
    ...item.featuredBrands.map((b) => b.logoUrl),
    ...item.children.flatMap((g) => g.children.map((c) => c.imageUrl)),
  ].filter((url): url is string => Boolean(url));

  for (const url of urls) {
    const img = new Image();
    img.src = url;
  }
}
