"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SITE_CONTAINER } from "@/components/layout/site-container";
import { useScrollArrows } from "@/components/offers/use-scroll-arrows";
import type { PromoBannerItem } from "@/types/api/banner";

// Promo banners under the SuperOfertas slider, from
// GET /banners?context=home-promo. Up to 4: a plain row (2×2 below lg).
// More than 4: a slider with the same 4-per-row size on wide screens (‹ ›
// arrows) and swipe on phones. The artwork mixes ~1.17 and ~1.04 ratios, so
// every tile is forced to one 11/10 frame with object-cover — the trim is a
// few % per edge, clear of the text and buttons baked into the images.
// Plain <img>, same reason as HeroCarousel.tsx.
const MAX_STATIC = 4;

export default function PromoBanners({ banners }: { banners: PromoBannerItem[] }) {
  const isSlider = banners.length > MAX_STATIC;
  const { ref, canPrev, canNext, onScroll, scrollPage } = useScrollArrows<HTMLUListElement>([banners.length, isSlider]);

  if (banners.length === 0) return null;

  if (!isSlider) {
    return (
      <section aria-label="Destaques" className="bg-white">
        <ul className={`${SITE_CONTAINER} grid grid-cols-2 gap-3 pb-8 sm:gap-4 lg:grid-cols-4 lg:gap-5 lg:pb-10`}>
          {banners.map((banner) => (
            <li key={banner.id}>
              <PromoBannerTile banner={banner} />
            </li>
          ))}
        </ul>
      </section>
    );
  }

  // Same tile width as the static row: 2 per view on phones (with a peek of
  // the next one), 4 per view from lg.
  const itemBasis = "basis-[calc((100%-1*0.75rem)/2.15)] sm:basis-[calc((100%-1*1rem)/2.15)] lg:basis-[calc((100%-3*1.25rem)/4)]";

  return (
    <section aria-label="Destaques" className="bg-white">
      <div className={`${SITE_CONTAINER} pb-8 lg:pb-10`}>
        <div className="group/slider relative">
          {/* pt-1: room for the tile's hover lift inside the scroll box. */}
          <ul
            ref={ref}
            onScroll={onScroll}
            className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pt-1 [-ms-overflow-style:none] [scrollbar-width:none] sm:gap-4 lg:gap-5 [&::-webkit-scrollbar]:hidden"
          >
            {banners.map((banner) => (
              <li key={banner.id} className={`min-w-0 shrink-0 snap-start ${itemBasis}`}>
                <PromoBannerTile banner={banner} />
              </li>
            ))}
          </ul>

          <SliderArrow direction="prev" visible={canPrev} onClick={() => scrollPage(-1)} />
          <SliderArrow direction="next" visible={canNext} onClick={() => scrollPage(1)} />
        </div>
      </div>
    </section>
  );
}

function PromoBannerTile({ banner }: { banner: PromoBannerItem }) {
  // Narrow screens get mobileImageUrl (already = imageUrl when the banner
  // has no mobile artwork).
  const image = (
    <picture>
      {banner.mobileImageUrl !== banner.imageUrl && <source media="(max-width: 1023px)" srcSet={banner.mobileImageUrl} />}
      <img
        src={banner.imageUrl}
        alt={banner.title}
        width={banner.imageWidth ?? undefined}
        height={banner.imageHeight ?? undefined}
        loading="lazy"
        draggable={false}
        className="aspect-[11/10] w-full rounded-[6px] object-cover"
      />
    </picture>
  );
  if (!banner.href) return image;
  return (
    <Link
      href={banner.href}
      className="block rounded-[6px] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
    >
      {image}
    </Link>
  );
}

// Same arrows as SuperOfertasSlider: centred on the tiles, shown on hover,
// hidden on touch screens (swipe there).
function SliderArrow({ direction, visible, onClick }: { direction: "prev" | "next"; visible: boolean; onClick: () => void }) {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      aria-label={direction === "prev" ? "Destaques anteriores" : "Mais destaques"}
      className={`absolute top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-neutral-200 bg-white text-ink shadow-md transition-opacity duration-200 hover:border-neutral-300 [@media(hover:hover)]:flex ${
        direction === "prev" ? "-left-2 xl:-left-5" : "-right-2 xl:-right-5"
      } ${visible ? "opacity-0 group-hover/slider:opacity-100 focus-visible:opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <Icon className="h-5 w-5" strokeWidth={1.75} />
    </button>
  );
}
