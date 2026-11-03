import type {
  BannerPairBlockApi,
  FixedHomeBlockType,
  HomeLayoutApi,
  PairBannerApi,
} from "@/types/api/home-layout";
import type { ProductCardVM } from "@/types/view/product-card";
import { apiFetch } from "./http";
import { REVALIDATE } from "./config";
import { toProductCardVM } from "./catalog";

export interface BestSellersBlock {
  id: string;
  type: "bestSellers";
  title: string;
  href: string;
  products: ProductCardVM[];
}

export interface BannerPairBlock {
  id: string;
  type: "bannerPair";
  banners: [PairBannerApi, PairBannerApi];
}

export type HomeBlock = { id: string; type: FixedHomeBlockType } | BestSellersBlock | BannerPairBlock;

const FIXED_TYPES: FixedHomeBlockType[] = ["hero", "trustBar", "categories", "superOfertas", "promoBanners", "productsGrid"];

// Request failed → today's fixed order, no new blocks (GUIA_FRONTEND_LOJA_HOME_LAYOUT.md §1).
const FALLBACK_LAYOUT: HomeBlock[] = FIXED_TYPES.map((type) => ({ id: type, type }));

function isFixedType(type: string): type is FixedHomeBlockType {
  return (FIXED_TYPES as string[]).includes(type);
}

export async function getHomeLayout(locale: string): Promise<HomeBlock[]> {
  let layout: HomeLayoutApi;
  try {
    layout = await apiFetch<HomeLayoutApi>(`/home/layout?locale=${locale}`, { revalidate: REVALIDATE.homeLayout });
  } catch (err) {
    if (process.env.NODE_ENV !== "production") console.error("getHomeLayout failed:", err);
    return FALLBACK_LAYOUT;
  }

  // Unknown types are dropped so a future block never breaks the home.
  const blocks: HomeBlock[] = [];
  for (const block of layout.blocks) {
    if (isFixedType(block.type)) {
      blocks.push({ id: block.id, type: block.type });
    } else if (block.type === "bestSellers" && "products" in block) {
      blocks.push({
        id: block.id,
        type: "bestSellers",
        title: block.title,
        href: block.href,
        products: block.products.map(toProductCardVM),
      });
    } else if (block.type === "bannerPair" && "banners" in block) {
      const { banners } = block as BannerPairBlockApi;
      if (banners.length === 2) blocks.push({ id: block.id, type: "bannerPair", banners: [banners[0], banners[1]] });
    }
  }
  return blocks;
}
