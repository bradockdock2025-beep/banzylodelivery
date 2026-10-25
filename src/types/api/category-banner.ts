// Shape of GET /homepage/category-banners — confirmed live 2026-10-24
// (STACKZ/postman/GUIA-FRONTEND-LOJA-BANNERS-CATEGORIA-2026-10-24.md).
// Already filtered (active, in date range, category with products) and
// ordered server-side.
export interface CategoryBannerApi {
  id: string;
  title: string;
  subtitle: string | null;
  ctaLabel: string;
  /** Ready-made /c/<slug> link. */
  href: string;
  navigation: { slug: string; name: string; icon: string | null };
  desktopImage: string | null;
  /** null = use desktopImage on small screens too. */
  mobileImage: string | null;
  /** Card background when there is no image; null = front's own gradient. */
  backgroundColor: string | null;
  position: number;
}
