import { formatPrice } from "@/lib/format-price";
import type { ProductConditionVM } from "@/types/view/product-card";
import ConditionBadge from "./ConditionBadge";

const SIZES = {
  sm: { price: "text-sm", compare: "text-[11px]", badge: "text-[10px]" },
  md: { price: "text-lg", compare: "text-sm", badge: "text-xs" },
  lg: { price: "text-2xl", compare: "text-base", badge: "text-sm" },
} as const;

// Current price in bold, previous price struck through and the "-N%" tag —
// one place so the card and the "Pré-visualizar" modal show an offer the
// same way. The previous price only shows when it is really higher.
export default function ProductPriceRow({
  price,
  compareAt,
  discountPercent,
  condition,
  size = "md",
  className = "",
}: {
  price: number;
  compareAt?: number | null;
  discountPercent?: number;
  condition?: ProductConditionVM | null;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const s = SIZES[size];
  const hasCompareAt = compareAt != null && compareAt > price;
  const discount = hasCompareAt && discountPercent ? discountPercent : 0;

  return (
    <p className={`flex flex-wrap items-baseline gap-x-2 ${className}`}>
      <span className={`font-bold text-neutral-900 ${s.price}`}>{formatPrice(price)}</span>
      {hasCompareAt && (
        <span className={`text-neutral-400 line-through ${s.compare}`}>
          <span className="sr-only">Preço anterior: </span>
          {formatPrice(compareAt)}
        </span>
      )}
      {discount > 0 && (
        <span className={`rounded-sm bg-brand px-1 font-bold leading-tight text-ink ${s.badge}`}>-{discount}%</span>
      )}
      {condition && <ConditionBadge condition={condition} size={size} />}
    </p>
  );
}
