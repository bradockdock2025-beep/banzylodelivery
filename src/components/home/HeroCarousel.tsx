"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { HeroApi } from "@/types/api/hero";
import { resolveHeroCtaHref } from "@/lib/api/resolve-href";

const AUTOPLAY_MS = 6000;
const SWIPE_THRESHOLD_PX = 50;

// Home hero carousel (Home Redesign V2 template §6), minimalist like the
// template: the banner art is the whole slide — headline, highlights and the
// "Comprar Agora" button are drawn into the image itself, so nothing is
// overlaid in HTML (it would duplicate the art). The whole slide is a link to
// its CTA, which is what makes that drawn button actually work. Measured at
// 1774px: 567px tall; thin white chevrons 22px from the edges; dots 31px from
// the bottom (active = 16×10 yellow pill, others = 10px grey dots, 9px apart).
// Arrows/dots/autoplay only exist when there is more than one slide.
export default function HeroCarousel({ slides }: { slides: HeroApi[] }) {
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const swipeStartX = useRef<number | null>(null);
  const didSwipe = useRef(false);

  const count = slides.length;
  const hasControls = count > 1;
  const current = count > 0 ? index % count : 0;

  const goTo = (next: number) => setIndex(((next % count) + count) % count);
  const goPrev = () => goTo(current - 1);
  const goNext = () => goTo(current + 1);

  // Autoplay, restarting the countdown after every slide change (manual or
  // automatic). Paused while hovered/focused, and never runs for people who
  // asked the OS for reduced motion.
  useEffect(() => {
    if (!hasControls || isPaused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % count), AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [current, isPaused, hasControls, count]);

  if (count === 0) return null;

  // Slides without a dedicated mobile crop would shrink the 3:1 desktop art
  // (and its baked-in text) to an unreadable strip on phones, so the hero only
  // shows below sm when every slide has a mobileImage — same rule as before.
  const showOnMobile = slides.every((slide) => Boolean(slide.mobileImage));

  function onPointerDown(e: PointerEvent) {
    if (!hasControls) return;
    swipeStartX.current = e.clientX;
    didSwipe.current = false;
  }

  function onPointerUp(e: PointerEvent) {
    if (swipeStartX.current === null) return;
    const delta = e.clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (Math.abs(delta) < SWIPE_THRESHOLD_PX) return;
    didSwipe.current = true;
    if (delta < 0) goNext();
    else goPrev();
  }

  // A swipe ends with a click on the slide link underneath — swallow it so
  // swiping never navigates.
  function onSlideClick(e: MouseEvent) {
    if (didSwipe.current) {
      e.preventDefault();
      didSwipe.current = false;
    }
  }

  function onKeyDown(e: KeyboardEvent) {
    if (!hasControls) return;
    if (e.key === "ArrowLeft") goPrev();
    if (e.key === "ArrowRight") goNext();
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Destaques"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setIsPaused(false)}
      onKeyDown={onKeyDown}
      className={`relative overflow-hidden bg-ink ${showOnMobile ? "aspect-[4/5]" : "hidden"} sm:block sm:aspect-[1774/567]`}
    >
      {/* The visual headline is part of the banner art; this keeps a real
       * page heading for screen readers and search engines. */}
      <h1 className="sr-only">{slides[current].title}</h1>

      <div
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipeStartX.current = null)}
        className="flex h-full touch-pan-y transition-transform duration-700 ease-out motion-reduce:transition-none"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {slides.map((slide, i) => {
          const isActive = i === current;
          // The link the admin set for this slide; none → image without a link.
          const href = resolveHeroCtaHref(slide.ctaHref);
          const image = (
            <picture>
              {slide.mobileImage && <source media="(max-width: 639px)" srcSet={slide.mobileImage} />}
              {/* Plain <img>, not next/image: this src is a remote Supabase
               * URL from the API, and next/image's dev-mode config
               * resolution has a confirmed cold-start race that can
               * wrongly reject a valid remote host on the very first
               * render after a server restart. A plain <img> never goes
               * through that validation, so it can't fail. The first
               * slide loads eagerly as the LCP image; the rest lazily. */}
              <img
                src={slide.desktopImage}
                alt={slide.title}
                loading={i === 0 ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : "auto"}
                draggable={false}
                className="h-full w-full select-none object-cover"
              />
            </picture>
          );
          return (
            <div
              key={slide.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} de ${count}`}
              aria-hidden={!isActive}
              className="h-full w-full shrink-0"
            >
              {href ? (
                <Link
                  href={href}
                  tabIndex={isActive ? undefined : -1}
                  onClick={onSlideClick}
                  draggable={false}
                  className="block h-full w-full"
                >
                  {image}
                </Link>
              ) : (
                <div className="h-full w-full">{image}</div>
              )}
            </div>
          );
        })}
      </div>

      {hasControls && (
        <>
          <ArrowButton direction="prev" onClick={goPrev} />
          <ArrowButton direction="next" onClick={goNext} />

          <div className="absolute bottom-[31px] left-1/2 flex -translate-x-1/2 items-center gap-[9px]">
            {slides.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Ir para o destaque ${i + 1}`}
                aria-current={i === current}
                className={`h-[10px] rounded-full transition-all duration-300 ${
                  i === current ? "w-4 bg-brand" : "w-[10px] bg-white/60 hover:bg-white/85"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function ArrowButton({ direction, onClick }: { direction: "prev" | "next"; onClick: () => void }) {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;
  return (
    // Lucide's chevron only spans 6×12 of its 24px grid, so a 50px icon draws
    // the template's ~13×25 glyph (with a ~2.5px stroke at strokeWidth 1.25)
    // and doubles as a comfortable 50px hit area. The glyph sits ~19px inside
    // the icon box, so a 3px offset puts it 22px from the edge.
    <button
      type="button"
      onClick={onClick}
      aria-label={direction === "prev" ? "Destaque anterior" : "Destaque seguinte"}
      className={`absolute top-1/2 -translate-y-1/2 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)] transition-opacity hover:opacity-80 ${
        direction === "prev" ? "left-[3px]" : "right-[3px]"
      }`}
    >
      <Icon className="h-[50px] w-[50px]" strokeWidth={1.25} aria-hidden />
    </button>
  );
}
