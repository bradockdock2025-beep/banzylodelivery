"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { SiteFeaturesApi } from "@/types/api/site-config";

// `header.features` of GET /site/config, fetched once in the root layout and
// shared with every client component that has to hide Favoritos or the cart
// (GUIA_FRONTEND_LOJA_BANNERS_E_CONFIG_SITE.md §2.6).
const SiteFeaturesContext = createContext<SiteFeaturesApi>({
  favorites: { enabled: false },
  cart: { enabled: true },
});

export function SiteFeaturesProvider({ features, children }: { features: SiteFeaturesApi; children: ReactNode }) {
  return <SiteFeaturesContext.Provider value={features}>{children}</SiteFeaturesContext.Provider>;
}

export function useSiteFeatures(): { favoritesEnabled: boolean; cartEnabled: boolean } {
  const features = useContext(SiteFeaturesContext);
  return { favoritesEnabled: features.favorites.enabled, cartEnabled: features.cart.enabled };
}
