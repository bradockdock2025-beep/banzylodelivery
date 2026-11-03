import type { TrustBarItemApi } from "./trust-bar";
import type { TopBarConfigApi } from "./topbar";
import type { MainNavLinkApi } from "./main-nav";
import type { HomeBlockApi } from "./home-layout";

// GET /site/config — the trust bar and the whole header
// (GUIA_FRONTEND_LOJA_BANNERS_E_CONFIG_SITE.md §2). The home's order and
// visibility now come from GET /home/layout (GUIA_FRONTEND_LOJA_HOME_LAYOUT.md).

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
    // Only { id, type } of the visible blocks — the home itself uses
    // GET /home/layout, which also carries the dynamic blocks' content.
    layout?: Array<Pick<HomeBlockApi, "id" | "type">>;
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
