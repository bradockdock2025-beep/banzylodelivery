import { apiFetch } from "./http";
import { REVALIDATE } from "./config";
import { getProducts } from "./catalog";
import type { CatalogQueryParams } from "@/lib/catalog-query";
import type { SuperOfertasCampaignApi } from "@/types/api/super-ofertas";

/** The campaign is the catalog v2 navigation node with this slug — there is
 * no dedicated endpoint; every offer list is GET /products?nav=super-ofertas. */
export const SUPER_OFERTAS_NAV = "super-ofertas";
export const SUPER_OFERTAS_HREF = "/ofertas";

// GET /navigation/super-ofertas. 404 (no campaign) / 410 (campaign ended)
// and network failures all collapse to null — the home hides the slider and
// /ofertas shows its "no offers right now" state.
export async function getSuperOfertasCampaign(locale: string): Promise<SuperOfertasCampaignApi | null> {
  try {
    return await apiFetch<SuperOfertasCampaignApi>(`/navigation/${SUPER_OFERTAS_NAV}?locale=${locale}`, {
      revalidate: REVALIDATE.navigationNode,
    });
  } catch (err) {
    if (process.env.NODE_ENV !== "production") console.error("getSuperOfertasCampaign failed:", err);
    return null;
  }
}

/** Base params for every offers listing — callers add page/limit/categoryId/search. */
export function superOfertasParams(
  locale: string,
  overrides: Partial<CatalogQueryParams> & Pick<CatalogQueryParams, "page" | "limit">
): CatalogQueryParams {
  return {
    categoryId: "",
    nav: SUPER_OFERTAS_NAV,
    brand: [],
    facets: [],
    sort: "discount_desc",
    locale,
    ...overrides,
  };
}

export function getSuperOfertasProducts(
  locale: string,
  overrides: Partial<CatalogQueryParams> & Pick<CatalogQueryParams, "page" | "limit">
) {
  return getProducts(superOfertasParams(locale, overrides));
}
