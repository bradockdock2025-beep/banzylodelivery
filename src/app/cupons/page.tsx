"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Ticket } from "lucide-react";
import CouponCard from "@/components/coupons/CouponCard";
import { Spinner } from "@/components/ui/spinner";
import { useCustomerAuth } from "@/components/providers/CustomerAuthProvider";
import { getPublicCoupons } from "@/lib/api/coupons";
import type { CouponCardApi } from "@/types/api/coupon";

// /cupons (GUIA_FRONTEND_CUPOES.md §1): public coupons. Client-side because
// with a session each card must say whether it was already collected — the
// list is requested once the session check has settled.
export default function CuponsPage() {
  const { customer, isLoading: authLoading, callAuthed } = useCustomerAuth();
  const [coupons, setCoupons] = useState<CouponCardApi[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    let cancelled = false;
    const request = customer ? callAuthed((token) => getPublicCoupons(token)) : getPublicCoupons(null);
    request
      .then((items) => !cancelled && setCoupons(items))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, customer?.id]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="font-serif text-4xl uppercase tracking-wide text-neutral-900">Cupões</h1>
      <p className="mt-2 max-w-2xl text-sm text-neutral-600">
        Recolha os seus cupões e use-os no checkout. Os cupões com código aplicam-se ao escrever o código no carrinho.
      </p>
      <p className="mt-2 text-xs uppercase tracking-wide text-neutral-400">
        <Link href="/" className="hover:text-neutral-600">
          Home
        </Link>
        {" / "}Cupões
        {customer && (
          <>
            {" · "}
            <Link href="/account/coupons" className="normal-case tracking-normal text-ink underline-offset-2 hover:underline">
              Os meus cupões
            </Link>
          </>
        )}
      </p>

      <div className="mt-8">
        {failed ? (
          <p className="py-16 text-center text-sm text-neutral-500">Não foi possível carregar os cupões. Tente de novo mais tarde.</p>
        ) : coupons === null ? (
          <div className="flex justify-center py-16">
            <Spinner className="h-5 w-5 text-neutral-400" />
          </div>
        ) : coupons.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-20 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand text-ink">
              <Ticket className="h-6 w-6" strokeWidth={2} aria-hidden />
            </span>
            <p className="text-lg font-semibold text-ink">Sem cupões de momento</p>
            <p className="text-sm text-neutral-500">Volte em breve — os próximos cupões aparecem aqui.</p>
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {coupons.map((coupon) => (
              <li key={coupon.promotionId}>
                <CouponCard coupon={coupon} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
