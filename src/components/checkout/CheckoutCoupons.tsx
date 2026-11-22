"use client";

import { useState } from "react";
import { Check, Ticket } from "lucide-react";
import { formatPrice } from "@/lib/format-price";
import { Spinner } from "@/components/ui/spinner";
import { couponErrorMessage, formatCouponDate } from "@/lib/coupons";
import type { OrderQuoteVM } from "@/types/view/order";
import type { WalletOptionApi } from "@/types/api/coupon";

// Checkout coupons (GUIA_FRONTEND_CUPOES.md §5): the promo-code field, the
// quote summary with discounts, and — with a session — the wallet block
// (applied coupon, alternatives to switch to, coupons that don't fit).
// Presentational: CheckoutModal owns the quote and re-quotes on every change.
export default function CheckoutCoupons({
  quote,
  isQuoting,
  appliedCode,
  codeMessage,
  codeMessageIsNotice,
  onApplyCode,
  onRemoveCode,
  showWallet,
  walletMode,
  onUseWalletCoupon,
  onWalletAuto,
  onWalletNone,
}: {
  quote: OrderQuoteVM | null;
  isQuoting: boolean;
  /** Code currently sent with the quote ("" = none). */
  appliedCode: string;
  /** Message under the field (rejected code, 429…). */
  codeMessage: string | null;
  codeMessageIsNotice: boolean;
  onApplyCode: (code: string) => void;
  onRemoveCode: () => void;
  showWallet: boolean;
  /** "auto" = server picks (couponIds omitted), "none" = [], "manual" = chosen. */
  walletMode: "auto" | "none" | "manual";
  onUseWalletCoupon: (option: WalletOptionApi) => void;
  onWalletAuto: () => void;
  onWalletNone: () => void;
}) {
  const [draft, setDraft] = useState(appliedCode);
  const [prevApplied, setPrevApplied] = useState(appliedCode);
  if (appliedCode !== prevApplied) {
    setPrevApplied(appliedCode);
    if (appliedCode) setDraft(appliedCode);
  }

  const codeApplied = !!appliedCode && quote?.coupon?.source === "code";
  // The typed code is with the server right now (applied, answer not back yet).
  const isValidatingCode = isQuoting && !!appliedCode && !codeApplied;
  const walletApplied = quote?.coupon?.source === "wallet" ? quote.coupon : null;
  const alternatives = quote?.couponAlternatives ?? [];
  const notApplicable = quote?.couponsNotApplicable ?? [];
  const hasWallet = showWallet && (walletApplied || alternatives.length > 0 || notApplicable.length > 0 || walletMode === "none");

  return (
    <div className="mt-6 space-y-5">
      <div>
        <label htmlFor="promo-code" className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
          Código promocional
        </label>
        <form
          className="mt-2 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const code = draft.trim().toUpperCase();
            if (code) onApplyCode(code);
          }}
        >
          <input
            id="promo-code"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Escreva o código"
            autoComplete="off"
            className="h-10 min-w-0 flex-1 border border-neutral-300 px-3 text-sm uppercase outline-none placeholder:normal-case focus:border-neutral-900"
          />
          {codeApplied ? (
            <button
              type="button"
              onClick={() => {
                setDraft("");
                onRemoveCode();
              }}
              className="h-10 cursor-pointer border border-neutral-900 px-4 text-xs font-semibold uppercase tracking-wide hover:bg-neutral-900 hover:text-white"
            >
              Remover
            </button>
          ) : (
            <button
              type="submit"
              // Only blocked while this code is being checked; a quote for
              // anything else in flight is simply superseded by a new code.
              disabled={!draft.trim() || isValidatingCode}
              aria-busy={isValidatingCode}
              className="flex h-10 min-w-[7.5rem] cursor-pointer items-center justify-center gap-2 bg-neutral-900 px-4 text-xs font-semibold uppercase tracking-wide text-white disabled:cursor-default disabled:opacity-50 aria-busy:opacity-100"
            >
              {isValidatingCode ? (
                <>
                  <Spinner className="h-3.5 w-3.5 text-white" />
                  A validar…
                </>
              ) : (
                "Aplicar"
              )}
            </button>
          )}
        </form>
        {codeApplied && quote?.coupon && (
          <p className="mt-2 flex items-center gap-1 text-xs font-medium text-emerald-700">
            <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden />
            Código {quote.coupon.code ?? appliedCode} aplicado — {quote.coupon.name}
          </p>
        )}
        {isValidatingCode && (
          <p className="mt-2 flex items-center gap-1.5 text-xs text-neutral-500" aria-live="polite">
            <Spinner className="h-3 w-3 text-neutral-400" />A validar o código {appliedCode}…
          </p>
        )}
        {codeMessage && !isValidatingCode && (
          <p className={`mt-2 text-xs ${codeMessageIsNotice ? "text-amber-700" : "text-red-600"}`}>{codeMessage}</p>
        )}
      </div>

      {hasWallet && (
        <div className="border border-neutral-200 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-neutral-500">
              <Ticket className="h-3.5 w-3.5" aria-hidden />
              Cupões
            </p>
            {walletMode !== "auto" ? (
              <button type="button" onClick={onWalletAuto} className="cursor-pointer text-xs text-neutral-500 underline hover:text-black">
                Escolher o melhor
              </button>
            ) : (
              walletApplied && (
                <button type="button" onClick={onWalletNone} className="cursor-pointer text-xs text-neutral-500 underline hover:text-black">
                  Não usar cupões
                </button>
              )
            )}
          </div>

          {walletApplied ? (
            <p className="mt-3 flex items-center gap-1.5 text-sm text-ink">
              <Check className="h-4 w-4 text-emerald-700" strokeWidth={2.5} aria-hidden />
              <span className="font-semibold">{walletApplied.name}</span>
              <span className="text-neutral-500">aplicado</span>
            </p>
          ) : (
            <p className="mt-3 text-sm text-neutral-500">
              {walletMode === "none" ? "Sem cupões da carteira nesta encomenda." : "Nenhum cupão da carteira aplicado."}
            </p>
          )}

          {alternatives.length > 0 && (
            <ul className="mt-3 space-y-2">
              {alternatives.map((option) => (
                <li key={option.customerCouponId} className="flex items-center justify-between gap-3 text-sm">
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-ink">{option.label || option.name}</span>
                    <span className="text-xs text-neutral-500">
                      {optionSaving(option)}
                      {option.validUntil ? ` · até ${formatCouponDate(option.validUntil)}` : ""}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onUseWalletCoupon(option)}
                    disabled={isQuoting}
                    className="shrink-0 cursor-pointer border border-neutral-900 px-3 py-1.5 text-xs font-semibold hover:bg-neutral-900 hover:text-white disabled:opacity-50"
                  >
                    Usar este
                  </button>
                </li>
              ))}
            </ul>
          )}

          {notApplicable.length > 0 && (
            <ul className="mt-3 space-y-1.5 border-t border-neutral-100 pt-3">
              {notApplicable.map((option) => (
                <li key={option.customerCouponId} className="text-sm text-neutral-400">
                  <span className="font-medium">{option.label || option.name}</span>
                  {option.error && <span className="block text-xs">{couponErrorMessage(option.error)}</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {quote && (
        <dl className="space-y-1.5 border-t border-neutral-200 pt-4 text-sm">
          <SummaryRow label="Subtotal" value={formatPrice(quote.subtotal)} />
          {quote.discountAmount > 0 && (
            <SummaryRow
              label={quote.promotionName ? `Desconto (${quote.promotionName})` : "Desconto"}
              value={`−${formatPrice(quote.discountAmount)}`}
              highlight
            />
          )}
          <SummaryRow label="Portes" value={quote.shippingAmount > 0 ? formatPrice(quote.shippingAmount) : "Grátis"} />
          {quote.shippingDiscountAmount > 0 && (
            <SummaryRow label="Desconto nos portes" value={`−${formatPrice(quote.shippingDiscountAmount)}`} highlight />
          )}
          <div className="flex items-baseline justify-between border-t border-neutral-100 pt-2">
            <dt className="font-semibold uppercase tracking-wide">Total</dt>
            <dd className="flex items-center gap-2 text-base font-bold text-ink">
              {isQuoting && <Spinner className="h-3.5 w-3.5 text-neutral-400" />}
              <span className={isQuoting ? "opacity-50" : ""}>{formatPrice(quote.totalAmount)}</span>
            </dd>
          </div>
        </dl>
      )}
    </div>
  );
}

function SummaryRow({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-neutral-600">{label}</dt>
      <dd className={highlight ? "font-semibold text-emerald-700" : "text-neutral-900"}>{value}</dd>
    </div>
  );
}

function optionSaving(option: WalletOptionApi): string {
  if (option.discountAmount > 0) return `Poupa ${formatPrice(option.discountAmount)}`;
  if (option.shippingDiscount > 0) return `Poupa ${formatPrice(option.shippingDiscount)} nos portes`;
  return "Aplica-se a este carrinho";
}
