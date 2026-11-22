"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { DynamicIcon, type IconName } from "lucide-react/dynamic";
import type { HomeCategoryCardVM } from "@/lib/api/home-categories";
import { SITE_CONTAINER } from "@/components/layout/site-container";

// Card shape before the image has loaded (and for image-less cards) — the
// most common banner ratio in the admin today (~2.3–2.6:1).
const DEFAULT_RATIO = 2.4;

// Placeholder backgrounds, cycled by position, in the template's dark
// saturated register (navy, crimson, forest, blue…) so white text always
// reads. Only used while a category has no banner image yet.
const PLACEHOLDER_GRADIENTS = [
  "from-[#16336e] to-[#0a1633]",
  "from-[#d81b48] to-[#8c0a2a]",
  "from-[#2a4a24] to-[#0c120d]",
  "from-[#1660c4] to-[#0a2a5e]",
  "from-[#6b2bb8] to-[#2a0f52]",
  "from-[#b8650f] to-[#5a2a05]",
  "from-[#0f7a6a] to-[#063a33]",
  "from-[#3a3f4a] to-[#0b0f14]",
];

// "Compre por categoria" (Home Redesign V2), right under the TrustBar: bold
// title, then a horizontal slider of landscape banner cards. Uploaded banners
// come in different shapes (~1.45:1 and ~2.3–2.7:1 today), so no single card
// aspect fits them all without cutting off text drawn into the art: every
// card has the same height and its width follows its own image's ratio, read
// from the image once it loads. Arrows only on pointer devices, only while
// there is something to scroll towards.
//
// The banner art carries its own title/subtitle/"Ver mais" drawn in (same as
// the hero), so a card with an image is just the image (mobileImage swapped
// in below sm when the admin uploaded one). A card without one renders that
// same composition in HTML — admin backgroundColor or a gradient, name,
// "Ver mais →" and the category's lucide icon standing in for the photo.
export default function CategorySlider({
  categories,
  title = "Compre por categoria",
  sectionId = "category-slider",
}: {
  categories: HomeCategoryCardVM[];
  /** Same slider for "Marcas Originais" (GUIA-FRONTEND-LOJA-MARCAS-ORIGINAIS). */
  title?: string;
  sectionId?: string;
}) {
  const scrollerRef = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const updateArrows = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateArrows();
    window.addEventListener("resize", updateArrows);
    return () => window.removeEventListener("resize", updateArrows);
  }, [updateArrows]);

  if (categories.length === 0) return null;

  // One "page" = the visible width, so arrows never skip or repeat items.
  const scrollPage = (direction: 1 | -1) => {
    const el = scrollerRef.current;
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.9, behavior: "smooth" });
  };

  return (
    <section aria-labelledby={`${sectionId}-title`} className="bg-white">
      <div className={`${SITE_CONTAINER} py-10 lg:py-14`}>
        <h2 id={`${sectionId}-title`} className="text-xl font-bold text-ink sm:text-2xl 3xl:text-[28px]">
          {title}
        </h2>

        <div className="group/slider relative mt-6 lg:mt-8">
          <ul
            ref={scrollerRef}
            onScroll={updateArrows}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth [-ms-overflow-style:none] [scrollbar-width:none] lg:gap-5 [&::-webkit-scrollbar]:hidden"
          >
            {categories.map((category, i) => (
              <CategoryCard
                key={category.key}
                category={category}
                gradient={PLACEHOLDER_GRADIENTS[i % PLACEHOLDER_GRADIENTS.length]}
                onResize={updateArrows}
              />
            ))}
          </ul>

          <SliderArrow direction="prev" visible={canPrev} onClick={() => scrollPage(-1)} />
          <SliderArrow direction="next" visible={canNext} onClick={() => scrollPage(1)} />
        </div>
      </div>
    </section>
  );
}

