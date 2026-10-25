import { apiFetch } from "./http";
import { REVALIDATE } from "./config";
import type { NavigationMenuResponseApi, NavigationNodeResponseApi } from "@/types/api/navigation";

const EMPTY_MENU: NavigationMenuResponseApi = { locale: "pt", items: [] };

// GET /navigation/menu — one request, shared by CategoryBar + MegaMenu (both
// receive it from the same layout.tsx call, never fetch it themselves).
// Safe fallback, never a mock: an empty items[] is itself the documented
// degraded state (01_GUIA-MENU.md "Erros") — CategoryBar then renders just
// the "All Categories" button, MegaMenu shows its own retry message.
export async function getMenu(locale: string = "pt"): Promise<NavigationMenuResponseApi> {
  try {
    return await apiFetch<NavigationMenuResponseApi>(`/navigation/menu?locale=${locale}`, {
      revalidate: REVALIDATE.navigationMenu,
    });
  } catch (err) {
    if (process.env.NODE_ENV !== "production") console.error("getMenu failed:", err);
    return EMPTY_MENU;
  }
}

// GET /navigation/:slug — the category page's primary data source. Unlike
// getMenu, errors are NOT swallowed here: 404 ("not found") and 410
// ("collection ended") are business outcomes the page must render distinct
// UI for (see 02_GUIA-PAGINA-CATEGORIA.md §1 "Erros") — the caller inspects
// the thrown ApiError's `status`, e.g. via next/navigation's notFound().
export async function getNode(slug: string, locale: string = "pt"): Promise<NavigationNodeResponseApi> {
  return apiFetch<NavigationNodeResponseApi>(
    `/navigation/${encodeURIComponent(slug)}?locale=${locale}`,
    { revalidate: REVALIDATE.navigationNode }
  );
}
