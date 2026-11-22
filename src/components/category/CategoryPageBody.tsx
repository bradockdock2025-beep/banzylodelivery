"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import CategorySidebar, { type CategoryFilterState } from "./CategorySidebar";
import CategorySort from "./CategorySort";
import ActiveFilters, { EMPTY_FILTER_STATE, getActiveFilterChips } from "./ActiveFilters";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import ProductGrid from "@/components/product/ProductGrid";
import InfiniteScrollSentinel from "@/components/collection/InfiniteScrollSentinel";
import { getProducts } from "@/lib/api/catalog";
import { getCatalogFiltersV2 } from "@/lib/api/catalog-v2";
import { withArrivalDates, type NoveltySectionTab } from "@/lib/api/novidades";
import type { CatalogQueryParams, CatalogSort } from "@/lib/catalog-query";
import type { ProductCardVM } from "@/types/view/product-card";
import type { CatalogV2FiltersResponseApi } from "@/types/api/catalog-v2";

const LIMIT = 24;

type FullState = CategoryFilterState & { sort: CatalogSort };

// Catalog v2's category page is deliberately NOT local-first like
// CollectionBody.tsx/catalog-local.ts: 02_GUIA-PAGINA-CATEGORIA.md §0 calls
// for a refetch of both /catalog/filters and /products on every filter/sort
// change, with the same params each time. State still syncs to the URL for
// shareable links and working back/forward, but via raw window.history —
// NOT next/navigation's router.replace(), which was confirmed (reading this
// Next 16 version's own router source) to trigger a full server
// re-render/refetch of this route's page.tsx on any searchParams-only
// change, duplicating the fetch below. history.replaceState has one real
// caveat: useSearchParams()/usePathname() stop reflecting the live URL after
// it runs (they read Next's router context, not window.location) — fine
// here since nothing in this route tree reads useSearchParams, and
// CategoryBar.tsx's usePathname() only needs the path, which never changes
// from filtering.
export default function CategoryPageBody({
  nav,
  locale,
  initialFilters,
  initialProducts,
  initialMeta,
  initialState,
  basePath,
  tabs,
  initialSection = "",
  omitDefaultSort = false,
  header,
  fixedBrand,
  emptyMessage,
}: {
  nav: string;
  /** Resolved server-side from the locale cookie (page.tsx) — LanguageSelector.tsx
   * changes the cookie then hard-reloads, so this never goes stale mid-session. */
  locale: string;
  initialFilters: CatalogV2FiltersResponseApi | null;
  initialProducts: ProductCardVM[];
  initialMeta: { total: number; page: number; limit: number; totalPages: number };
  initialState: FullState;
  /** URL the filter state is written to; default /c/<nav>. */
  basePath?: string;
  /** Collection parts shown as tabs above the grid (Novidades): switching
   * one changes `section` on both /products and /catalog/filters. */
  tabs?: NoveltySectionTab[];
  initialSection?: string;
  /** Default ("relevance") order = the team's own order: send no `sort`
   * at all (GUIA_FRONTEND_NOVIDADES.md §1). */
  omitDefaultSort?: boolean;
  /** Page title block rendered on the same row as the tabs (title left,
   * tabs right on wide screens; stacked on phones). */
  header?: ReactNode;
  /** Brand page: this brand slug is always sent and never cleared by the
   * filters (GUIA-FRONTEND-LOJA-MARCAS-ORIGINAIS). */
  fixedBrand?: string;
  /** Shown instead of "Nenhum produto com estes filtros" when nothing is
   * filtered and the page itself has no products (e.g. a new brand). */
  emptyMessage?: string;
}) {
  const [state, setState] = useState<FullState>(initialState);
  const [section, setSection] = useState(initialSection);
  const [filters, setFilters] = useState(initialFilters);
  const [products, setProducts] = useState(initialProducts);
  const [meta, setMeta] = useState(initialMeta);
  const [isFetching, setIsFetching] = useState(false);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const requestIdRef = useRef(0);
  const isFirstRender = useRef(true);
  // InfiniteScrollSentinel's IntersectionObserver can fire onLoadMore more
  // than once while the sentinel stays in view during the fetch (confirmed
  // live on HomeProductsGrid.tsx's identical pattern — React "duplicate
  // key" warning from the same page getting requested twice).
  const isLoadingMoreRef = useRef(false);

  useEffect(() => {
    // Initial data already came from SSR (same params the URL had on load)
    // — skip the redundant immediate refetch on mount.
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const requestId = ++requestIdRef.current;
    setIsFetching(true);
    window.history.replaceState(null, "", buildCategoryUrl(basePath ?? `/c/${nav}`, state, section));

    const params = buildParams(1);
    Promise.all([getCatalogFiltersV2(params), loadProducts(params)])
      .then(([filtersRes, productsRes]) => {
        if (requestIdRef.current !== requestId) return; // stale response — a newer filter change already superseded it
        setFilters(filtersRes);
        setProducts(productsRes.items);
        setMeta(productsRes.meta);
      })
      .finally(() => {
        if (requestIdRef.current === requestId) setIsFetching(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, section]);

  function buildParams(page: number): CatalogQueryParams {
    return {
      categoryId: state.categoryId,
      nav,
      section: section || undefined,
      brand: fixedBrand ? [fixedBrand] : state.brand,
      facets: state.facets,
      minPrice: state.minPrice,
      maxPrice: state.maxPrice,
      belowRetail: state.belowRetail,
      sort: omitDefaultSort && state.sort === "relevance" ? undefined : state.sort,
      locale,
      page,
      limit: LIMIT,
    };
  }

  // Each part has its own categories/facets, so a new tab starts with no
  // filters (the chosen order is kept).
  function handleSectionChange(next: string) {
    if (next === section) return;
    setSection(next);
    setState((prev) => ({ ...EMPTY_FILTER_STATE, sort: prev.sort }));
  }

  function handleLoadMore() {
    if (isLoadingMoreRef.current) return;
    isLoadingMoreRef.current = true;
    const nextPage = meta.page + 1;
    loadProducts(buildParams(nextPage)).then((res) => {
      isLoadingMoreRef.current = false;
      // Confirmed live 2026-10-19 (HomeProductsGrid.tsx hit the same thing):
      // the backend's pagination can return the same product id on two
      // consecutive pages — dedupe defensively so that never produces a
      // React "duplicate key" warning or a card rendered twice here.
      setProducts((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        return [...prev, ...res.items.filter((p) => !seen.has(p.id))];
      });
      setMeta(res.meta);
    });
  }

  // CategorySidebar only knows about CategoryFilterState (no `sort`) — merge
  // onto the full state instead of handing it the raw setState, which would
  // structurally require `sort` on every call it makes.
  function handleFilterChange(next: CategoryFilterState) {
    setState((prev) => ({ ...prev, ...next }));
  }

  // Clears every filter but keeps the chosen sort — ordering isn't a filter.
  function handleClearAll() {
    setState((prev) => ({ ...EMPTY_FILTER_STATE, sort: prev.sort }));
  }

  const activeCount = getActiveFilterChips(filters, state).length;
  const hasTabs = !!tabs && tabs.length > 1;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {(header || hasTabs) && (
        <div className="mb-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          {header}
          {hasTabs && (
            <div
              role="tablist"
              aria-label="Partes"
              className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 lg:shrink-0 [&::-webkit-scrollbar]:hidden"
            >
              {tabs.map((tab) => {
                const isActive = tab.section === section;
                return (
                  <button
                    key={tab.section || "all"}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSectionChange(tab.section)}
                    className={`shrink-0 cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                      isActive ? "border-ink bg-ink text-white" : "border-neutral-300 bg-white text-ink hover:border-ink"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      <div className="flex items-center justify-between gap-4 lg:justify-end">
        <button
          type="button"
          onClick={() => setIsSheetOpen(true)}
          className="border border-black px-4 py-2 text-xs font-semibold uppercase tracking-wide lg:hidden"
        >
          Filtros{activeCount > 0 && ` (${activeCount})`}
        </button>
        <CategorySort sort={state.sort} onChange={(sort) => setState((prev) => ({ ...prev, sort }))} />
      </div>

      <div className="mt-4 h-0.5 w-full bg-neutral-100" aria-hidden={!isFetching}>
        {isFetching && <div className="h-full w-full animate-pulse bg-black" />}
      </div>

      <div className="mt-6 flex flex-col gap-10 lg:flex-row">
        <aside className="hidden w-full lg:block lg:w-56 lg:shrink-0">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide">Filtros</h2>
            {activeCount > 0 && (
              <button type="button" onClick={handleClearAll} className="text-xs font-semibold underline underline-offset-2 hover:text-neutral-500">
                Limpar ({activeCount})
              </button>
            )}
          </div>
          {filters ? (
            <CategorySidebar filters={filters} state={state} onChange={handleFilterChange} />
          ) : (
            <p className="text-sm text-neutral-400">Filtros indisponíveis.</p>
          )}
        </aside>

        <BottomSheet
          isOpen={isSheetOpen}
          onClose={() => setIsSheetOpen(false)}
          title="Filtros"
          footer={
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleClearAll}
                disabled={activeCount === 0}
                className="flex-1 border border-black px-4 py-3 text-xs font-semibold uppercase tracking-wide disabled:border-neutral-300 disabled:text-neutral-400"
              >
                Limpar filtros
              </button>
              <button
                type="button"
                onClick={() => setIsSheetOpen(false)}
                className="flex-1 bg-black px-4 py-3 text-xs font-semibold uppercase tracking-wide text-white"
              >
                Ver {meta.total} produtos
              </button>
            </div>
          }
        >
          {filters ? (
            <CategorySidebar filters={filters} state={state} onChange={handleFilterChange} />
          ) : (
            <p className="text-sm text-neutral-400">Filtros indisponíveis.</p>
          )}
        </BottomSheet>

        <div className="flex-1">
          <ActiveFilters filters={filters} state={state} onChange={handleFilterChange} onClearAll={handleClearAll} />
          {products.length === 0 && activeCount === 0 && emptyMessage ? (
            <p className="py-24 text-center text-neutral-500">{emptyMessage}</p>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center gap-4 py-24 text-center">
              <p className="text-neutral-500">Nenhum produto com estes filtros.</p>
              <button
                type="button"
                onClick={handleClearAll}
                className="border border-black px-6 py-3 text-xs font-semibold uppercase tracking-wide hover:bg-black hover:text-white"
              >
                Limpar filtros
              </button>
            </div>
          ) : (
            <>
              <ProductGrid products={products} columns={4} />
              <InfiniteScrollSentinel hasMore={meta.page < meta.totalPages} onLoadMore={handleLoadMore} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// "Em breve" cards get their arrival date (no-op for every other list).
async function loadProducts(params: CatalogQueryParams) {
  const res = await getProducts(params);
  return { ...res, items: await withArrivalDates(res.items) };
}

function buildCategoryUrl(path: string, state: FullState, section: string): string {
  const qs = new URLSearchParams();
  if (section) qs.set("section", section);
  if (state.categoryId) qs.set("categoryId", state.categoryId);
  if (state.brand.length > 0) qs.set("brand", state.brand.join(","));
  if (state.facets.length > 0) qs.set("facets", state.facets.join(","));
  if (state.minPrice !== undefined) qs.set("minPrice", String(state.minPrice));
  if (state.maxPrice !== undefined) qs.set("maxPrice", String(state.maxPrice));
  if (state.belowRetail) qs.set("belowRetail", "true");
  if (state.sort !== "relevance") qs.set("sort", state.sort);
  const query = qs.toString();
  return `${path}${query ? `?${query}` : ""}`;
}
