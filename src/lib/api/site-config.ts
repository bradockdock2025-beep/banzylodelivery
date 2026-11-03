import type { HomeSectionKey, SiteConfigApi } from "@/types/api/site-config";
import { TRUST_BAR_PLACEHOLDER } from "@/lib/placeholder/trust-bar";
import { TOP_BAR_PLACEHOLDER } from "@/lib/placeholder/topbar";
import { MAIN_NAV_PLACEHOLDER } from "@/lib/placeholder/main-nav";
import { apiFetch } from "./http";
import { REVALIDATE } from "./config";

// Used only when GET /site/config fails, so the store never loses its
// header — same idea as getMenu's fallback. Mirrors the API's initial values.
const SITE_CONFIG_FALLBACK: SiteConfigApi = {
  home: { sections: {}, trustBar: TRUST_BAR_PLACEHOLDER },
  header: {
    logo: { enabled: true, imageUrl: null, mobileImageUrl: null, width: 249, height: 63, altText: "Banzylo" },
    mainLinks: MAIN_NAV_PLACEHOLDER.links,
    features: { favorites: { enabled: false }, cart: { enabled: true } },
    topBar: TOP_BAR_PLACEHOLDER,
  },
};

// Called from both app/layout.tsx and app/page.tsx — Next's fetch cache
// dedupes it into one request per render.
export async function getSiteConfig(): Promise<SiteConfigApi> {
  try {
    return await apiFetch<SiteConfigApi>("/site/config", { revalidate: REVALIDATE.siteConfig });
  } catch {
    return SITE_CONFIG_FALLBACK;
  }
}

export function isHomeSectionVisible(config: SiteConfigApi, key: HomeSectionKey): boolean {
  return config.home.sections[key]?.visible ?? true;
}
