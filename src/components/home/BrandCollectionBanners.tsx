import Link from "next/link";

// UI/UX-only pass — static local banner, same visual pattern as
// CategoryBanners.tsx (grid + image + centered label + outlined "View All"),
// replicated as its own section with the new BZ-branded product photography
// (public/home/BZ-SHOES-1.png / BZ-CLOHTES.png / BZ-ACESSORIES.png — same
// 1144x1375 crop, a matched trio) instead of the API-driven tiles. Hrefs are
// the same real category routes CategoryBanners.tsx already resolves to.
const BANNERS = [
  { label: "Footwear", href: "/collections/sneakers", image: "/home/BZ-SHOES-1.png" },
  { label: "Clothing", href: "/collections/apparel", image: "/home/BZ-CLOHTES.png" },
  { label: "Accessories", href: "/collections/accessories", image: "/home/BZ-ACESSORIES.png" },
];

export default function BrandCollectionBanners() {
  return (
    <section className="grid grid-cols-1 sm:grid-cols-3">
      {BANNERS.map((banner) => (
        <Link
          key={banner.label}
          href={banner.href}
          className="group relative flex h-80 items-end justify-center overflow-hidden"
        >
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
