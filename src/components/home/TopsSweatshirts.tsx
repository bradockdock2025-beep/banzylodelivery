import Link from "next/link";
import type { ProductCardVM } from "@/types/view/product-card";
import HomeProductGrid from "@/components/product/HomeProductGrid";

// Unlike Men's/Women's Collection, this "View All" is a complete view, not a
// partial one: Tops and Outerwear (where hoodie lives) are both Apparel
// subcategories, so the Apparel-scoped collection page shows the full 36 —
// confirmed live in lib/api/tops-sweatshirts.ts's comment.
const VIEW_ALL_HREF = "/collections/apparel?garment_type=t-shirt,jersey,hoodie,sweater,shirt";

export default function TopsSweatshirts({ products }: { products: ProductCardVM[] }) {
  if (products.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-900">
          Tops &amp; Sweatshirts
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
