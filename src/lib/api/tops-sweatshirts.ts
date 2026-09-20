import { getProducts } from "./catalog";
import type { ProductCardVM } from "@/types/view/product-card";

// GET /products?categoryId=<Apparel>&facets=garment_type:t-shirt|jersey|hoodie|sweater|shirt&limit=6
// — GUIA-ENDPOINT-HOMEPAGE-TOPS-SWEATSHIRTS.md. Deliberately garment_type,
// not categoryId=Tops: hoodie physically lives in the Outerwear subcategory,
// not Tops, so a plain Tops-category query would drop every hoodie. Both
// Tops and Outerwear are subcategories of Apparel, so — unlike Men's/Women's
// Collection, which spans separate top-level categories — scoping this to
// Apparel's categoryId is NOT a partial view: confirmed live (2026-09-20)
// it returns the full 36, same as the catalog-wide guide example with no
// categoryId at all. That means this one CAN reuse catalog.ts's getProducts()
// as-is, unlike mens-collection.ts/womens-collection.ts.
const APPAREL_ID = "906bf243-dec2-4cd6-89ad-085389ddd5f4";
const TOPS_SWEATSHIRTS_FACET = "garment_type:t-shirt|jersey|hoodie|sweater|shirt";
const TOPS_SWEATSHIRTS_LIMIT = 6;

export async function getTopsSweatshirts(): Promise<ProductCardVM[]> {
  const res = await getProducts({
    categoryId: APPAREL_ID,
    brand: [],
    facets: [TOPS_SWEATSHIRTS_FACET],
    page: 1,
    limit: TOPS_SWEATSHIRTS_LIMIT,
  });
  return res.items;
}
