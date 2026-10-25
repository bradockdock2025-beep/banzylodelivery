import { apiFetch } from "./http";
import { REVALIDATE } from "./config";
import type { HeroApi } from "@/types/api/hero";
import type { TileApi } from "@/types/api/tile";

// GET /homepage/hero — today it returns a single hero object (or a 200
// with `null` when disabled); the backend is being changed to return several
// slides for the home carousel. Both shapes are accepted here, so once the
// endpoint starts returning an array of the same objects the carousel shows
// them all with no frontend change. Inactive or image-less entries are
// dropped; an empty list means "no hero" (HeroCarousel renders nothing).
export async function getHeroSlides(): Promise<HeroApi[]> {
  try {
    const data = await apiFetch<HeroApi | HeroApi[] | null>("/homepage/hero", { revalidate: REVALIDATE.hero });
    const slides = Array.isArray(data) ? data : data ? [data] : [];
    return slides.filter((slide) => slide.isActive && Boolean(slide.desktopImage));
  } catch (err) {
    if (process.env.NODE_ENV !== "production") console.error("getHeroSlides failed:", err);
    return [];
  }
}

export async function getTiles(section: string): Promise<TileApi[]> {
  try {
    return await apiFetch<TileApi[]>(`/homepage/tiles?section=${encodeURIComponent(section)}`, {
      revalidate: REVALIDATE.tiles,
    });
  } catch (err) {
    if (process.env.NODE_ENV !== "production") console.error("getTiles failed:", err);
    return [];
  }
}
