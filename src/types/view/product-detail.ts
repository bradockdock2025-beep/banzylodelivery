// The normalized product-detail shape the PDP components consume — adapted
// once from ProductDetailApi in src/lib/api/product-detail.ts, so components
// never touch string prices, nested facetValues, or unsorted images.

export interface ProductVariantVM {
  /** variant.id — the value that feeds the cart and Make Offer later. */
  id: string;
  /** facetValue.label of the size facet ("EU 42" | "S"); "" when the product isn't sized. */
  sizeLabel: string;
  /** size_men | size_women | size_kids | size_apparel — or null. */
  sizeFacetKey: string | null;
  /** Portuguese color name ("Branco") and swatch hex, or null. */
  colorLabel: string | null;
  colorHex: string | null;
  price: number;
  compareAtPrice: number | null;
  available: boolean;
  availableQuantity: number;
  purchaseMode: "normal" | "presale" | "sold_out" | "presale_sold_out" | string;
  /** Gates the "Make Offer" button — see GUIA-INTEGRACAO-OFERTAS.md §0. */
  offerEnabled: boolean;
}

export interface ProductFacetVM {
  key: string;
  name: string;
  label: string;
}

export interface ProductDetailVM {
  id: string;
  slug: string;
  name: string;
  brandName: string | null;
  brandSlug: string | null;
  categoryName: string | null;
  categorySlug: string | null;
  description: string | null;
  /** images sorted by position -> url. */
  images: string[];
  /** min price across active variants (the "from" price). */
  priceFrom: number;
  /** min compareAtPrice across active variants, or null when none is discounted. */
  compareAtPriceFrom: number | null;
  variants: ProductVariantVM[];
  /** Product-scoped facets, e.g. { key: "garment_type", name: "Style", label: "Sweatpants" }.
   * Excludes "condition" — that one gets its own field below. */
  productFacets: ProductFacetVM[];
  /** "New" | "Like New" | "Used – Good" | "Used – Fair" — product-scoped facet
   * (RELATORIO-FRONTEND-VENDA-CONDICAO-PRODUTO-2026-10-11.md), same label the
   * admin set, not derived from variant.title. Null until the backend's
   * migration backfills every product (pending as of that report). */
  condition: string | null;
  inStock: boolean;
  siblings: ProductSiblingsVM | null;
  deal: { campaign: string; endsAt: string | null } | null;
  /** From the API, same as the card; 0 = no discount. */
  discountPercent: number;
}

export interface ProductSiblingsVM {
  label: string;
  kind: string;
  items: { slug: string; label: string; hex: string | null; image: string | null; inStock: boolean; current: boolean }[];
}
