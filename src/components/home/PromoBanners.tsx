import Link from "next/link";
import { SITE_CONTAINER } from "@/components/layout/site-container";
import type { PromoBannerItem } from "@/lib/placeholder/promo-banners";

// Row of 4 promo banners under the SuperOfertas slider (2×2 below lg). The
// source artwork mixes ~1.17 and ~1.04 ratios, so every tile is forced to one
// 11/10 frame with object-cover — the trim is a few % per edge, clear of the
// text and buttons baked into the images. Plain <img>, same reason as
// HeroCarousel.tsx.
export default function PromoBanners({ banners }: { banners: PromoBannerItem[] }) {
  if (banners.length === 0) return null;

  return (
    <section aria-label="Destaques" className="bg-white">
      <ul className={`${SITE_CONTAINER} grid grid-cols-2 gap-3 pb-8 sm:gap-4 lg:grid-cols-4 lg:gap-5 lg:pb-10`}>
        {banners.map((banner) => {
          const image = (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={banner.imageUrl}
              alt={banner.title}
              loading="lazy"
              className="aspect-[11/10] w-full rounded-xl object-cover"
            />
          );
          return (
            <li key={banner.title}>
              {banner.href ? (
                <Link
                  href={banner.href}
                  className="block rounded-xl transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  {image}
                </Link>
              ) : (
                image
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
