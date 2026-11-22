"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CouponCard from "@/components/coupons/CouponCard";
import { Spinner } from "@/components/ui/spinner";
import { useCustomerAuth } from "@/components/providers/CustomerAuthProvider";
import { getWalletCoupons } from "@/lib/api/coupons";
import { formatCouponDate } from "@/lib/coupons";
import type { WalletCouponApi, WalletStatus } from "@/types/api/coupon";

// Conta → "Os meus cupões" (GUIA_FRONTEND_CUPOES.md §2): the wallet, split
// into Disponíveis / Usados / Expirados. Welcome coupons show up here on
// their own (the API creates them on first read).
const TABS: { status: WalletStatus; label: string }[] = [
  { status: "available", label: "Disponíveis" },
  { status: "used", label: "Usados" },
  { status: "expired", label: "Expirados" },
];

const EMPTY_COPY: Record<WalletStatus, string> = {
  available: "Não tem cupões disponíveis.",
  used: "Ainda não usou nenhum cupão.",
  expired: "Não tem cupões expirados.",
};

export default function AccountCouponsPage() {
  const router = useRouter();
  const { customer, isLoading, callAuthed } = useCustomerAuth();
  const [status, setStatus] = useState<WalletStatus>("available");
  const [coupons, setCoupons] = useState<WalletCouponApi[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!isLoading && !customer) router.replace("/login?next=/account/coupons");
  }, [isLoading, customer, router]);

  useEffect(() => {
    if (!customer) return;
    let cancelled = false;
    callAuthed((token) => getWalletCoupons(token, status))
      .then((items) => !cancelled && setCoupons(items))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customer?.id, status]);

  if (isLoading || !customer) {
    return (
      <div className="flex justify-center py-24">
        <Spinner className="h-5 w-5 text-neutral-400" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <Link href="/account" className="text-xs text-neutral-500 underline hover:text-black">
        ‹ Account
      </Link>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-2xl font-semibold text-neutral-900">Os meus cupões</h1>
        <Link href="/cupons" className="text-sm font-semibold text-ink underline-offset-4 hover:underline">
          Recolher mais cupões
        </Link>
      </div>

      <div role="tablist" aria-label="Estado dos cupões" className="mt-6 flex gap-2">
        {TABS.map((tab) => {
          const isActive = tab.status === status;
          return (
            <button
              key={tab.status}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                if (tab.status === status) return;
                setStatus(tab.status);
                setCoupons(null);
                setFailed(false);
              }}
              className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                isActive ? "border-ink bg-ink text-white" : "border-neutral-300 bg-white text-ink hover:border-ink"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="mt-6">
        {failed ? (
          <p className="py-12 text-center text-sm text-neutral-500">Não foi possível carregar os cupões.</p>
        ) : coupons === null ? (
          <div className="flex justify-center py-12">
            <Spinner className="h-5 w-5 text-neutral-400" />
          </div>
        ) : coupons.length === 0 ? (
          <p className="py-12 text-center text-sm text-neutral-500">{EMPTY_COPY[status]}</p>
        ) : (
          <ul className="space-y-3">
            {coupons.map((coupon) => (
              <li key={coupon.customerCouponId} className={status === "available" ? "" : "opacity-70"}>
                <CouponCard coupon={coupon} footer={<WalletFooter coupon={coupon} status={status} />} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// Wallet cards show where they stand instead of Recolher/Copiar.
function WalletFooter({ coupon, status }: { coupon: WalletCouponApi; status: WalletStatus }) {
  if (status === "used") {
    return (
      <p className="text-xs text-neutral-600">
        Usado{coupon.usedAt ? ` a ${formatCouponDate(coupon.usedAt)}` : ""}
        {coupon.order && (
          <>
            {" · "}
            <Link href={`/account/orders/${coupon.order.id}`} className="font-semibold text-ink underline-offset-2 hover:underline">
              Encomenda {coupon.order.orderNumber}
            </Link>
          </>
        )}
      </p>
    );
  }
  if (status === "expired") {
    return <p className="text-xs text-neutral-600">Expirou{coupon.validUntil ? ` a ${formatCouponDate(coupon.validUntil)}` : ""}</p>;
  }
  return (
    <p className="text-xs font-medium text-ink">
      {coupon.validUntil ? `Válido até ${formatCouponDate(coupon.validUntil)}` : "Sem data de fim"} · aplica-se no checkout
    </p>
  );
}
