import { apiFetch } from "./http";
import { REVALIDATE } from "./config";
import { buildCatalogQueryString, type CatalogQueryParams } from "@/lib/catalog-query";
import type { CatalogV2FiltersResponseApi } from "@/types/api/catalog-v2";

// GET /catalog/filters?nav=:slug — the /c/[slug] category page's sidebar.
// Sibling to getCatalogFilters (lib/api/catalog.ts), not a variant of it —
// see types/api/catalog-v2.ts for why the two response shapes can't share a type.
//
// Unlike the old catalog's getCatalogFilters (which falls back to an empty,
// unremarkable VM — fine for a "nice to have" sidebar), a failure here must
// be distinguishable from "this page genuinely has no filters": the category
// page's Promise.allSettled (02_GUIA-PAGINA-CATEGORIA.md §0) renders the grid
// regardless, but the sidebar should say "filtros indisponíveis", not just
// vanish. `null` is that signal.
export async function getCatalogFiltersV2(
  params: CatalogQueryParams
): Promise<CatalogV2FiltersResponseApi | null> {
  try {
    const res = await apiFetch<CatalogV2FiltersResponseApi>(
      `/catalog/filters?${buildCatalogQueryString(params)}`,
      { revalidate: REVALIDATE.catalogFilters }
    );
    // Without a valid `nav` (e.g. the /marcas brand page, brand-only) the API
    // answers in the OLD catalog shape — no mode/onSale/inStock — which this
    // sidebar can't read. Treat it as "no filters" instead of crashing.
    return res?.mode === "typed" ? res : null;
  } catch (err) {
    if (process.env.NODE_ENV !== "production") console.error("getCatalogFiltersV2 failed:", err);
    return null;
  }
}
