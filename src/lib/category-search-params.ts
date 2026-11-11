import type { RawSearchParams, CatalogSort } from "@/lib/catalog-query";
import { SORT_VALUES } from "@/lib/catalog-query";

// Shared by /c/[slug] and /novidades — both write their filter state with
// CategoryPageBody.tsx's buildCategoryUrl.
export function firstOrValue(value: string | string[] | undefined): string | undefined {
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
export function parseCategorySearchParams(searchParams: RawSearchParams) {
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
