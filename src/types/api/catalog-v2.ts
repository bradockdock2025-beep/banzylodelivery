// Shape of GET /catalog/filters?nav=:slug — catalog v2's "typed" sidebar,
// confirmed live 2026-10-18 against GUIDE-CATALOGO-V2/02_GUIA-PAGINA-CATEGORIA.md.
//
// Deliberately NOT a reuse/extension of CatalogFiltersResponseApi
// (types/api/catalog.ts): confirmed live that the SAME /catalog/filters
// endpoint returns a materially different shape depending on categoryId=
// (old catalog: priceMin/Max as string, no `mode`, facets have only
// `inputType`) vs nav= (this file: `mode: "typed"`, priceMin/Max as number,
// facets carry dataType/display/unit/defaultExpanded/ranges/selected).
// Reusing the old type would silently drop every v2-only field.

export type CatalogV2FacetDataType = "option" | "number";

// Decides the sidebar widget per 02_GUIA-PAGINA-CATEGORIA.md §3's table; fall
// back to `inputType` when `display` is null (attributes inherited from the
// old catalog, e.g. "gender").
export type CatalogV2FacetDisplay = "size_grid" | "swatch" | "range" | null;

export interface CatalogV2FacetValueApi {
  value: string;
  label: string;
  count: number;
  sortOrder: number;
  selected: boolean;
  /** Only present on "swatch" facets (color) — { hex: "#000000" }. */
  extra?: { hex?: string } | null;
}

// Only on numeric facets (dataType: "number", display: "range") — e.g.
// laptop size, capacity. Mutually exclusive with `values` on CatalogV2FacetApi.
export interface CatalogV2FacetRangeApi {
  key: string;
  label: string;
  count: number;
  selected: boolean;
}

export interface CatalogV2FacetApi {
  key: string;
  name: string;
  inputType: string;
  dataType: CatalogV2FacetDataType;
  unit: string | null;
  display: CatalogV2FacetDisplay;
  defaultExpanded: boolean;
  /** Present when dataType is "option" — absent (not just empty) on numeric facets. */
  values?: CatalogV2FacetValueApi[];
  /** Present when dataType is "number". */
  ranges?: CatalogV2FacetRangeApi[];
  min?: number;
  max?: number;
}

export interface CatalogV2CategoryApi {
  id: string;
  name: string;
  /** The CATEGORY's slug, not the menu's — never use to build /c/<slug>,
   * use `id` as the categoryId param instead (confirmed live: the two slug
   * spaces don't overlap, e.g. "footwear-sneakers" vs menu's "shoes-sneakers"). */
  slug: string;
  code: string | null;
  count: number;
}

export interface CatalogV2BrandApi {
  value: string;
  label: string;
  count: number;
  selected: boolean;
}

export interface CatalogV2FiltersResponseApi {
  mode: "typed";
  locale: string;
  scope: { nav: string | null; context: { id: string; name: string; slug: string } };
  category: { id: string; name: string; slug: string };
  categories: CatalogV2CategoryApi[];
  brands: CatalogV2BrandApi[];
  /** Order is meaningful — render in the order received, never re-sort (the
   * "3 moments": this list's length/content changes per nav/categoryId). */
  facets: CatalogV2FacetApi[];
  priceMin: number;
  priceMax: number;
  inStock: { count: number };
  onSale: { count: number };
  total: number;
}
