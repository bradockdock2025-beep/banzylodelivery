import Link from "next/link";
import type { ProductCardVM } from "@/types/view/product-card";
import { formatPrice } from "@/lib/format-price";
import ConditionBadge from "./ConditionBadge";

// Sibling of ProductCard.tsx, kept deliberately separate: it consumes the
// API-backed ProductCardVM shape (nullable slug/brand) instead of the mock
// Product type still used by /collections and /search — see
// PLANO-INTEGRACAO-HOMEPAGE.md §5 for why those pages aren't touched here.
export default function HomeProductCard({
  product,
  imageBg = "neutral",
}: {
  product: ProductCardVM;
  imageBg?: "white" | "neutral";
}) {
  const bgClass = imageBg === "neutral" ? "bg-neutral-100" : "bg-white";

  const body = (
    <>
      {/* Plain <img>, not next/image — see HeroCarousel.tsx for why (remote Supabase
          URLs + a confirmed next/image dev cold-start config race). */}
      <div className={`relative aspect-square overflow-hidden ${bgClass}`}>
        {product.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.imageUrl}
            alt={product.name}
            className="absolute inset-0 h-full w-full object-cover transition-opacity duration-300 group-hover:opacity-0"
          />
        )}
        {product.secondaryImageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.secondaryImageUrl}
            alt={product.name}
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
        )}
      </div>
      <div className="mt-3 space-y-1">
        {product.brandName && (
          <p className="text-xs uppercase tracking-wide text-neutral-500">{product.brandName}</p>
        )}
        <h3 className="text-sm font-medium text-neutral-900 group-hover:underline">{product.name}</h3>
        <p className="flex items-baseline gap-2 text-sm text-neutral-900">
          {formatPrice(product.priceFrom)}
          {product.condition && <ConditionBadge condition={product.condition} size="sm" />}
        </p>
      </div>
    </>
  );

  if (!product.slug) {
    return <div className="group block">{body}</div>;
  }

  return (
    <Link href={`/products/${product.slug}`} className="group block">
      {body}
    </Link>
  );
}
