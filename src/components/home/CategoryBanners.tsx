import Link from "next/link";
import type { TileApi } from "@/types/api/tile";
import { resolveCollectionHref } from "@/lib/api/resolve-href";

// This is the FIRST/original instance of this banner grid (right after New
// Arrivals) — deliberately women-filtered per user direction, 2026-09-23.
// The replica placed after Men's Collection (BrandCollectionBanners.tsx)
// stays unfiltered/general — that one was NOT meant to change here.
const FALLBACK_BANNERS = [
  { label: "Footwear Women", href: "/collections/sneakers?gender=women", image: "/home/footwearwomen.png" },
  { label: "Clothing Women", href: "/collections/apparel?gender=women", image: "/home/clotheswomen.png" },
  { label: "Accessories Women", href: "/collections/accessories?gender=women", image: "/home/acessorieswomen.png" },
];

interface Banner {
  label: string;
  href: string;
  image: string;
}

// The API's tile.title ("Sneakers"/"Apparel") doesn't match the storefront's
// display copy — same override-not-source pattern as Header.tsx's
// NAV_LABEL_OVERRIDES for the exact same category pair. Only the label
// shown changes; the slug used to resolve the href stays the API's own.
const LABEL_OVERRIDES: Record<string, string> = {
  sneakers: "Footwear Women",
  apparel: "Clothing Women",
  accessories: "Accessories Women",
};

// The backend's tile system has no concept of a "women" variant image — its
// imageSrc is always the generic category photo. Since this section is now
// specifically the women's version, its image is always one of the 3 local
// women-specific photos supplied for this exact purpose, never tile.imageSrc.
const WOMEN_IMAGES: Record<string, string> = {
  sneakers: "/home/footwearwomen.png",
  apparel: "/home/clotheswomen.png",
  accessories: "/home/acessorieswomen.png",
};

// tile.href from the API points at its own /products?categoryId= scheme, not
// this app's routes — resolve by tile.title against our known local
// collection slugs instead (see PLANO-INTEGRACAO-HOMEPAGE.md §5.6). `?gender=women`
// is appended here (not part of resolveCollectionHref, which stays a
// general-purpose resolver used elsewhere unfiltered) — the Collection
// page already reads any non-reserved query key as a facet, confirmed live
// for `gender` in GUIDE-MELHORAMENTO's Men's/Women's Collection work.
//
// ⚠️ Known data gap, confirmed live 2026-09-23: Accessories has a `gender`
// facet in the schema, but 0 products are actually tagged `women` in it
// today (Sneakers has 5, Apparel has 9) — the "Accessories Women" tile will
// link to a real, working, but currently EMPTY filtered view until that
// category gets women-tagged inventory. Not something the frontend can fix.
function toBanners(tiles: TileApi[]): Banner[] {
  return tiles
    .slice()
    .sort((a, b) => a.position - b.position)
    .flatMap((tile) => {
      const href = resolveCollectionHref(tile.title);
      if (!href) return [];
      const key = tile.title.trim().toLowerCase();
      const label = LABEL_OVERRIDES[key] ?? tile.title;
      const image = WOMEN_IMAGES[key] ?? tile.imageSrc;
      return [{ label, href: `${href}?gender=women`, image }];
    });
}

export default function CategoryBanners({ tiles }: { tiles: TileApi[] }) {
  const banners = tiles.length > 0 ? toBanners(tiles) : [];
  const resolved = banners.length > 0 ? banners : FALLBACK_BANNERS;

  return (
    <section className="grid grid-cols-1 sm:grid-cols-3">
      {resolved.map((banner) => (
        <Link key={banner.label} href={banner.href} className="group relative flex h-80 items-end justify-center overflow-hidden">
          {/* Plain <img>, not next/image — see HeroCarousel.tsx for why. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={banner.image}
            alt={banner.label}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/25" />
          <div className="relative z-10 mb-8 flex flex-col items-center gap-3 text-white">
            <span className="text-2xl font-medium">{banner.label}</span>
            <span className="border border-white px-5 py-2 text-xs font-semibold uppercase tracking-wide">
              View All
            </span>
          </div>
        </Link>
      ))}
    </section>
  );
}
