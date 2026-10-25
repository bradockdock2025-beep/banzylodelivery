"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import CollectionControls, { type GridDensity } from "@/components/collection/CollectionControls";
import FilterSidebar from "@/components/collection/FilterSidebar";
import MobileFilterSheet from "@/components/collection/MobileFilterSheet";
import MobileSortSheet from "@/components/collection/MobileSortSheet";
import InfiniteScrollSentinel from "@/components/collection/InfiniteScrollSentinel";
import ProductGrid from "@/components/product/ProductGrid";
import { Spinner } from "@/components/ui/spinner";
import { getProducts, getCatalogFilters } from "@/lib/api/catalog";
import {
  needsRemoteData,
  deriveLocalProducts,
  paginateProducts,
  createDefaultLocalState,
  type LocalFilterState,
} from "@/lib/catalog-local";
import type { CatalogSort } from "@/lib/catalog-query";
import type { ProductCardVM } from "@/types/view/product-card";
import type { CatalogFiltersVM, CatalogCategoryOption } from "@/types/view/catalog-filters";

// General "browse everything" section for the Home — PLANO-HOME-GRID-GERAL-MEESHO.md.
// Deliberately NOT CollectionBody.tsx with categoryId="": no subcategory
// dataset-swap, no breadcrumb/title, no in-place category filter. "Category"
// here is a shortcut into the focused collection page (handleSelectCategory
// below), everything else (brand/facet/price/sort/infinite scroll) reuses
// the exact same collection-page components and catalog-local.ts logic.

const DENSITY_TO_COLUMNS = { 2: 3, 3: 4, list: 1 } as const;

// Same ceiling lib/search-index.ts already uses to fetch the whole catalog
// in one request (287 products today) — revisit if the catalog outgrows this.
const HOME_DISCOVERY_LIMIT = 500;

// Defensive clamp for the price slider's displayed bound only — confirmed
// live a single bad listing (priceMax in the hundreds of millions) would
// otherwise make the slider span an unusable range. Never affects which
// products are returned, only what the slider itself shows as its ceiling.
const PRICE_DISPLAY_CEILING = 5000;

function clampPriceDisplay(filters: CatalogFiltersVM): CatalogFiltersVM {
  return { ...filters, priceMax: Math.min(filters.priceMax, PRICE_DISPLAY_CEILING) };
}

