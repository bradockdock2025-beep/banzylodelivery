"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import SuperOfertasBand from "./SuperOfertasBand";
import { useScrollArrows } from "./use-scroll-arrows";
import ProductGrid from "@/components/product/ProductGrid";
import InfiniteScrollSentinel from "@/components/collection/InfiniteScrollSentinel";
import { SITE_CONTAINER } from "@/components/layout/site-container";
import { getSuperOfertasProducts, SUPER_OFERTAS_HREF } from "@/lib/api/super-ofertas";
import type { SuperOfertasCampaignApi } from "@/types/api/super-ofertas";
import type { ProductCardVM } from "@/types/view/product-card";

const LIMIT = 24;
const SEARCH_DEBOUNCE_MS = 400;

export interface OfertasCategoryPill {
  id: string;
  slug: string;
  name: string;
  count: number;
}

type Meta = { total: number; page: number; limit: number; totalPages: number };

// Client side of /ofertas. Every pill/search change refetches page 1 of
// GET /products?nav=super-ofertas (§6 of the guide), keeping the previous
// grid visible behind a thin progress bar meanwhile. The URL follows via
// history.replaceState — like CategoryPageBody.tsx, NOT router.replace, which
// in this Next version re-runs the server page on every query change and
// would fetch everything twice.
export default function OfertasPageBody({
  campaign,
  locale,
  categories,
  total,
  initial,
}: {
  campaign: SuperOfertasCampaignApi | null;
  locale: string;
  categories: OfertasCategoryPill[];
  total: number;
  initial: { categoryId: string; q: string; products: ProductCardVM[]; meta: Meta } | null;
}) {
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? "");
  const [query, setQuery] = useState(initial?.q ?? "");
  const [searchInput, setSearchInput] = useState(initial?.q ?? "");
  const [products, setProducts] = useState(initial?.products ?? []);
  const [meta, setMeta] = useState<Meta>(initial?.meta ?? { total: 0, page: 1, limit: LIMIT, totalPages: 0 });
  const [isFetching, setIsFetching] = useState(false);
  const requestIdRef = useRef(0);
  const isLoadingMoreRef = useRef(false);
  const initialRef = useRef({ categoryId, query });

  // Debounced search: typing settles into `query`, which drives the fetch.
  useEffect(() => {
    const id = window.setTimeout(() => setQuery(searchInput.trim()), SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(id);
  }, [searchInput]);

  useEffect(() => {
    // SSR already rendered this exact combination — skip the refetch on mount
    // (compared by value, safe under Strict Mode's double effect run).
    if (categoryId === initialRef.current.categoryId && query === initialRef.current.query) return;
    initialRef.current = { categoryId: "\u0000", query: "\u0000" };

    const requestId = ++requestIdRef.current;
    setIsFetching(true);
    window.history.replaceState(null, "", buildOfertasUrl(categories.find((c) => c.id === categoryId)?.slug, query));
    getSuperOfertasProducts(locale, { page: 1, limit: LIMIT, categoryId, search: query || undefined })
      .then((res) => {
        if (requestIdRef.current !== requestId) return;
        setProducts(res.items);
        setMeta(res.meta);
      })
      .finally(() => {
        if (requestIdRef.current === requestId) setIsFetching(false);
      });
  }, [categoryId, query, categories, locale]);

  function handleLoadMore() {
    if (isLoadingMoreRef.current) return;
    isLoadingMoreRef.current = true;
    const requestId = requestIdRef.current;
    getSuperOfertasProducts(locale, { page: meta.page + 1, limit: LIMIT, categoryId, search: query || undefined }).then((res) => {
      isLoadingMoreRef.current = false;
      if (requestIdRef.current !== requestId) return; // filters changed meanwhile
      setProducts((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        return [...prev, ...res.items.filter((p) => !seen.has(p.id))];
      });
      setMeta(res.meta);
    });
  }

  function clearSearch() {
    setSearchInput("");
    setQuery("");
  }

  if (!campaign) {
    return (
      <div className={`${SITE_CONTAINER} py-24 text-center`}>
        <p className="text-lg font-medium text-ink">Não há ofertas de momento.</p>
        <p className="mt-2 text-sm text-neutral-500">Volte em breve para ver as próximas SuperOfertas.</p>
        <Link href="/" className="mt-6 inline-block bg-ink px-6 py-3 text-sm font-semibold text-white hover:bg-black">
          Voltar ao início
        </Link>
      </div>
    );
  }

  return (
    <div className={`${SITE_CONTAINER} py-6 lg:py-8`}>
      <SuperOfertasBand campaign={campaign} />

      <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-6">
        <CategoryPills categories={categories} total={total} activeId={categoryId} onSelect={setCategoryId} />

        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            setQuery(searchInput.trim());
          }}
          className="relative w-full shrink-0 lg:w-80"
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" aria-hidden />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Pesquisar nas ofertas"
            aria-label="Pesquisar nas ofertas"
            className="h-10 w-full rounded-full border border-neutral-300 bg-white pl-9 pr-9 text-sm outline-none transition-colors focus:border-ink [&::-webkit-search-cancel-button]:hidden"
          />
          {searchInput && (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Limpar pesquisa"
              className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </form>
      </div>

      <div className="mt-4 h-0.5 w-full bg-neutral-100" aria-hidden={!isFetching}>
        {isFetching && <div className="h-full w-full animate-pulse bg-brand" />}
      </div>

      <p className="mt-4 text-sm text-neutral-500" aria-live="polite">
        {meta.total} {meta.total === 1 ? "oferta" : "ofertas"}
      </p>

      <div className="mt-4">
        {products.length === 0 && !isFetching ? (
          <div className="flex flex-col items-center gap-4 py-20 text-center">
            <p className="text-neutral-600">
              {query ? <>Nenhuma oferta encontrada para «{query}»</> : "Nenhuma oferta nesta categoria."}
            </p>
            {query ? (
              <button
                type="button"
                onClick={clearSearch}
                className="cursor-pointer border border-ink px-6 py-3 text-xs font-semibold uppercase tracking-wide hover:bg-ink hover:text-white"
              >
                Limpar pesquisa
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setCategoryId("")}
                className="cursor-pointer border border-ink px-6 py-3 text-xs font-semibold uppercase tracking-wide hover:bg-ink hover:text-white"
              >
                Ver todas as ofertas
              </button>
            )}
          </div>
        ) : (
          <>
            <ProductGrid products={products} columns={5} compact />
            <InfiniteScrollSentinel hasMore={meta.page < meta.totalPages} onLoadMore={handleLoadMore} />
          </>
        )}
      </div>
    </div>
  );
}

