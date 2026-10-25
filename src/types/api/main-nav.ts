// Expected shape of the future GET /navigation/main-links (no endpoint yet —
// data currently comes from src/lib/placeholder/main-nav.ts). These are the
// curated/marketing links of the header's nav row (Início, Novidades, …),
// NOT product categories: categories keep coming from GET /navigation/menu
// and live inside the "Todas as Categorias" mega-menu.
export interface MainNavLinkApi {
  label: string;
  href: string;
  // Small pill next to the label, e.g. "Novo". null = no badge.
  badge: string | null;
}

export interface MainNavRegionApi {
  // ISO 3166-1 alpha-2, e.g. "AO".
  code: string;
  name: string;
}

export interface MainNavConfigApi {
  links: MainNavLinkApi[];
  region: MainNavRegionApi;
}
