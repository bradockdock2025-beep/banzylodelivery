// `header.mainLinks` of GET /site/config (region stays local). These are the
// curated/marketing links of the header's nav row (Início, Novidades, …),
// NOT product categories: categories keep coming from GET /navigation/menu
// and live inside the "Todas as Categorias" mega-menu.
export interface MainNavLinkApi {
  // Stable id from the API, used as the list key.
  id: string;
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
