"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Tracks whether a horizontal scroller has hidden content on either side, so
// prev/next arrows only show when there is something to scroll towards.
// `deps` re-measures when the content changes (e.g. pills loaded).
export function useScrollArrows<T extends HTMLElement>(deps: unknown[] = []) {
  const ref = useRef<T>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [update, ...deps]);

  // One "page" = most of the visible width, so arrows never skip items.
  const scrollPage = useCallback((direction: 1 | -1) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.85, behavior: "smooth" });
  }, []);

  return { ref, canPrev, canNext, onScroll: update, scrollPage };
}
