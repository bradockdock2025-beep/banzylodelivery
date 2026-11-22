import type { BrandBannerApi } from "@/types/api/brand";
import type { HomeCategoryCardVM } from "./home-categories";
import { apiFetch } from "./http";
import { REVALIDATE } from "./config";

// "Marcas Originais" (GUIA-FRONTEND-LOJA-MARCAS-ORIGINAIS): same presentation
// as "Compre por categoria", so the banners are mapped to the same card VM
// and rendered by CategorySlider. Empty on error → the section isn't drawn.
export async function getBrandBanners(locale: string): Promise<BrandBannerApi[]> {
  try {
    return await apiFetch<BrandBannerApi[]>(`/homepage/brand-banners?locale=${locale}`, {
      revalidate: REVALIDATE.originalBrands,
    });
  } catch (err) {
    if (process.env.NODE_ENV !== "production") console.error("getBrandBanners failed:", err);
    return [];
  }
}

export function toBrandCards(banners: BrandBannerApi[]): HomeCategoryCardVM[] {
  return banners.map((banner) => ({
    key: banner.id,
    // The API's href is the products endpoint; the store page for it is /marcas/<slug>.
    href: brandHref(banner.brand.slug),
    name: banner.brand.name,
    desktopImage: banner.desktopImage,
    mobileImage: banner.mobileImage,
    icon: null,
    backgroundColor: banner.backgroundColor,
    overlay:
      banner.title || banner.subtitle || banner.ctaLabel
        ? { title: banner.title, subtitle: banner.subtitle, ctaLabel: banner.ctaLabel }
        : null,
  }));
}

/** Store page for a brand's products (GET /products?brand=<slug>). */
export function brandHref(slug: string): string {
  return `/marcas/${encodeURIComponent(slug)}`;
}
