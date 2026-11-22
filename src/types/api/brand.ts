// GET /homepage/brand-banners?locale= — "Marcas Originais" lifestyle banners,
// already in the admin's order (GUIA-FRONTEND-LOJA-MARCAS-ORIGINAIS). The
// same brand can appear more than once (different campaigns).
export interface BrandBannerApi {
  id: string;
  /** Usually null: the text is drawn into the image. Only overlaid when set. */
  title: string | null;
  subtitle: string | null;
  ctaLabel: string | null;
  /** API path (/products?brand=<slug>), not a store route. */
  href: string;
  brand: { slug: string; name: string };
  desktopImage: string;
  /** null = desktopImage on narrow screens too. */
  mobileImage: string | null;
  /** Shown while the image loads. */
  backgroundColor: string | null;
  position: number;
}
