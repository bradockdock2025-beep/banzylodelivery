// Shape of GET /products (grid) and GET /catalog/filters (sidebar).
// GET /products is the exact same endpoint used by the homepage's "shop by
// brand" carousels (?brand=) and by collection pages (?categoryId=) — see
// PLANO-INTEGRACAO-ACCESSORIES.md §5. One DTO, one adapter target for both.

export interface ProductListItemApi {
  id: string;
  name: string;
  /** Added by the backend 2026-09-03 (RELATORIO-BACKEND-PERFORMANCE P1) — the
   * grid endpoint now carries the slug, so cards link straight to the PDP
   * without a second lookup. */
  slug: string;
  image: string | null;
  /** Card gallery: up to 6 photo URLs in product-page order, no repeats;
   * images[0] === image (GUIA_FRONTEND_SUPER_OFERTAS.md §3). */
  images?: string[];
  brand: { name: string; logoUrl: string | null } | null;
  priceFrom: number;
  /** Previous ("de") price of the cheapest variant — only sent when it is
   * really higher than priceFrom, otherwise null. */
  compareAtPrice?: number | null;
  /** PLACEHOLDER: not sent by GET /products yet (checked live 2026-10-24) —
   * expected boolean once the backend adds free shipping per product. */
  freeShipping?: boolean;
  /** PLACEHOLDER: not sent by GET /products yet (no reviews in the backend
   * as of 2026-10-24) — expected shape once ratings exist. */
  rating?: { average: number; count: number } | null;
  /** Fields below confirmed live 2026-10-24 (GUIA_FRONTEND_SUPER_OFERTAS.md
   * §3) — present on every GET /products listing, not only on offers. */
  discountPercent?: number;
  stockAvailable?: number;
  /** true when 1 ≤ stockAvailable ≤ 10. */
  lowStock?: boolean;
  soldCount?: number;
  variantCount?: number;
  /** The variant to add straight to the cart when variantCount is 1. */
  defaultVariantId?: string | null;
  /** Non-null = the product is in a campaign (e.g. SuperOfertas). The ONLY
   * signal for "is an offer" — a struck-through price alone is not. */
  deal?: { campaign: string; endsAt: string | null } | null;
  /** Always sent (GUIA_FRONTEND_CONDICAO_E_FARDO.md §1). */
  condition?: ProductConditionApi;
  /** Only on collection listings (nav=novidades): which part of the
   * showcase the product is in; null = no badge (GUIA_FRONTEND_NOVIDADES.md §2). */
  novelty?: NoveltyApi | null;
  featured: boolean;
}

export type NoveltyApi = "launch" | "trend" | "soon";

// New/used badge — same object on cards and on the PDP
// (GUIA_FRONTEND_CONDICAO_E_FARDO.md §1).
export interface ProductConditionApi {
  value: "new" | "used";
  /** "Novo" / "Usado" — the condition without the "Fardo" origin. */
  label: string;
  /** "Como novo" / "Bom estado" / "Estado razoável"; null on new items. */
  grade: string | null;
  origin: "fardo" | null;
  /** "Novo" / "Usado" / "Fardo" — the badge text, shown as-is. */
  badge: string;
}

export interface ProductsResponseApi {
  data: ProductListItemApi[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export interface CatalogCategoryFacetApi {
  id: string;
  name: string;
  slug: string;
  code: string;
  /** Shown even at 0 — backend doesn't hide zero-count categories, see guide §3. */
  count: number;
}

export interface CatalogBrandFacetApi {
  value: string;
  label: string;
  /** Unlike categories/facet values, a brand with count 0 is never present in this array at all. */
  count: number;
}

export interface CatalogFacetValueApi {
  value: string;
  label: string;
  count: number;
  sortOrder: number;
}

export interface CatalogFacetApi {
  key: string;
  name: string;
  /** Confirmed live (2026-08-23) to include at least "checkbox" and "swatch" — treat as open-ended, never hardcode a switch of known keys. */
  inputType: string;
  values: CatalogFacetValueApi[];
}

export interface CatalogFiltersResponseApi {
  /** null when the request has no categoryId (whole-catalog view, confirmed
   * live 2026-10 — see ANALISE-HOME-GRID-GERAL-MEESHO.md). */
  category: { id: string; name: string; slug: string } | null;
  categories: CatalogCategoryFacetApi[];
  brands: CatalogBrandFacetApi[];
  /** Varies in length and content per category — confirmed live: Accessories has only "color", Sneakers/Apparel have "gender" + "color". Never assume a fixed set. */
  facets: CatalogFacetApi[];
  /** String on the wire, not number — Number() before use. */
  priceMin: string;
  priceMax: string;
}
