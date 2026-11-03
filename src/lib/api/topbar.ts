import type { TopBarConfigApi } from "@/types/api/topbar";
import { getSiteConfig } from "./site-config";

// `header.topBar` of GET /site/config (GUIA_FRONTEND_LOJA_BANNERS_E_CONFIG_SITE.md
// §2.3). null = the admin switched the whole black bar off.
export async function getTopBar(): Promise<TopBarConfigApi | null> {
  return (await getSiteConfig()).header.topBar;
}
