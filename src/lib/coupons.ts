import { formatPrice } from "@/lib/format-price";
import { ApiError } from "@/lib/api/http";
import type { CouponCardApi, CouponErrorApi } from "@/types/api/coupon";

// Shared coupon copy (GUIA_FRONTEND_CUPOES.md §1, §5, §6). Money goes through
// formatPrice like every other price on the site.

const DATE = new Intl.DateTimeFormat("pt-PT", { day: "numeric", month: "short", year: "numeric" });

export function formatCouponDate(iso: string): string {
  return DATE.format(new Date(iso));
}

/** "−10%" (+ "até X"), "−X", or "Portes grátis". */
export function couponValueLabel(card: Pick<CouponCardApi, "type" | "value" | "maxDiscount">): {
  main: string;
  cap: string | null;
} {
  if (card.type === "percent") {
    return { main: `−${card.value}%`, cap: card.maxDiscount !== null ? `até ${formatPrice(card.maxDiscount)}` : null };
  }
  if (card.type === "fixed") return { main: `−${formatPrice(card.value)}`, cap: null };
  return { main: "Portes grátis", cap: null };
}

/** Condition lines under the value, in the guide's order. */
export function couponConditions(card: CouponCardApi): string[] {
  const lines: string[] = [];
  if (card.minSubtotal !== null && card.minSubtotal > 0) lines.push(`Em compras ≥ ${formatPrice(card.minSubtotal)}`);
  if (card.newCustomersOnly) lines.push("Só 1.ª encomenda");
  if (!card.appliesToDiscounted) lines.push("Não inclui produtos em oferta");
  if (card.endsAt) lines.push(`Válido até ${formatCouponDate(card.endsAt)}`);
  else if (card.validDaysAfterClaim) lines.push(`Válido ${card.validDaysAfterClaim} dias depois de recolher`);
  if (card.remaining !== null) lines.push(`Restam ${card.remaining}`);
  return lines;
}

const COUPON_ERROR_COPY: Record<string, string> = {
  COUPON_INVALID: "Código inválido.",
  COUPON_EXPIRED: "Este cupão já expirou.",
  COUPON_NOT_STARTED: "Este cupão ainda não está ativo.",
  COUPON_NO_ELIGIBLE_ITEMS: "Este cupão não se aplica aos produtos do carrinho.",
  COUPON_LOGIN_REQUIRED: "Inicie sessão para usar este cupão.",
  COUPON_CUSTOMER_LIMIT_REACHED: "Já usou este cupão.",
  COUPON_USAGE_LIMIT_REACHED: "Este cupão esgotou.",
  COUPON_NEW_CUSTOMERS_ONLY: "Este cupão é só para a 1.ª encomenda.",
  COUPON_NO_SHIPPING_TO_DISCOUNT: "Esta encomenda não tem portes a descontar.",
  COUPON_NOT_BETTER_THAN_AUTOMATIC: "A promoção atual já lhe dá mais desconto.",
  COUPON_REQUIRES_WALLET: "Recolha este cupão em Cupões.",
  COUPON_OWN_CODE: "Este código não pode ser usado.",
  COUPON_PARTNER_INACTIVE: "Este código não pode ser usado.",
  // Claim errors (§1).
  COUPON_ALREADY_CLAIMED: "Já recolheu este cupão.",
  COUPON_SOLD_OUT: "Este cupão esgotou.",
};

export const TOO_MANY_ATTEMPTS = "Demasiadas tentativas, tente daqui a um minuto.";

export function couponErrorMessage(error: Pick<CouponErrorApi, "code" | "message" | "missingAmount" | "minSubtotal">): string {
  if (error.code === "COUPON_MIN_SUBTOTAL_NOT_REACHED" && error.missingAmount !== undefined && error.minSubtotal !== undefined) {
    return `Faltam ${formatPrice(error.missingAmount)} para usar este cupão (mínimo ${formatPrice(error.minSubtotal)}).`;
  }
  return COUPON_ERROR_COPY[error.code] ?? error.message;
}

/** "Not better than automatic" is a notice, not an error (§5). */
export function isCouponNotice(code: string): boolean {
  return code === "COUPON_NOT_BETTER_THAN_AUTOMATIC";
}

/** ApiError → coupon copy (429 included), or null when it isn't a coupon error. */
export function couponApiErrorMessage(err: unknown): string | null {
  if (!(err instanceof ApiError)) return null;
  if (err.status === 429) return TOO_MANY_ATTEMPTS;
  if (err.code && err.code.startsWith("COUPON_")) {
    const details = (err.details ?? {}) as { missingAmount?: number; minSubtotal?: number };
    return couponErrorMessage({ code: err.code, message: err.message, ...details });
  }
  return null;
}
