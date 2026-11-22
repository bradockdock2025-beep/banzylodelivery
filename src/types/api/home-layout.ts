import type { ProductListItemApi } from "./catalog";

// GET /home/layout?locale= — the home in the admin's order, only visible
// blocks that have content (GUIA_FRONTEND_LOJA_HOME_LAYOUT.md §1). Fixed
// blocks come with just id/type and keep loading their own data; the two
// dynamic ones carry their content.
export type FixedHomeBlockType =
  | "hero"
  | "trustBar"
  | "categories"
  | "superOfertas"
  | "promoBanners"
  | "productsGrid"
  // "Marcas Originais" slider (GUIA-FRONTEND-LOJA-MARCAS-ORIGINAIS) — content from GET /brands/original.
  | "originalBrands";

export interface FixedHomeBlockApi {
  id: string;
  type: FixedHomeBlockType;
}

export interface BestSellersBlockApi {
  id: string;
  type: "bestSellers";
  // Already worded by the API ("da semana", "do mês" or no period).
  title: string;
  href: string;
  window: string;
  // Same shape as GET /products items; at least 4, up to 18.
  products: ProductListItemApi[];
}

export interface PairBannerApi {
  id: string;
  eyebrow: string | null;
  title: string;
  ctaText: string | null;
  ctaLink: string | null;
  href: string | null;
  imageUrl: string;
  imageWidth: number | null;
  imageHeight: number | null;
  mobileImageUrl: string | null;
  mobileImageWidth: number | null;
  mobileImageHeight: number | null;
  altText: string | null;
  // Visual customization from the admin (GUIA-FRONTEND-LOJA-BANNER-CUSTOMIZACAO-VISUAL).
  // null/absent = the card's default style. Colors arrive validated as hex.
  /** Background of the text column (not the image). */
  backgroundColor?: string | null;
  /** CSS font-family for eyebrow + title, e.g. "Playfair Display, serif". */
  fontFamily?: string | null;
  buttonBackgroundColor?: string | null;
  buttonTextColor?: string | null;
}

export interface BannerPairBlockApi {
  id: string;
  type: "bannerPair";
  /** % width of the left column on wide screens (20–80); absent on old cached
   * responses = 50 (GUIA-FRONTEND-LOJA-BANNER-PAR-LARGURA). */
  leftWidthPercent?: number;
  // Always exactly 2: left, then right.
  banners: PairBannerApi[];
}

export type HomeBlockApi = FixedHomeBlockApi | BestSellersBlockApi | BannerPairBlockApi;

export interface HomeLayoutApi {
  // May contain types this frontend doesn't know yet — those are ignored.
  blocks: Array<HomeBlockApi | { id: string; type: string }>;
}
