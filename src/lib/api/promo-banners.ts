import type { BannerApi, PromoBannerItem } from "@/types/api/banner";
import { apiFetch } from "./http";
import { REVALIDATE } from "./config";

// Empty list on error: PromoBanners then renders nothing (no empty gap).
export async function getPromoBanners(): Promise<PromoBannerItem[]> {
  try {
    const banners = await apiFetch<BannerApi[]>("/banners?context=home-promo", {
      revalidate: REVALIDATE.promoBanners,
    });
    return banners.map((banner) => ({
      id: banner.id,
      title: banner.altText ?? banner.title,
      imageUrl: banner.imageUrl,
      mobileImageUrl: banner.mobileImageUrl ?? banner.imageUrl,
      imageWidth: banner.imageWidth,
      imageHeight: banner.imageHeight,
      href: banner.href,
    }));
  } catch {
    return [];
  }
}
