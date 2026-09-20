import Link from "next/link";
import type { ProductCardVM } from "@/types/view/product-card";
import HomeProductGrid from "@/components/product/HomeProductGrid";

export default function BrandSection({
  heading,
  viewAllHref,
  products,
}: {
  heading: string;
  viewAllHref: string;
  products: ProductCardVM[];
}) {
  // A brand with no active products (data.length === 0) hides the whole
  // section instead of rendering an empty carousel with just a heading.
  if (products.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      {/* Same header row as MensCollection/WomensCollection/TopsSweatshirts —
          heading left, minimal "View All →" link right, no border/box. */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-900">{heading}</h2>
        <Link href={viewAllHref} className="text-xs font-medium text-neutral-500 hover:text-black">
          View All →
        </Link>
      </div>
      <div className="mt-6">
        <HomeProductGrid products={products} columns={6} />
      </div>
    </section>
  );
}
