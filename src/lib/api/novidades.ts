import type { ProductCardVM } from "@/types/view/product-card";
import { apiFetch } from "./http";
import { REVALIDATE } from "./config";
import { getProducts } from "./catalog";

// Novidades page (GUIA_FRONTEND_NOVIDADES.md): the `novidades` collection
// node, split into parts by `section` on both /products and /catalog/filters.
export const NOVIDADES_NAV = "novidades";

export interface NoveltySectionTab {
  /** "" = Todos (no `section` param). */
  section: string;
  label: string;
}

export const NOVIDADES_TABS: NoveltySectionTab[] = [
  { section: "", label: "Todos" },
  { section: "launch", label: "Lançamentos" },
  { section: "trend", label: "Tendências" },
  { section: "soon", label: "Em breve" },
];

/** Tabs whose grid has products (meta.total > 0) — empty ones are hidden. */
export async function getVisibleNovidadesTabs(locale: string): Promise<NoveltySectionTab[]> {
  const totals = await Promise.all(
    NOVIDADES_TABS.map((tab) =>
      getProducts({
        categoryId: "",
        nav: NOVIDADES_NAV,
        section: tab.section || undefined,
        brand: [],
        facets: [],
        locale,
        page: 1,
        limit: 1,
      }).then((res) => res.meta.total)
    )
  );
  return NOVIDADES_TABS.filter((_, i) => totals[i] > 0);
}

interface ReleaseCalendarApi {
  data: Array<{ id: string; expectedAvailableAt: string | null }>;
}

// The listing doesn't carry the arrival date of "Em breve" products; the
// release calendar does (nearest presale date per product, max 48).
// No-op when nothing in the list is "soon".
export async function withArrivalDates(products: ProductCardVM[]): Promise<ProductCardVM[]> {
  if (!products.some((p) => p.novelty === "soon")) return products;
  let dates: Map<string, string | null>;
  try {
    const res = await apiFetch<ReleaseCalendarApi>("/catalog/release-calendar?limit=48", {
      revalidate: REVALIDATE.catalogProducts,
    });
    dates = new Map(res.data.map((item) => [item.id, item.expectedAvailableAt]));
  } catch {
    return products;
  }
  return products.map((p) => (p.novelty === "soon" ? { ...p, noveltyDate: dates.get(p.id) ?? null } : p));
}
