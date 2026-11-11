import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getNode } from "@/lib/api/navigation";
import { getCatalogFiltersV2 } from "@/lib/api/catalog-v2";
import { getProducts } from "@/lib/api/catalog";
import { ApiError } from "@/lib/api/http";
import { NOVIDADES_NAV, getVisibleNovidadesTabs, withArrivalDates } from "@/lib/api/novidades";
import type { RawSearchParams } from "@/lib/catalog-query";
import { firstOrValue, parseCategorySearchParams } from "@/lib/category-search-params";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale } from "@/lib/locale";
import CategoryPageBody from "@/components/category/CategoryPageBody";
import type { NavigationNodeResponseApi } from "@/types/api/navigation";

const LIMIT = 24;

// /novidades — launches and trends picked by the team, plus presale arriving
// soon (GUIA_FRONTEND_NOVIDADES.md). Same grid/filters/sort as /c/[slug],
// with tabs that switch `section` on both the grid and the filters.
export default async function NovidadesPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const rawSearchParams = await searchParams;
  const cookieStore = await cookies();
  const localeCookie = cookieStore.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(localeCookie) ? localeCookie : DEFAULT_LOCALE;

  let node: NavigationNodeResponseApi;
  try {
    node = await getNode(NOVIDADES_NAV, locale);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }

  const tabs = await getVisibleNovidadesTabs(locale);

  if (tabs.length === 0) {
    return (
      <div>
        <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
          <NovidadesHeader node={node} />
        </div>
        <div className="mx-auto max-w-7xl px-4 py-24 text-center sm:px-6">
          <p className="text-lg font-semibold text-ink">Em breve novidades</p>
          <p className="mt-2 text-sm text-neutral-500">Estamos a preparar os próximos lançamentos. Volte em breve.</p>
        </div>
      </div>
    );
  }

  // A ?section= whose tab is hidden (or invalid) falls back to the first one.
  const requested = firstOrValue(rawSearchParams.section) ?? "";
  const section = tabs.some((tab) => tab.section === requested) ? requested : tabs[0].section;

  const initialState = parseCategorySearchParams(rawSearchParams);
  const queryParams = {
    categoryId: initialState.categoryId,
    nav: NOVIDADES_NAV,
    section: section || undefined,
    brand: initialState.brand,
    facets: initialState.facets,
    minPrice: initialState.minPrice,
    maxPrice: initialState.maxPrice,
    belowRetail: initialState.belowRetail,
    // Default order is the team's: no `sort` param.
    sort: initialState.sort === "relevance" ? undefined : initialState.sort,
    locale,
    page: 1,
    limit: LIMIT,
  };

  const [filters, productsRes] = await Promise.all([getCatalogFiltersV2(queryParams), getProducts(queryParams)]);
  const products = await withArrivalDates(productsRes.items);

  return (
    <div className="pt-2">
      <CategoryPageBody
        header={<NovidadesHeader node={node} />}
        nav={NOVIDADES_NAV}
        locale={locale}
        initialFilters={filters}
        initialProducts={products}
        initialMeta={productsRes.meta}
        initialState={initialState}
        basePath="/novidades"
        tabs={tabs}
        initialSection={section}
        omitDefaultSort
      />
    </div>
  );
}

// Same look as CategoryHeader, minus the product count: a collection's
// scope.productCount is always 0, the grid shows the real total. No
// container of its own — it sits in CategoryPageBody's row, next to the tabs.
function NovidadesHeader({ node }: { node: NavigationNodeResponseApi }) {
  return (
    <div className="min-w-0">
      <h1 className="font-serif text-4xl uppercase tracking-wide text-neutral-900">{node.banner.title}</h1>
      {node.banner.description && <p className="mt-2 max-w-2xl text-sm text-neutral-600">{node.banner.description}</p>}
      <p className="mt-2 text-xs uppercase tracking-wide text-neutral-400">
        <Link href="/" className="hover:text-neutral-600">
          Home
        </Link>
        {" / "}
        {node.name}
      </p>
    </div>
  );
}
