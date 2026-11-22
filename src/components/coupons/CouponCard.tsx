"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { Check, Copy, Ticket } from "lucide-react";
import { useCustomerAuth } from "@/components/providers/CustomerAuthProvider";
import { claimCoupon } from "@/lib/api/coupons";
import { couponApiErrorMessage, couponConditions, couponValueLabel } from "@/lib/coupons";
import type { CouponCardApi } from "@/types/api/coupon";

// One coupon (GUIA_FRONTEND_CUPOES.md §1): value on an ink stub, conditions,
// and the action — Recolher (claim) / Recolhido, or the code + Copiar.
// `footer` replaces the action (wallet cards show status/validity instead).
export default function CouponCard({
  coupon,
  footer,
  compact = false,
}: {
  coupon: CouponCardApi;
  footer?: ReactNode;
  compact?: boolean;
}) {
  const value = couponValueLabel(coupon);
  const conditions = couponConditions(coupon);

  return (
    <article className="flex overflow-hidden rounded-[6px] border border-neutral-200 bg-white">
      <div
        className={`flex shrink-0 flex-col items-center justify-center bg-ink text-center text-brand ${
          compact ? "w-24 px-2 py-3" : "w-28 px-3 py-4 sm:w-32"
        }`}
      >
        <Ticket className="h-4 w-4 opacity-80" strokeWidth={2} aria-hidden />
        <p className={`mt-1 font-extrabold leading-tight ${compact ? "text-base" : "text-lg sm:text-xl"}`}>{value.main}</p>
        {value.cap && <p className="mt-0.5 text-[11px] font-medium text-white/80">{value.cap}</p>}
      </div>

      {/* Dashed tear line between stub and body. */}
      <div aria-hidden className="w-px shrink-0 border-l border-dashed border-neutral-300" />

      <div className="flex min-w-0 flex-1 flex-col gap-2 p-3 sm:p-4">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-bold text-ink">{coupon.label || coupon.name}</h3>
          {coupon.description && <p className="mt-0.5 line-clamp-2 text-xs text-neutral-500">{coupon.description}</p>}
        </div>
        {conditions.length > 0 && (
          <ul className="flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-neutral-500">
            {conditions.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        )}
        <div className="mt-auto">{footer ?? <CouponAction coupon={coupon} />}</div>
      </div>
    </article>
  );
}

function CouponAction({ coupon }: { coupon: CouponCardApi }) {
  if (coupon.distribution === "code" && coupon.code) return <CopyCode code={coupon.code} />;
  return <ClaimButton coupon={coupon} />;
}

function ClaimButton({ coupon }: { coupon: CouponCardApi }) {
  const { customer, callAuthed } = useCustomerAuth();
  const [claimed, setClaimed] = useState(!!coupon.claimed);
  const [isClaiming, setIsClaiming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!customer) {
    return (
      <Link
        href="/login?next=/cupons"
        className="inline-flex h-8 items-center rounded-[4px] bg-brand px-4 text-xs font-bold text-ink transition-colors hover:bg-ink hover:text-white"
      >
        Entrar para recolher
      </Link>
    );
  }

  async function handleClaim() {
    setIsClaiming(true);
    setError(null);
    try {
      await callAuthed((token) => claimCoupon(token, coupon.promotionId));
      setClaimed(true);
    } catch (err) {
      // Already in the wallet = the card should just read "Recolhido".
      if (err instanceof Error && "code" in err && err.code === "COUPON_ALREADY_CLAIMED") setClaimed(true);
      else setError(couponApiErrorMessage(err) ?? "Não foi possível recolher o cupão.");
    } finally {
      setIsClaiming(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleClaim}
        disabled={claimed || isClaiming}
        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[4px] bg-brand px-4 text-xs font-bold text-ink transition-colors hover:bg-ink hover:text-white disabled:cursor-default disabled:bg-neutral-100 disabled:text-neutral-500"
      >
        {claimed && <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden />}
        {claimed ? "Recolhido" : isClaiming ? "A recolher…" : "Recolher"}
      </button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

function CopyCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked — the code stays visible to copy by hand.
    }
  }

  return (
    <div className="flex items-center gap-2">
      <span className="rounded-[4px] border border-dashed border-ink px-2.5 py-1 font-mono text-xs font-bold tracking-wider text-ink">
        {code}
      </span>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[4px] bg-ink px-3 text-xs font-bold text-white transition-colors hover:bg-brand hover:text-ink"
      >
        {copied ? <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
        {copied ? "Copiado" : "Copiar"}
      </button>
    </div>
  );
}
