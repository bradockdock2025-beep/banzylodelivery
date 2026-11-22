"use client";

import { useEffect, useState } from "react";
import { ChevronDown, Ticket } from "lucide-react";
import CouponCard from "./CouponCard";
import { getProductCoupons } from "@/lib/api/coupons";
import { couponValueLabel } from "@/lib/coupons";
import type { CouponCardApi } from "@/types/api/coupon";

// PDP, under the price (GUIA_FRONTEND_CUPOES.md §3): value chips that open
// the full coupon cards (Recolher / Copiar). Renders nothing without coupons.
export default function ProductCoupons({ productId }: { productId: string }) {
  const [coupons, setCoupons] = useState<CouponCardApi[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getProductCoupons(productId).then((items) => !cancelled && setCoupons(items));
    return () => {
      cancelled = true;
    };
  }, [productId]);

  if (coupons.length === 0) return null;

  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        className="group flex w-full cursor-pointer flex-wrap items-center gap-2 text-left"
      >
        <span className="flex items-center gap-1 text-xs font-semibold text-ink">
          <Ticket className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
          Cupões disponíveis
        </span>
        {coupons.map((coupon) => (
          <span
            key={coupon.promotionId}
            className="rounded-[4px] border border-dashed border-ink bg-brand/15 px-2 py-0.5 text-xs font-bold text-ink"
          >
            {couponValueLabel(coupon).main}
          </span>
        ))}
        <ChevronDown
          className={`h-4 w-4 text-neutral-500 transition-transform ${isOpen ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      {isOpen && (
        <ul className="mt-3 space-y-2">
          {coupons.map((coupon) => (
            <li key={coupon.promotionId}>
              <CouponCard coupon={coupon} compact />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
