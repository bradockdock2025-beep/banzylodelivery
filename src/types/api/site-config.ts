import type { TrustBarItemApi } from "./trust-bar";
import type { TopBarConfigApi } from "./topbar";
import type { MainNavLinkApi } from "./main-nav";

// GET /site/config — one request for the home's section switches and the
// whole header (GUIA_FRONTEND_LOJA_BANNERS_E_CONFIG_SITE.md §2).
export type HomeSectionKey = "hero" | "trustBar" | "categories" | "superOfertas" | "promoBanners" | "productsGrid";

export interface SiteLogoApi {
  enabled: boolean;
  // null = keep the bundled /brand/Bbanzylo.png.
  imageUrl: string | null;
  mobileImageUrl: string | null;
  width: number;
  height: number;
  altText: string;
}

export interface SiteFeaturesApi {
  favorites: { enabled: boolean };
  cart: { enabled: boolean };
}

export interface SiteConfigApi {
  home: {
    // A key that doesn't come back counts as visible.
    sections: Partial<Record<HomeSectionKey, { visible: boolean }>>;
    trustBar: TrustBarItemApi[];
  };
  header: {
    logo: SiteLogoApi;
    mainLinks: MainNavLinkApi[];
    features: SiteFeaturesApi;
    // null = the whole black bar is switched off.
    topBar: TopBarConfigApi | null;
  };
}
