import { apiFetch } from "./http";
import { REVALIDATE } from "./config";
import { toConditionVM } from "./catalog";
import type { ProductsResponseApi } from "@/types/api/catalog";
import type { ProductCardVM } from "@/types/view/product-card";

// GET /products?facets=gender:men|unisex&limit=6 — GUIA-ENDPOINT-HOMEPAGE-MENS-COLLECTION.md.
// Deliberately NOT built on catalog.ts's getProducts(): that function always
// sends categoryId (CatalogQueryParams requires it, buildCatalogQueryString
// always sets it) — confirmed live that an empty categoryId gets a 400
// ("categoryId must be a UUID"). This section is catalog-wide by design (the
// catalog has almost no product tagged exclusively "men", so gender:men
// alone would be nearly empty — the guide's own reasoning), so it needs a
// direct apiFetch call with no categoryId param at all, same approach
// already used by lib/api/search.ts's getSearchIndexProducts for the same
// reason.
const MENS_COLLECTION_LIMIT = 6;

export async function getMensCollection(): Promise<ProductCardVM[]> {
  try {
    const res = await apiFetch<ProductsResponseApi>(
      `/products?facets=${encodeURIComponent("gender:men|unisex")}&limit=${MENS_COLLECTION_LIMIT}`,
      { revalidate: REVALIDATE.catalogProducts }
    );
    return res.data.map((item) => ({
      id: item.id,
      slug: item.slug,
      name: item.name,
      brandName: item.brand?.name ?? null,
      imageUrl: item.image,
      priceFrom: item.priceFrom,
      condition: toConditionVM(item.condition),
    }));
  } catch (err) {
    if (process.env.NODE_ENV !== "production") console.error("getMensCollection failed:", err);
    return [];
  }
}
