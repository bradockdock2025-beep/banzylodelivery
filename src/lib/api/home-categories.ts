import { apiFetch } from "./http";
import { REVALIDATE } from "./config";
import { getMenu } from "./navigation";
import type { CategoryBannerApi } from "@/types/api/category-banner";

export interface HomeCategoryCardVM {
  key: string;
  href: string;
  /** Not displayed over an image (the banner art has its text drawn in) —
   * used as the image's alt, and as the visible title only on the no-image
   * fallback card. */
  name: string;
  desktopImage: string | null;
  /** null = desktopImage is used on small screens too. */
  mobileImage: string | null;
  /** lucide icon name, shown on the no-image fallback card. */
  icon: string | null;
  /** No-image fallback background; null = the slider's own gradients. */
  backgroundColor: string | null;
  /** Text drawn over the image — only for banners uploaded without text in
   * the art (brand banners with title/subtitle/ctaLabel set). */
  overlay?: { title: string | null; subtitle: string | null; ctaLabel: string | null } | null;
}

// "Compre por categoria" slider (Home Redesign V2), right under the TrustBar.
// Primary source is GET /homepage/category-banners — only its images and
// href are rendered: the banner art already carries the title/subtitle/"Ver
// mais" drawn in, so the API's text fields are deliberately not overlaid.
//
// While the admin hasn't created any banner yet ([] from the endpoint, or the
// request failed), falls back to GET /navigation/menu's top-level items as
// image-less gradient cards, so the section never disappears. That menu
// request is the same one the root layout makes for the Header (same URL +
// revalidate), so Next's fetch cache serves it without a second hit.
export async function getHomeCategories(locale: string): Promise<HomeCategoryCardVM[]> {
  const banners = await getCategoryBanners(locale);
  if (banners.length > 0) {
    return banners.map((banner) => ({
      key: banner.id,
      href: banner.href,
      name: banner.title,
      desktopImage: banner.desktopImage,
      mobileImage: banner.mobileImage,
      icon: banner.navigation.icon,
      backgroundColor: banner.backgroundColor,
    }));
  }

  const menu = await getMenu(locale);
  return menu.items.map((item) => ({
    key: item.slug,
    href: item.href ?? `/c/${item.slug}`,
    name: item.name,
    desktopImage: null,
    mobileImage: null,
    icon: item.icon,
    backgroundColor: null,
  }));
}

async function getCategoryBanners(locale: string): Promise<CategoryBannerApi[]> {
  try {
    return await apiFetch<CategoryBannerApi[]>(`/homepage/category-banners?locale=${locale}`, {
      revalidate: REVALIDATE.categoryBanners,
    });
  } catch (err) {
    if (process.env.NODE_ENV !== "production") console.error("getCategoryBanners failed:", err);
    return [];
  }
}
