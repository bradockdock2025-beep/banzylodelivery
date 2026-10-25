import { apiFetch } from "./http";
import { REVALIDATE } from "./config";
import { toConditionVM } from "./catalog";
import type { ProductsResponseApi } from "@/types/api/catalog";
import type { ProductCardVM } from "@/types/view/product-card";

// GET /products?facets=gender:women&limit=6 — GUIA-ENDPOINT-HOMEPAGE-WOMENS-COLLECTION.md.
// Unlike Men's Collection, no OR with "unisex" here — there's real signal of
// exclusively-women product (explicit "Women's" in the name). Confirmed live
// (2026-09-20): total 14. Same reason as mens-collection.ts for bypassing
// catalog.ts's getProducts(): this is catalog-wide (no categoryId), and that
// function always sends one (confirmed live: empty categoryId → 400).
const WOMENS_COLLECTION_LIMIT = 6;

export async function getWomensCollection(): Promise<ProductCardVM[]> {
  try {
    const res = await apiFetch<ProductsResponseApi>(
      `/products?facets=${encodeURIComponent("gender:women")}&limit=${WOMENS_COLLECTION_LIMIT}`,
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
    if (process.env.NODE_ENV !== "production") console.error("getWomensCollection failed:", err);
    return [];
  }
}
