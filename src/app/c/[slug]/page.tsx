import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getNode, getMenu } from "@/lib/api/navigation";
import { getCatalogFiltersV2 } from "@/lib/api/catalog-v2";
import { getProducts } from "@/lib/api/catalog";
import { ApiError } from "@/lib/api/http";
import type { RawSearchParams, CatalogSort } from "@/lib/catalog-query";
import { SORT_VALUES } from "@/lib/catalog-query";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale } from "@/lib/locale";
import CategoryHeader from "@/components/category/CategoryHeader";
import CategoryTabs, { type CategoryTabEntry } from "@/components/category/CategoryTabs";
import CategoryPageBody from "@/components/category/CategoryPageBody";
import type { NavigationFeaturedBrandApi, NavigationNodeResponseApi } from "@/types/api/navigation";

const LIMIT = 24;

function firstOrValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function toCsvArray(value: string | string[] | undefined): string[] {
  if (!value) return [];
  const raw = Array.isArray(value) ? value : value.split(",");
  return raw.map((v) => v.trim()).filter(Boolean);
}

// Deliberately NOT lib/catalog-query.ts's parseFilterSearchParams: that
// parser treats every non-reserved query key as a dynamic facet name (right
// for the old catalog's /collections/[handle] URLs). Here `facets` is
// always a single explicit param (CategoryPageBody.tsx's buildCategoryUrl
// writes it that way), so a direct, narrower parse is correct and simpler.
function parseInitialState(searchParams: RawSearchParams) {
  const sortRaw = firstOrValue(searchParams.sort);
  const sort: CatalogSort = (SORT_VALUES as readonly string[]).includes(sortRaw ?? "")
    ? (sortRaw as CatalogSort)
    : "relevance";
  const minPriceRaw = firstOrValue(searchParams.minPrice);
  const maxPriceRaw = firstOrValue(searchParams.maxPrice);

  return {
    categoryId: firstOrValue(searchParams.categoryId) ?? "",
    brand: toCsvArray(searchParams.brand),
    facets: toCsvArray(searchParams.facets),
    minPrice: minPriceRaw ? Number(minPriceRaw) : undefined,
    maxPrice: maxPriceRaw ? Number(maxPriceRaw) : undefined,
    belowRetail: firstOrValue(searchParams.belowRetail) === "true",
    sort,
  };
}

// Carousel source branches by page type (02_GUIA-PAGINA-CATEGORIA.md §1
// "Carrossel") — top-level categories pull from the already-loaded menu's
// strip/featuredBrands; everything else uses this node's own children
// (falling back to the parent's children — the "siblings" — when a leaf
// subcategory has none of its own), and featuredBrands from the top-level
// ancestor (breadcrumb[0]).
async function resolveTabsData(node: NavigationNodeResponseApi, menu: Awaited<ReturnType<typeof getMenu>>, locale: string) {
  const isTopLevel = node.breadcrumb.length === 0;

  if (isTopLevel) {
    const menuItem = menu.items.find((item) => item.slug === node.slug);
    return {
      recommended: (menuItem?.strip ?? []) as CategoryTabEntry[],
      brands: (menuItem?.featuredBrands ?? []) as NavigationFeaturedBrandApi[],
    };
  }

  let children = node.children;
  if (children.length === 0) {
    const parentSlug = node.breadcrumb[node.breadcrumb.length - 1].slug;
    const parentNode = await getNode(parentSlug, locale).catch(() => null);
    children = parentNode?.children ?? [];
  }

  const topSlug = node.breadcrumb[0].slug;
  const topMenuItem = menu.items.find((item) => item.slug === topSlug);

  return {
    recommended: children.map((c) => ({ slug: c.slug, name: c.name, imageUrl: c.imageUrl })),
    brands: topMenuItem?.featuredBrands ?? [],
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  const { slug } = await params;
  const rawSearchParams = await searchParams;

  const cookieStore = await cookies();
  const localeCookie = cookieStore.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(localeCookie) ? localeCookie : DEFAULT_LOCALE;

  let node: NavigationNodeResponseApi;
  try {
    node = await getNode(slug, locale);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    if (err instanceof ApiError && err.status === 410) {
      return (
        <div className="mx-auto max-w-7xl px-4 py-24 text-center sm:px-6">
          <p className="text-lg text-neutral-700">Esta coleção terminou.</p>
        </div>
      );
    }
    throw err;
  }

  const initialState = parseInitialState(rawSearchParams);

  // Same GET /navigation/menu the layout already fetched — Next's fetch
  // cache (revalidate: 300, see lib/api/config.ts) dedupes this against that
  // call rather than hitting the network twice.
  const menu = await getMenu(locale);

  const queryParams = {
    categoryId: initialState.categoryId,
    nav: slug,
    brand: initialState.brand,
    facets: initialState.facets,
    minPrice: initialState.minPrice,
    maxPrice: initialState.maxPrice,
    belowRetail: initialState.belowRetail,
    sort: initialState.sort,
    locale,
    page: 1,
    limit: LIMIT,
  };

  const [filters, productsRes, tabsData] = await Promise.all([
    getCatalogFiltersV2(queryParams),
    getProducts(queryParams),
    resolveTabsData(node, menu, locale),
  ]);

  return (
    <div>
      <CategoryHeader node={node} />
      <CategoryTabs categorySlug={slug} recommended={tabsData.recommended} brands={tabsData.brands} />
      <CategoryPageBody
        nav={slug}
        locale={locale}
        initialFilters={filters}
        initialProducts={productsRes.items}
        initialMeta={productsRes.meta}
        initialState={initialState}
      />
    </div>
  );
}
