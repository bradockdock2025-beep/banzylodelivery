"use client";

import { useRef } from "react";
import Link from "next/link";
import type { ShopByCategoryTile } from "@/lib/api/shop-by-category";

const SCROLL_AMOUNT = 320;

// Horizontal quick-nav row — each tile is one real product photo (never an
// icon) representing that garment type/category, label below, whole tile
// clickable. Arrow buttons scroll the row; no tabs/state, unlike
// NewArrivals.tsx's tab slider.
//
// Layout: arrows sit as flex siblings right next to the tile row (not
// absolutely pinned to the section's outer edges) inside a `justify-center`
// wrapper, so when the 8 tiles are narrower than the page (the common case)
// the whole group sits centered as a compact unit instead of stretching
// across the full width with a big gap before the arrows. `min-w-0` on the
// row + the scroller is what lets the scroller (not the arrows) absorb all
// the shrinking once the tiles genuinely don't fit — standard flexbox
// carousel pattern, not a hack.
export default function ShopByCategory({ tiles }: { tiles: ShopByCategoryTile[] }) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  if (tiles.length === 0) return null;

  function scrollBy(amount: number) {
    scrollerRef.current?.scrollBy({ left: amount, behavior: "smooth" });
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <h2 className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
        Shop by Category
      </h2>

      <div className="mt-8 flex w-full justify-center">
        <div className="flex min-w-0 max-w-full items-center gap-3 sm:gap-4">
          <ArrowButton direction="left" onClick={() => scrollBy(-SCROLL_AMOUNT)} />

          <div
            ref={scrollerRef}
            className="flex min-w-0 gap-6 overflow-x-auto scroll-smooth py-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {tiles.map((tile) => (
              <Link
                key={tile.key}
                href={tile.href}
                className="group flex w-24 shrink-0 flex-col items-center gap-3 sm:w-28"
              >
                <div className="relative aspect-square w-full overflow-hidden bg-neutral-100">
                  {tile.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={tile.imageUrl}
                      alt={tile.imageAlt}
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  )}
                </div>
                <span className="text-xs font-medium uppercase tracking-wide text-neutral-900">
                  {tile.label}
                </span>
              </Link>
            ))}
          </div>

          <ArrowButton direction="right" onClick={() => scrollBy(SCROLL_AMOUNT)} />
        </div>
      </div>
    </section>
  );
}

// Modern minimal carousel arrow: a small floating circle, not a squared box
// — matches the rounded, soft-shadow affordance used on comparable sites
// instead of the site's usual sharp-cornered buttons (deliberately
// different register here, this is a carousel control, not a CTA).
function ArrowButton({ direction, onClick }: { direction: "left" | "right"; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction === "left" ? "Scroll left" : "Scroll right"}
      className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 shadow-sm transition hover:border-neutral-300 hover:shadow-md sm:flex"
    >
      {direction === "left" ? <ChevronLeftIcon /> : <ChevronRightIcon />}
    </button>
  );
}

function ChevronLeftIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}