function CategoryCard({
  category,
  gradient,
  onResize,
}: {
  category: HomeCategoryCardVM;
  gradient: string;
  onResize: () => void;
}) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [ratio, setRatio] = useState(DEFAULT_RATIO);

  const measure = useCallback(() => {
    const img = imgRef.current;
    if (!img?.naturalWidth || !img.naturalHeight) return;
    setRatio(img.naturalWidth / img.naturalHeight);
  }, []);

  // A cached image can finish loading before hydration attaches onLoad.
  useEffect(() => {
    if (imgRef.current?.complete) measure();
  }, [measure]);

  // The slider's scrollWidth changed — let it re-check its arrows.
  useEffect(onResize, [ratio, onResize]);

  return (
    <li
      className="h-[140px] shrink-0 snap-start sm:h-[170px] lg:h-[190px] 3xl:h-[220px]"
      style={{ aspectRatio: ratio }}
    >
      <Link
        href={category.href}
        className="group relative block h-full overflow-hidden rounded-[3px] bg-ink transition-shadow duration-300 hover:shadow-[0_14px_32px_-16px_rgba(11,15,20,0.55)]"
        style={category.desktopImage && category.backgroundColor ? { backgroundColor: category.backgroundColor } : undefined}
      >
        {category.desktopImage ? (
          <picture>
            {category.mobileImage && <source media="(max-width: 639px)" srcSet={category.mobileImage} />}
            {/* The admin's banner art has ~17px rounded white corners drawn
             * into the image itself; the base 6% zoom pushes them outside
             * the card so only the card's own 3px corner shows. */}
            <img
              ref={imgRef}
              src={category.desktopImage}
              alt={category.name}
              loading="lazy"
              onLoad={measure}
              className="absolute inset-0 h-full w-full scale-[1.06] object-cover transition-transform duration-500 group-hover:scale-[1.09]"
            />
            {category.overlay && <BannerOverlay overlay={category.overlay} />}
          </picture>
        ) : (
          <PlaceholderBanner category={category} gradient={gradient} />
        )}
      </Link>
    </li>
  );
}

// Text over a "clean" banner (no text in the art), in the same layout the
// banner art uses: title + subtitle top-left, "Ver mais →" bottom-left, on a
// left-side shade so it reads over any photo.
function BannerOverlay({ overlay }: { overlay: NonNullable<HomeCategoryCardVM["overlay"]> }) {
  return (
    <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-r from-black/55 via-black/20 to-transparent p-5 sm:p-6 3xl:p-7">
      <div className="max-w-[70%]">
        {overlay.title && (
          <h3 className="text-xl font-bold leading-tight text-white sm:text-2xl 3xl:text-[30px]">{overlay.title}</h3>
        )}
        {overlay.subtitle && <p className="mt-1 text-sm text-white/90 sm:text-base">{overlay.subtitle}</p>}
      </div>
      {overlay.ctaLabel && (
        <span className="flex items-center gap-2 text-sm font-semibold text-white 3xl:text-base">
          {overlay.ctaLabel}
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" strokeWidth={2.25} />
        </span>
      )}
    </div>
  );
}

function PlaceholderBanner({ category, gradient }: { category: HomeCategoryCardVM; gradient: string }) {
  return (
    <div
      className={`absolute inset-0 ${category.backgroundColor ? "" : `bg-gradient-to-br ${gradient}`}`}
      style={category.backgroundColor ? { backgroundColor: category.backgroundColor } : undefined}
    >
      {category.icon && (
        // Open admin-entered string — same type-only cast as MegaMenu;
        // DynamicIcon renders nothing for an unknown name, never throws.
        <DynamicIcon
          name={category.icon as IconName}
          aria-hidden
          strokeWidth={1}
          className="absolute -bottom-[6%] right-[4%] h-[72%] w-auto text-white/15 transition-transform duration-500 group-hover:scale-105"
        />
      )}
      <div className="relative flex h-full flex-col justify-between p-5 sm:p-6 3xl:p-7">
        <h3 className="max-w-[70%] text-xl font-bold leading-tight text-white sm:text-2xl 3xl:text-[30px]">
          {category.name}
        </h3>
        <span className="flex items-center gap-2 text-sm font-semibold text-white 3xl:text-base">
          Ver mais
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" strokeWidth={2.25} />
        </span>
      </div>
    </div>
  );
}

// Hidden on touch screens, where swiping is the natural control.
function SliderArrow({ direction, visible, onClick }: { direction: "prev" | "next"; visible: boolean; onClick: () => void }) {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      aria-label={direction === "prev" ? "Categorias anteriores" : "Mais categorias"}
      className={`absolute top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-200 bg-white text-ink shadow-md transition-opacity duration-200 hover:border-neutral-300 [@media(hover:hover)]:flex ${
        direction === "prev" ? "-left-2 xl:-left-5" : "-right-2 xl:-right-5"
      } ${visible ? "opacity-0 group-hover/slider:opacity-100 focus-visible:opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <Icon className="h-5 w-5" strokeWidth={1.75} />
    </button>
  );
}
