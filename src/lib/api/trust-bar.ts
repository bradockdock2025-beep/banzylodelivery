import type { TrustBarItemApi } from "@/types/api/trust-bar";
import { getSiteConfig } from "./site-config";

// `home.trustBar` of GET /site/config — only the visible items, already in
// TrustBarItemApi shape (GUIA_FRONTEND_LOJA_BANNERS_E_CONFIG_SITE.md §2.2).
export async function getTrustBar(): Promise<TrustBarItemApi[]> {
  return (await getSiteConfig()).home.trustBar;
}
