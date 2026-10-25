import type { ProductCardVM } from "@/types/view/product-card";
import ProductCard from "./ProductCard";

export default function ProductGrid({
  products,
  columns = 4,
  imageBg = "white",
  compact = false,
}: {
  products: ProductCardVM[];
  columns?: 1 | 3 | 4 | 5 | 6;
  imageBg?: "white" | "neutral";
  /** Tighter gaps + smaller card chrome (HomeProductsGrid.tsx's general
   * grid, matching the dense AliExpress-reference layout) — opt-in so the
   * roomier default spacing stays unchanged on collection/category pages,
   * which nobody asked to change. */
  compact?: boolean;
}) {
  if (products.length === 0) {
    return <p className="py-16 text-center text-neutral-500">No products found.</p>;
  }

  const lgColsMap: Record<number, string> = {
    1: "lg:grid-cols-1",
    3: "lg:grid-cols-3",
    4: "lg:grid-cols-4",
    5: "lg:grid-cols-5",
    6: "lg:grid-cols-6",
  };
  const smCols = columns === 1 ? "sm:grid-cols-1" : "sm:grid-cols-3";
  const baseCols = columns === 1 ? "grid-cols-1" : "grid-cols-2";
  const gapClass = compact ? "gap-x-2 gap-y-4" : "gap-x-4 gap-y-8";

  return (
    <div className={`grid ${baseCols} ${gapClass} ${smCols} ${lgColsMap[columns]}`}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} imageBg={imageBg} compact={compact} />
      ))}
    </div>
  );
}
