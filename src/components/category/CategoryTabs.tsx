"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import CategoryThumb from "@/components/layout/CategoryThumb";
import type { NavigationFeaturedBrandApi } from "@/types/api/navigation";

export interface CategoryTabEntry {
  slug: string;
  name: string;
  imageUrl: string | null;
}

// Recommended / Shop By Brand tabs + carousel (02_GUIA-PAGINA-CATEGORIA.md
// §1 "Carrossel"). Entries are precomputed server-side in page.tsx (the
// source differs by page type — top-level vs group/subcategory/shortcut —
// see that file) so this component stays a dumb presentational carousel.
export default function CategoryTabs({
  categorySlug,
  recommended,
  brands,
}: {
  categorySlug: string;
  recommended: CategoryTabEntry[];
  brands: NavigationFeaturedBrandApi[];
}) {
  const [tab, setTab] = useState<"recommended" | "brands">("recommended");
  const scrollerRef = useRef<HTMLDivElement>(null);

  if (recommended.length === 0 && brands.length === 0) return null;

  function scrollByPage(direction: 1 | -1) {
    const node = scrollerRef.current;
    if (!node) return;
    node.scrollBy({ left: direction * node.clientWidth * 0.8, behavior: "smooth" });
  }

  return (
    <div className="mx-auto max-w-7xl border-b border-neutral-200 px-4 py-6 sm:px-6">
      <div className="flex gap-6 text-sm font-semibold uppercase tracking-wide">
        {recommended.length > 0 && (
          <button
            type="button"
            onClick={() => setTab("recommended")}
            className={`pb-2 ${tab === "recommended" ? "border-b-2 border-black text-black" : "text-neutral-400"}`}
          >
            Recommended
          </button>
        )}
        {brands.length > 0 && (
          <button
            type="button"
            onClick={() => setTab("brands")}
            className={`pb-2 ${tab === "brands" ? "border-b-2 border-black text-black" : "text-neutral-400"}`}
          >
            Shop By Brand
          </button>
        )}
      </div>

      <div className="relative mt-4">
        <div
          ref={scrollerRef}
          className="flex gap-4 overflow-x-auto scroll-smooth [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {tab === "recommended"
            ? recommended.map((entry) => (
                <Link key={entry.slug} href={`/c/${entry.slug}`} className="flex w-20 shrink-0 flex-col items-center gap-2 text-center">
                  <CategoryThumb src={entry.imageUrl} alt={entry.name} />
                  <span className="line-clamp-2 text-xs text-neutral-700">{entry.name}</span>
                </Link>
              ))
            : brands.map((brand) => (
                <Link
                  key={brand.slug}
                  href={`/c/${categorySlug}?brand=${brand.slug}`}
                  className="flex w-20 shrink-0 flex-col items-center gap-2 text-center"
                >
                  <CategoryThumb src={brand.logoUrl} alt={brand.name} shape="round" />
                  <span className="line-clamp-2 text-xs text-neutral-700">{brand.name}</span>
                </Link>
              ))}
        </div>
        <button
          type="button"
          onClick={() => scrollByPage(1)}
          aria-label="Scroll right"
          className="absolute right-0 top-1/2 hidden -translate-y-1/2 rounded-full bg-white p-1 shadow md:block"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => scrollByPage(-1)}
          aria-label="Scroll left"
          className="absolute left-0 top-1/2 hidden -translate-y-1/2 rounded-full bg-white p-1 shadow md:block"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
