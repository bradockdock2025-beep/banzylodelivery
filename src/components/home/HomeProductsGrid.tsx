"use client";

import { useEffect, useRef, useState } from "react";
import InfiniteScrollSentinel from "@/components/collection/InfiniteScrollSentinel";
import ProductGrid from "@/components/product/ProductGrid";
import { Sparkles } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { getHomeFeed, getHomeFeedSeed } from "@/lib/api/home-feed";
import { SITE_CONTAINER } from "@/components/layout/site-container";
import type { ProductCardVM } from "@/types/view/product-card";

// "Você vai adorar" — the Home's endless product grid, fed by
// GET /catalog/home-feed (mixed categories, offers and new arrivals, a new
// order per visit) instead of GET /products' insertion order.
//
// General product grid for the Home, no sidebar and no sort/density controls
// — deliberately simpler than ProductDiscovery.tsx (the earlier "Shop All"
// section, which has a full filter sidebar): the user asked explicitly for
// just the grid, matching the plain product-list part of the AliExpress
// reference screenshots, not its sidebar-driven browsing. Promotional
// elements from those screenshots (Choice/WELCOME DEAL badges, ratings,
// "sold" counts) are deliberately excluded — the store has none of that
// data, same decision already made for the category page grid
// (03_pagina_categoria.md §5).
// 20 = four full rows of the 5-column grid (GUIA_FRONTEND_HOME_FEED.md §1).
const LIMIT = 20;

export default function HomeProductsGrid() {
  const containerRef = useRef<HTMLDivElement>(null);

  // Same lazy-start pattern as ProductDiscovery.tsx/CollectionsPrefetch.tsx —
  // render the Home first, only fetch once this section actually scrolls
  // into view.
  const [started, setStarted] = useState(false);
  useEffect(() => {
    if (started) return;
    const node = containerRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) setStarted(true);
      },
      { rootMargin: "400px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [started]);

  const [products, setProducts] = useState<ProductCardVM[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 });
  // Set once page 1 has answered — an empty feed then hides the section
  // instead of spinning forever (GUIA_FRONTEND_LOJA_BANNERS_E_CONFIG_SITE.md §2.1).
  const [firstPageLoaded, setFirstPageLoaded] = useState(false);
  const isLoading = started && !firstPageLoaded;
  // InfiniteScrollSentinel's IntersectionObserver can fire onLoadMore more
  // than once while the sentinel stays in view during the fetch (before
  // meta.page updates) — confirmed live: without this guard, the same page
  // gets requested twice, appending duplicate products (React "duplicate
  // key" warning, same products rendered twice in the grid).
  const isLoadingMoreRef = useRef(false);
  // Same seed for every page of this visit, so infinite scroll continues the
  // same order (no repeats, no skips).
  const seedRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (!started) return;
    let cancelled = false;
    seedRef.current = getHomeFeedSeed();
    getHomeFeed({ seed: seedRef.current, page: 1, limit: LIMIT }).then((res) => {
      if (cancelled) return;
      seedRef.current ??= res.seed ?? undefined;
      setProducts(res.items);
      setMeta({ total: res.meta.total, page: res.meta.page, totalPages: res.meta.totalPages });
      setFirstPageLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, [started]);

  function handleLoadMore() {
    if (isLoadingMoreRef.current) return;
    isLoadingMoreRef.current = true;
    const nextPage = meta.page + 1;
    getHomeFeed({ seed: seedRef.current, page: nextPage, limit: LIMIT }).then((res) => {
      isLoadingMoreRef.current = false;
      setProducts((prev) => [...prev, ...res.items]);
      setMeta({ total: res.meta.total, page: res.meta.page, totalPages: res.meta.totalPages });
    });
  }

  if (!started) {
    return <div ref={containerRef} className="h-[400px]" />;
  }
  if (isLoading) {
    return (
      <div ref={containerRef} className="flex h-[400px] items-center justify-center">
        <Spinner className="h-6 w-6 text-neutral-400" />
      </div>
    );
  }
  if (products.length === 0) return null;

  return (
    <section ref={containerRef} aria-labelledby="home-feed-title" className={`${SITE_CONTAINER} py-10 lg:py-14`}>
      {/* Opening of the endless feed: centred, with a small yellow-marked
       * eyebrow between hairlines so the section reads as a new chapter
       * after the curated blocks above. */}
      <header className="flex flex-col items-center text-center">
        <div className="flex w-full items-center gap-4">
          <span aria-hidden className="h-px flex-1 bg-neutral-200" />
          <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-500 sm:text-xs">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-ink">
              <Sparkles className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden />
            </span>
            Recomendados para você
          </span>
          <span aria-hidden className="h-px flex-1 bg-neutral-200" />
        </div>
        <h2 id="home-feed-title" className="mt-4 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl 3xl:text-[36px]">
          Você vai{" "}
          <span className="bg-[linear-gradient(transparent_62%,var(--color-brand)_62%,var(--color-brand)_92%,transparent_92%)] px-1">
            adorar
          </span>
        </h2>
        <p className="mt-2 max-w-2xl text-balance text-sm text-neutral-500 sm:text-[15px]">
          Uma seleção que se renova a cada visita: novidades, ofertas e achados escolhidos para você.
        </p>
      </header>

      <div className="mt-8">
        <ProductGrid products={products} columns={5} imageBg="neutral" compact />
        <InfiniteScrollSentinel hasMore={meta.page < meta.totalPages} onLoadMore={handleLoadMore} />
      </div>
    </section>
  );
}
