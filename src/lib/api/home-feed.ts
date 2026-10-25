import { apiFetch } from "./http";
import { toProductCardVM, type ProductListResult } from "./catalog";
import type { ProductListItemApi } from "@/types/api/catalog";

// GET /catalog/home-feed — the Home's mixed grid (STACKZ/stockzy-ecommerce-api
// /GUIA_FRONTEND_HOME_FEED.md). Same item shape as GET /products, mixed
// across categories with offers and new arrivals interleaved; the order is
// fixed by `seed`, so every page of one visit continues the same sequence.

interface HomeFeedResponseApi {
  data: ProductListItemApi[];
  meta: { total: number; page: number; limit: number; totalPages: number; seed: string };
}

export interface HomeFeedResult extends ProductListResult {
  /** The seed the API used — reuse it for the next pages when we had none. */
  seed: string | null;
}

const SEED_KEY = "home-feed-seed";

// One seed per visit (sessionStorage dies with the tab → new visit, new
// order). undefined when storage is unavailable (strict private mode): the
// API then generates one and the caller reuses meta.seed.
export function getHomeFeedSeed(): string | undefined {
  try {
    let seed = sessionStorage.getItem(SEED_KEY);
    if (!seed) {
      seed = Math.random().toString(36).slice(2, 12);
      sessionStorage.setItem(SEED_KEY, seed);
    }
    return seed;
  } catch {
    return undefined;
  }
}

// Client-side only (seed is per visit) — not cached by Next. Never throws:
// an empty page is the safe fallback, like getProducts.
export async function getHomeFeed(params: { seed?: string; page: number; limit: number }): Promise<HomeFeedResult> {
  const qs = new URLSearchParams({ page: String(params.page), limit: String(params.limit) });
  if (params.seed) qs.set("seed", params.seed);
  try {
    const res = await apiFetch<HomeFeedResponseApi>(`/catalog/home-feed?${qs}`, { revalidate: false });
    return { items: res.data.map(toProductCardVM), meta: res.meta, seed: res.meta.seed ?? null };
  } catch (err) {
    if (process.env.NODE_ENV !== "production") console.error("getHomeFeed failed:", err);
    return {
      items: [],
      meta: { total: 0, page: params.page, limit: params.limit, totalPages: 0 },
      seed: params.seed ?? null,
    };
  }
}