export default function ProductDiscovery() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  // Render Home first, load this section's data only once it's actually
  // scrolled into view — same "warm up in background, never block" approach
  // as CollectionsPrefetch.tsx, just lazier (on-scroll, not on-mount): this
  // section's dataset is the whole catalog, too heavy to fetch unconditionally
  // on every Home visit.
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

  const [baseProducts, setBaseProducts] = useState<ProductCardVM[]>([]);
  const [baseFilters, setBaseFilters] = useState<CatalogFiltersVM | null>(null);
  // Derived, not stored state: "loading" is simply "started but the data
  // hasn't landed yet" — avoids a synchronous setState(true) at the top of
  // the effect below just to flip it back off once the fetch resolves.
  const isLoading = started && !baseFilters;

  useEffect(() => {
    if (!started) return;
    let cancelled = false;
    const params = { categoryId: "", brand: [], facets: [], page: 1, limit: HOME_DISCOVERY_LIMIT };
    Promise.all([getProducts(params), getCatalogFilters(params)]).then(([productsRes, filtersRes]) => {
      if (cancelled) return;
      setBaseProducts(productsRes.items);
      setBaseFilters(filtersRes);
    });
    return () => {
      cancelled = true;
    };
  }, [started]);

  const [density, setDensity] = useState<GridDensity>(3);
  const [filterState, setFilterState] = useState<LocalFilterState>(createDefaultLocalState());
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [isSortSheetOpen, setIsSortSheetOpen] = useState(false);
  const [remoteData, setRemoteData] = useState<{ products: ProductCardVM[]; filters: CatalogFiltersVM } | null>(
    null
  );
  const [isFetching, setIsFetching] = useState(false);
  const requestIdRef = useRef(0);

  // Background remote fetch for a facet or newest/relevance sort — mirrors
  // CollectionBody.tsx exactly, just with categoryId="" (whole catalog).
  useEffect(() => {
    if (!baseFilters) return;

    if (!needsRemoteData(filterState)) {
      requestIdRef.current++;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRemoteData(null);
      setIsFetching(false);
      return;
    }

    const requestId = ++requestIdRef.current;
    setIsFetching(true);
    const params = {
      categoryId: "",
      brand: filterState.brand,
      facets: filterState.facets,
      minPrice: filterState.minPrice,
      maxPrice: filterState.maxPrice,
      sort: filterState.sort,
      page: 1,
      limit: HOME_DISCOVERY_LIMIT,
    };
    Promise.all([getProducts(params), getCatalogFilters(params)])
      .then(([productsRes, filtersRes]) => {
        if (requestIdRef.current !== requestId) return; // resposta obsoleta — filtro já mudou de novo
        setRemoteData({ products: productsRes.items, filters: filtersRes });
      })
      .finally(() => {
        if (requestIdRef.current === requestId) setIsFetching(false);
      });
    // filterState.page fica de fora de propósito: trocar de página nunca
    // precisa de fetch novo, é sempre slice local sobre o que já temos.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseFilters, filterState.brand, filterState.facets, filterState.minPrice, filterState.maxPrice, filterState.sort]);

  const workingFilters = remoteData?.filters ?? baseFilters;

  const displayed = useMemo(() => {
    if (!baseFilters) return { items: [] as ProductCardVM[], meta: { total: 0, page: 1, limit: filterState.limit, totalPages: 1 } };
    const source = remoteData ? remoteData.products : deriveLocalProducts(baseProducts, baseFilters, filterState);
    return paginateProducts(source, filterState.page, filterState.limit);
  }, [remoteData, baseProducts, baseFilters, filterState]);

  function handleToggleBrand(value: string) {
    setFilterState((prev) => {
      const has = prev.brand.includes(value);
      return { ...prev, brand: has ? prev.brand.filter((v) => v !== value) : [...prev.brand, value], page: 1 };
    });
  }

  function handleToggleFacet(key: string, value: string) {
    setFilterState((prev) => {
      const token = `${key}:${value}`;
      const has = prev.facets.includes(token);
      return { ...prev, facets: has ? prev.facets.filter((f) => f !== token) : [...prev.facets, token], page: 1 };
    });
  }

  function handlePriceChange(min: number, max: number) {
    setFilterState((prev) => ({ ...prev, minPrice: min, maxPrice: max, page: 1 }));
  }

  function handleSortChange(sort: CatalogSort) {
    setFilterState((prev) => ({ ...prev, sort, page: 1 }));
  }

  function handleLoadMore() {
    setFilterState((prev) => ({ ...prev, page: prev.page + 1 }));
  }

  function handleClearAll() {
    setFilterState(createDefaultLocalState());
  }

  // "Category" here isn't an in-place filter (our backend models one
  // categoryId per request, not a list — see PLANO-HOME-GRID-GERAL-MEESHO.md
  // §1) — it's a shortcut into that category's own focused collection page.
  function handleSelectCategory(sub: CatalogCategoryOption) {
    router.push(`/collections/${sub.slug}`);
  }

  // Reserved height while idle/loading so the section never shifts the
  // layout around it once data arrives.
  if (!started) {
    return <div ref={containerRef} className="h-[400px]" />;
  }
  if (isLoading || !workingFilters) {
    return (
      <div ref={containerRef} className="flex h-[400px] items-center justify-center">
        <Spinner className="h-6 w-6 text-neutral-400" />
      </div>
    );
  }

  const categoryOptions = workingFilters.subcategories;
  const clampedFilters = clampPriceDisplay(workingFilters);

  return (
    <section ref={containerRef} className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-900">Shop All</h2>
      <p className="mt-1 text-xs text-neutral-500">{displayed.meta.total} products</p>

      <div className="mt-6">
        <CollectionControls
          density={density}
          onDensityChange={setDensity}
          sort={filterState.sort}
          onSortChange={handleSortChange}
          onOpenFilterSheet={() => setIsFilterSheetOpen(true)}
          onOpenSortSheet={() => setIsSortSheetOpen(true)}
        />
      </div>

      <MobileFilterSheet
        isOpen={isFilterSheetOpen}
        onClose={() => setIsFilterSheetOpen(false)}
        filters={clampedFilters}
        categoryOptions={categoryOptions}
        activeCategoryId=""
        appliedFilterState={filterState}
        onApply={setFilterState}
        onSelectSubcategory={handleSelectCategory}
      />
      <MobileSortSheet
        isOpen={isSortSheetOpen}
        onClose={() => setIsSortSheetOpen(false)}
        sort={filterState.sort}
        onSortChange={handleSortChange}
      />

      {/* Feedback mínimo, igual CollectionBody.tsx: barra fina só durante o
          fetch em background, nunca skeleton, nunca esconde grid/sidebar. */}
      <div className="mt-6 h-0.5 w-full bg-neutral-100" aria-hidden={!isFetching}>
        {isFetching && <div className="h-full w-full animate-pulse bg-black" />}
      </div>

      <div className="mt-6 flex flex-col gap-10 lg:flex-row">
        <FilterSidebar
          filters={clampedFilters}
          categoryOptions={categoryOptions}
          activeCategoryId=""
          selectedBrands={filterState.brand}
          selectedFacets={filterState.facets}
          selectedMinPrice={filterState.minPrice}
          selectedMaxPrice={filterState.maxPrice}
          onToggleBrand={handleToggleBrand}
          onToggleFacet={handleToggleFacet}
          onPriceChange={handlePriceChange}
          onSelectSubcategory={handleSelectCategory}
        />
        <div className="flex-1">
          {displayed.items.length === 0 ? (
            <div className="flex flex-col items-center gap-4 py-24 text-center">
              <p className="text-neutral-500">No products found with these filters.</p>
              <button
                onClick={handleClearAll}
                className="border border-black px-6 py-3 text-xs font-semibold uppercase tracking-wide hover:bg-black hover:text-white"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <>
              <ProductGrid products={displayed.items} columns={DENSITY_TO_COLUMNS[density]} imageBg="neutral" />
              <InfiniteScrollSentinel
                hasMore={displayed.meta.page < displayed.meta.totalPages}
                onLoadMore={handleLoadMore}
              />
            </>
          )}
        </div>
      </div>
    </section>
  );
}
