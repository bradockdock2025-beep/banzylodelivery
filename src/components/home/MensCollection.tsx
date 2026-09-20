import Link from "next/link";
import type { ProductCardVM } from "@/types/view/product-card";
import HomeProductGrid from "@/components/product/HomeProductGrid";

// "View All" points at /collections/apparel — the only category-scoped page
// this app has that can read a `gender` facet from the URL. Confirmed live
// (2026-09-20): this only covers 177 of the section's true 263 products
// (Apparel-only; the rest are Sneakers/Accessories items also tagged
// men/unisex). There's no cross-category "browse by gender, any category"
// page in this app to link to instead — building one is separate scope from
// this section, not something to fake here.
const VIEW_ALL_HREF = "/collections/apparel?gender=men,unisex";

export default function MensCollection({ products }: { products: ProductCardVM[] }) {
  if (products.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-900">
          Men&apos;s Collection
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
