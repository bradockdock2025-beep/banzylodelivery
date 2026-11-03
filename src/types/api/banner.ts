// GET /banners?context=home-promo — already filtered to active/in-date and
// sorted by `position` (GUIA_FRONTEND_LOJA_BANNERS_E_CONFIG_SITE.md §1).
export interface BannerApi {
  id: string;
  title: string;
  imageUrl: string;
  imageWidth: number | null;
  imageHeight: number | null;
  mobileImageUrl: string | null;
  mobileImageWidth: number | null;
  mobileImageHeight: number | null;
  altText: string | null;
  // null = banner without a link.
  href: string | null;
  position: number;
}

// What PromoBanners renders. The text is baked into each image, so `title`
// is only the alt/aria label.
export interface PromoBannerItem {
  id: string;
  title: string;
  imageUrl: string;
  mobileImageUrl: string;
  imageWidth: number | null;
  imageHeight: number | null;
  href: string | null;
}