// "Todas" + one pill per top-level category with offers, in a horizontal
// scroller with scroll-snap; ‹ › arrows only when content is hidden on that
// side, and only on pointer devices (touch scrolls by swipe).
function CategoryPills({
  categories,
  total,
  activeId,
  onSelect,
}: {
  categories: OfertasCategoryPill[];
  total: number;
  activeId: string;
  onSelect: (id: string) => void;
}) {
  const { ref, canPrev, canNext, onScroll, scrollPage } = useScrollArrows<HTMLUListElement>([categories.length]);
  const pills = [{ id: "", name: "Todas", count: total }, ...categories];

  return (
    <div className="relative min-w-0 flex-1">
      <ul
        ref={ref}
        onScroll={onScroll}
        className="flex snap-x gap-2 overflow-x-auto scroll-smooth py-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {pills.map((pill) => {
          const active = pill.id === activeId;
          return (
            <li key={pill.id || "all"} className="shrink-0 snap-start">
              <button
                type="button"
                onClick={() => onSelect(pill.id)}
                aria-pressed={active}
                className={`cursor-pointer whitespace-nowrap rounded-full border px-4 py-2 text-sm transition-colors ${
                  active
                    ? "border-ink bg-ink font-semibold text-white"
                    : "border-neutral-300 bg-white text-neutral-800 hover:border-ink"
                }`}
              >
                {pill.name}
                <span className={active ? "ml-1.5 text-white/70" : "ml-1.5 text-neutral-400"}>{pill.count}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {canPrev && <PillArrow direction="prev" onClick={() => scrollPage(-1)} />}
      {canNext && <PillArrow direction="next" onClick={() => scrollPage(1)} />}
    </div>
  );
}

function PillArrow({ direction, onClick }: { direction: "prev" | "next"; onClick: () => void }) {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction === "prev" ? "Categorias anteriores" : "Mais categorias"}
      className={`absolute top-1/2 hidden h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-neutral-200 bg-white text-ink shadow-md [@media(hover:hover)]:flex ${
        direction === "prev" ? "left-0" : "right-0"
      }`}
    >
      <Icon className="h-4 w-4" strokeWidth={2} />
    </button>
  );
}

function buildOfertasUrl(categorySlug: string | undefined, q: string): string {
  const qs = new URLSearchParams();
  if (categorySlug) qs.set("categoria", categorySlug);
  if (q) qs.set("q", q);
  const query = qs.toString();
  return `${SUPER_OFERTAS_HREF}${query ? `?${query}` : ""}`;
}
