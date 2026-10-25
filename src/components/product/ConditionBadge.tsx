import type { ProductConditionVM } from "@/types/view/product-card";

const SIZES = {
  sm: "text-[10px] px-1.5",
  md: "text-[11px] px-1.5",
  lg: "text-xs px-2 py-0.5",
} as const;

// "Novo" / "Usado" / "Fardo" pill to the right of the price
// (GUIA_FRONTEND_CONDICAO_E_FARDO.md §1). Text comes from the API as-is; only
// the style depends on new vs used. Kept in the site's ink/neutral palette.
export default function ConditionBadge({
  condition,
  size = "md",
}: {
  condition: ProductConditionVM;
  size?: keyof typeof SIZES;
}) {
  const tone = condition.isUsed ? "bg-ink text-white" : "border border-neutral-300 text-neutral-600";
  return (
    <span className={`self-center rounded-sm font-semibold leading-tight ${tone} ${SIZES[size]}`}>
      {condition.badge}
    </span>
  );
}
