import Link from "next/link";
import type { ProductCardVM } from "@/types/view/product-card";
import HomeProductGrid from "@/components/product/HomeProductGrid";

// Same honest limitation as MensCollection.tsx: "View All" points at
// /collections/apparel (the only category-scoped page that can read a
// `gender` facet from the URL). Confirmed live (2026-09-20): this covers 9
// of the section's true 14 products (Apparel-only; the rest are women's
// sneakers, a different category). No cross-category gender page exists in
// this app to link to instead — separate scope from this section.
const VIEW_ALL_HREF = "/collections/apparel?gender=women";

export default function WomensCollection({ products }: { products: ProductCardVM[] }) {
  if (products.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-900">
          Women&apos;s Collection
        </h2>
        <Link href={VIEW_ALL_HREF} className="text-xs font-medium text-neutral-500 hover:text-black">
          View All →
        </Link>
      </div>
      <div className="mt-6">
        <HomeProductGrid products={products} columns={6} />
      </div>
    </section>
  );
}
