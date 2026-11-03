import type { MainNavConfigApi } from "@/types/api/main-nav";

// Fallback only — used when GET /site/config fails (lib/api/site-config.ts).
// Labels/order from the Home Redesign V2 template
// (HOME-REDESIGN-V2/01_ENTENDIMENTO-TOPBAR-HERO.md §5). Only "/" exists
// today — the other hrefs are the planned routes for pages still to be
// built (app/offers/ only has the single-offer page /offers/[offerId], no
// listing, so "Ofertas" gets its own planned route too).
// "Roupas Angolanas" was dropped (2026-10-25): the real section is the API's
// "Moda Africana" menu entry, added after "Ofertas" by withMenuShortcuts.
export const MAIN_NAV_PLACEHOLDER: MainNavConfigApi = {
  links: [
    { id: "inicio", label: "Início", href: "/", badge: null },
    { id: "novidades", label: "Novidades", href: "/novidades", badge: null },
    { id: "mais-vendidos", label: "Mais Vendidos", href: "/mais-vendidos", badge: null },
    { id: "ofertas", label: "Ofertas", href: "/ofertas", badge: null },
    { id: "cupons", label: "Cupons", href: "/cupons", badge: null },
    { id: "envio-rapido", label: "Envio Rápido", href: "/envio-rapido", badge: "Novo" },
  ],
  region: { code: "AO", name: "Angola" },
};
