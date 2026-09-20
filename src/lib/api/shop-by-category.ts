import { getProducts } from "./catalog";

// Real categoryIds confirmed live against GET /categories (2026-09-20) — same
// IDs already used elsewhere (config.ts's NEW_ARRIVALS_CATEGORY_IDS covers
// Apparel; Dresses/Tops are its subcategories, not top-level).
const APPAREL_ID = "906bf243-dec2-4cd6-89ad-085389ddd5f4";
const DRESSES_ID = "11300504-f2c8-4a24-865d-29a3afc99d2e";
const TOPS_ID = "cef20acb-f27c-4b6f-8d4e-c23d5beb95d0";

export interface ShopByCategoryTile {
  key: string;
  label: string;
  href: string;
  imageUrl: string | null;
  imageAlt: string;
}

interface TileSpec {
  key: string;
  label: string;
  href: string;
  categoryId: string;
  /** garment_type facet token, e.g. "garment_type:hoodie" — omitted for the two tiles
   * that are real subcategories (Dresses/Tops) rather than a facet within Apparel. */
  facet?: string;
}

// Confirmed live 2026-09-20 (see HOME-INTEGRACAO/PLANO-IMPLEMENTACAO-SHOP-BY-CATEGORY.md):
// all 8 have real product data today.
//
// "Pants" fix (FIX-TILE-PANTS-SHOP-BY-CATEGORY.md, applied 2026-09-20):
// `garment_type:pants` alone only covers 13 products and hides the 119
// sweatpants, which are physically pants too — the pants/sweatpants split is
// a data-entry artifact, not a product decision, and the template has one
// "Pants" tile, not two. `pants|sweatpants` is the backend's documented OR
// syntax for two values of the same facet — confirmed live just now to
// return 123 (not 13+119=132; ~9 products carry both tags, correctly
// deduplicated by the OR). The href uses the comma-separated form
// (`?garment_type=pants,sweatpants`) instead of the pipe, matching how
// catalog-local.ts's parseFilterSearchParams reads multiple values for one
// facet key from the URL — confirmed live to produce the identical total.
const TILE_SPECS: TileSpec[] = [
  { key: "t-shirts", label: "T-Shirts", href: "/collections/apparel?garment_type=t-shirt", categoryId: APPAREL_ID, facet: "garment_type:t-shirt" },
  { key: "shirts", label: "Shirts", href: "/collections/apparel?garment_type=shirt", categoryId: APPAREL_ID, facet: "garment_type:shirt" },
  { key: "hoodies", label: "Hoodies", href: "/collections/apparel?garment_type=hoodie", categoryId: APPAREL_ID, facet: "garment_type:hoodie" },
  { key: "jackets", label: "Jackets", href: "/collections/apparel?garment_type=jacket", categoryId: APPAREL_ID, facet: "garment_type:jacket" },
  { key: "pants", label: "Pants", href: "/collections/apparel?garment_type=pants,sweatpants", categoryId: APPAREL_ID, facet: "garment_type:pants|sweatpants" },
  { key: "shorts", label: "Shorts", href: "/collections/apparel?garment_type=shorts", categoryId: APPAREL_ID, facet: "garment_type:shorts" },
  { key: "dresses", label: "Dresses", href: "/collections/dresses", categoryId: DRESSES_ID },
  { key: "tops", label: "Tops", href: "/collections/tops", categoryId: TOPS_ID },
];

// Each tile shows ONE representative real product photo, not an icon —
// limit:1 per tile is deliberate (not building a mini-grid inside the tile).
// Reuses getProducts() from catalog.ts as-is — same /products endpoint,
// same never-throw contract, no new backend integration.
export async function getShopByCategoryTiles(): Promise<ShopByCategoryTile[]> {
  const results = await Promise.all(
    TILE_SPECS.map((spec) =>
      getProducts({
        categoryId: spec.categoryId,
        brand: [],
        facets: spec.facet ? [spec.facet] : [],
        page: 1,
        limit: 1,
      })
    )
  );

  return TILE_SPECS.flatMap((spec, i) => {
    const item = results[i].items[0];
    // No product for this tile today — drop it rather than render an empty
    // tile (same resiliency rule as the rest of the home sections).
    if (!item) return [];
    return [{ key: spec.key, label: spec.label, href: spec.href, imageUrl: item.imageUrl, imageAlt: item.name }];
  });
}
