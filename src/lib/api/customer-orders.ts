import { apiFetch } from "./http";
import { toQuoteVM } from "./orders";
import type { CustomerOrderQuoteApi } from "@/types/api/order";
import type { OrderQuoteVM } from "@/types/view/order";
import type {
  CreateCustomerOrderFromOfferResponseApi,
  CreateCustomerCartOrderResponseApi,
  PayCustomerOrderResponseApi,
  CustomerOrderApi,
  ResendCodResponseApi,
} from "@/types/api/customer-order";
import type {
  CreateCustomerOrderFromOfferVM,
  CreatedCartOrderVM,
  PayCustomerOrderVM,
  CustomerOrderVM,
} from "@/types/view/customer-order";

// Minimal customer-order operations — only what's needed to complete a
// purchase from an accepted offer (GUIA-INTEGRACAO-COMPRA.md §2 passo 3/4 +
// "Variante: checkout a partir de oferta aceita"). Deliberately NOT a full
// orders module — no history list/tracking/cancel here, see the plan.

// Logged-in cart quote with coupons (GUIA_FRONTEND_CUPOES.md §5): totals,
// the applied coupon, and which wallet coupons also fit. couponIds omitted =
// the server picks the best; [] = no wallet coupons.
export async function quoteCustomerOrder(
  accessToken: string,
  cartToken: string,
  input: { addressId?: string; promoCode?: string; couponIds?: string[]; refCode?: string }
): Promise<OrderQuoteVM> {
  const api = await apiFetch<CustomerOrderQuoteApi>("/customers/orders/quote", {
    method: "POST",
    headers: { ...authHeaders(accessToken), "x-cart-token": cartToken },
    body: JSON.stringify(input),
    revalidate: false,
  });
  return toQuoteVM(api);
}

function authHeaders(accessToken: string) {
  return { Authorization: `Bearer ${accessToken}` };
}

// `paymentMethod: "stripe"` is always sent explicitly — the backend defaults
// to `cod` (a manual 6-digit confirmation code, not "pay on delivery") when
// it's omitted, which this app deliberately doesn't build a UI for (guide's
// own recommendation: only omit if there's a screen built for manual codes).
export async function createCustomerOrderFromOffer(
  accessToken: string,
  input: { offerId: string; addressId: string; locale?: string }
): Promise<CreateCustomerOrderFromOfferVM> {
  const api = await apiFetch<CreateCustomerOrderFromOfferResponseApi>("/customers/orders/from-offer", {
    method: "POST",
    headers: authHeaders(accessToken),
    body: JSON.stringify({ ...input, paymentMethod: "stripe" }),
    revalidate: false,
  });
  return { orderId: api.id, orderNumber: api.orderNumber, status: api.status };
}

// Logged-in cart checkout (GUIA-INTEGRACAO-COMPRA.md §2 passo 3). Needs BOTH
// credentials: the Bearer token identifies the customer, and `x-cart-token`
// tells the server which cart to convert. Without the Bearer the order silently
// becomes a guest order at the call site — so callers must only use this when
// a session exists (see CheckoutModal.tsx).
// paymentMethod is ALWAYS sent explicitly: omitting it makes the backend pick
// "cod", which would charge nothing automatically (GUIA-INTEGRACAO-PAGAMENTO-NA-ENTREGA.md §1).
export async function createCustomerOrderFromCart(
  accessToken: string,
  cartToken: string,
  input: {
    addressId: string;
    paymentMethod: "stripe" | "cod";
    locale?: string;
    // Coupons (GUIA_FRONTEND_CUPOES.md §5) — same values as the last quote.
    promoCode?: string;
    couponIds?: string[];
    refCode?: string;
  }
): Promise<CreatedCartOrderVM> {
  const api = await apiFetch<CreateCustomerCartOrderResponseApi>("/customers/orders", {
    method: "POST",
    headers: { ...authHeaders(accessToken), "x-cart-token": cartToken },
    body: JSON.stringify(input),
    revalidate: false,
  });
  return {
    orderId: api.id,
    orderNumber: api.orderNumber,
    paymentMethod: input.paymentMethod,
    // Only COD orders come back with `payment` here; Stripe needs payCustomerOrder next.
    codExpiresAt: api.payment?.confirmationCodeExpiresAt ?? null,
  };
}

// COD step 2 — the 6-digit code from the confirmation email. Errors come back as
// ApiError with `code` (PAYMENT_CODE_INVALID, PAYMENT_CODE_EXPIRED, ...) and
// `details.attemptsRemaining` for wrong codes.
export async function confirmCodPayment(accessToken: string, orderId: string, code: string): Promise<void> {
  await apiFetch<unknown>(`/customers/orders/${orderId}/payment/confirm`, {
    method: "POST",
    headers: authHeaders(accessToken),
    body: JSON.stringify({ code }),
    revalidate: false,
  });
}

// Generates a brand-new code (the previous one stops working) and emails it.
// Rate-limited to 1/min per order — 429 RESEND_COOLDOWN, with the seconds left in `message`.
export async function resendCodPayment(accessToken: string, orderId: string): Promise<{ expiresAt: string }> {
  const api = await apiFetch<ResendCodResponseApi>(`/customers/orders/${orderId}/payment/resend-code`, {
    method: "POST",
    headers: authHeaders(accessToken),
    revalidate: false,
  });
  return { expiresAt: api.expiresAt };
}

// Second step, only for paymentMethod: "stripe" orders — the order above is
// created without a PaymentIntent; this creates one. `x-payment-method`
// header is required explicitly (guide: omitting it makes the backend
// assume `cod` even for an order already meant to be paid via Stripe).
export async function payCustomerOrder(accessToken: string, orderId: string): Promise<PayCustomerOrderVM> {
  const api = await apiFetch<PayCustomerOrderResponseApi>(`/customers/orders/${orderId}/payment`, {
    method: "POST",
    headers: { ...authHeaders(accessToken), "x-payment-method": "stripe" },
    revalidate: false,
  });
  return {
    orderId: api.order.id,
    orderNumber: api.order.orderNumber,
    clientSecret: api.payment.clientSecret,
    publishableKey: api.payment.publishableKey,
  };
}

export async function getCustomerOrder(accessToken: string, orderId: string): Promise<CustomerOrderVM> {
  const api = await apiFetch<CustomerOrderApi>(`/customers/orders/${orderId}`, {
    headers: authHeaders(accessToken),
    revalidate: false,
  });
  return {
    id: api.id,
    orderNumber: api.orderNumber,
    status: api.status,
    items: api.items.map((it) => ({
      variantId: it.variantId,
      productName: it.productName,
      sku: it.sku,
      quantity: it.quantity,
      unitPrice: Number(it.unitPrice),
      totalPrice: Number(it.totalPrice),
    })),
    totalAmount: Number(api.total ?? api.totalAmount),
    paymentStatus: api.payment?.status ?? null,
    paymentMethod: api.payment?.method ?? null,
    codExpiresAt: api.payment?.confirmationCodeExpiresAt ?? null,
    createdAt: api.createdAt,
  };
}
