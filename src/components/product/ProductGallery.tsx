"use client";

import { useEffect, useRef, useState, type PointerEvent, type TouchEvent } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

const SWIPE_THRESHOLD_PX = 40;
// Catalog photos are ~480px today; beyond 2× they turn visibly soft.
const ZOOM_SCALE = 2;

// Product photo gallery shared by the product page and the "Pré-visualizar"
// modal (HOME-REDESIGN-V2/03_ANALISE-MODAL-PREVISUALIZAR.md): thumbnails in a
// left column from sm up (a horizontal row under the photo on phones), the
// active photo large on the right. A thumbnail switches the photo on click
// AND on mouse hover; the large photo also has ‹ › arrows on hover, a
// "3 / 6" counter, swipe on touch, and ← → keys when `keyboard` is set (only
// the modal — on the product page arrows belong to the page scroll).
// With `href`, clicking the large photo opens that page.
//
// Hover zoom (mouse only): the large photo scales up around the cursor —
// transform-origin follows the pointer, so moving across the photo pans the
// magnified view to whatever sits under it. Leaving the photo zooms back out.
export default function ProductGallery({
  images,
  title,
  href,
  onNavigate,
  keyboard = false,
}: {
  images: string[];
  title: string;
  href?: string;
  /** Called when the large photo's link is followed (the modal closes itself). */
  onNavigate?: () => void;
  keyboard?: boolean;
}) {
  const [active, setActive] = useState(0);
  const count = images.length;
  const current = Math.min(active, Math.max(count - 1, 0));
  const thumbsRef = useRef<HTMLDivElement>(null);
  const swipeStartX = useRef<number | null>(null);
  /** Cursor position over the large photo, in % — null when not zooming. */
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);

  const go = (i: number) => setActive(((i % count) + count) % count);

  // Keep the active thumbnail visible when the column scrolls (up to 13 photos).
  useEffect(() => {
    const thumb = thumbsRef.current?.children[current] as HTMLElement | undefined;
    thumb?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [current]);

  useEffect(() => {
    if (!keyboard || count < 2) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") setActive((i) => (i - 1 + count) % count);
      if (e.key === "ArrowRight") setActive((i) => (i + 1) % count);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [keyboard, count]);

  if (count === 0) {
    return <div className="aspect-square w-full bg-neutral-50" />;
  }

  function onZoomMove(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clamp = (v: number) => Math.min(Math.max(v, 0), 100);
    setZoom({
      x: clamp(((e.clientX - rect.left) / rect.width) * 100),
      y: clamp(((e.clientY - rect.top) / rect.height) * 100),
    });
  }

  function onTouchStart(e: TouchEvent) {
    swipeStartX.current = e.touches[0].clientX;
  }
  function onTouchEnd(e: TouchEvent) {
    if (swipeStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (Math.abs(delta) > SWIPE_THRESHOLD_PX) go(current + (delta < 0 ? 1 : -1));
  }

  const photo = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={images[current]}
      alt={title}
      draggable={false}
      // Only the scale animates; the origin follows the cursor instantly so
      // panning feels attached to the mouse.
      className="absolute inset-0 h-full w-full object-contain transition-transform duration-200 ease-out"
      style={{
        transform: zoom ? `scale(${ZOOM_SCALE})` : undefined,
        transformOrigin: zoom ? `${zoom.x}% ${zoom.y}%` : undefined,
      }}
    />
  );

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:gap-4">
      {count > 1 && (
        // Column height follows the large photo (sm+): `relative` wrapper +
        // absolutely placed scroller, so the strip never stretches the gallery.
        <div className="relative shrink-0 sm:w-16">
          <div
            ref={thumbsRef}
            className="flex gap-2 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] sm:absolute sm:inset-0 sm:flex-col sm:overflow-y-auto sm:overflow-x-hidden [&::-webkit-scrollbar]:hidden"
          >
            {images.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => setActive(i)}
                onMouseEnter={() => setActive(i)}
                aria-label={`Ver imagem ${i + 1} de ${count}`}
                aria-current={i === current}
                className="group/thumb relative aspect-square w-14 shrink-0 cursor-pointer overflow-hidden bg-neutral-100 sm:w-full"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover" />
                {/* Border drawn above the photo (an inset ring on the button
                 * itself would be painted underneath the <img>). */}
                <span
                  aria-hidden
                  className={`pointer-events-none absolute inset-0 ${
                    i === current ? "ring-2 ring-ink ring-inset" : "ring-1 ring-neutral-200 ring-inset group-hover/thumb:ring-neutral-400"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      )}

      <div
        className="group/photo relative aspect-square min-w-0 flex-1 cursor-zoom-in overflow-hidden bg-neutral-50"
        onPointerMove={onZoomMove}
        onPointerLeave={() => setZoom(null)}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {href ? (
          <Link href={href} onClick={onNavigate} aria-label={`Abrir ${title}`} className="absolute inset-0 block cursor-zoom-in">
            {photo}
          </Link>
        ) : (
          photo
        )}

        {count > 1 && (
          <>
            <PhotoArrow direction="prev" onClick={() => go(current - 1)} />
            <PhotoArrow direction="next" onClick={() => go(current + 1)} />
            <span className="pointer-events-none absolute bottom-2 right-2 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-medium text-white">
              {current + 1} / {count}
            </span>
          </>
        )}
      </div>
    </div>
  );
}

function PhotoArrow({ direction, onClick }: { direction: "prev" | "next"; onClick: () => void }) {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction === "prev" ? "Imagem anterior" : "Imagem seguinte"}
      className={`absolute top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-ink opacity-0 shadow-md transition-opacity hover:bg-white focus-visible:opacity-100 group-hover/photo:opacity-100 [@media(hover:hover)]:flex ${
        direction === "prev" ? "left-2" : "right-2"
      }`}
    >
      <Icon className="h-5 w-5" strokeWidth={2} />
    </button>
  );
}
