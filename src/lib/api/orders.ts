import { apiFetch } from "./http";
import type {
  GuestOrderQuoteApi,
  CustomerOrderQuoteApi,
  CreateGuestOrderApi,
  GuestOrderApi,
} from "@/types/api/order";
import type { OrderQuoteVM, CreateGuestOrderVM, GuestOrderVM } from "@/types/view/order";

// Guest checkout (GUIA-INTEGRACAO-AUTENTICACAO.md §7, GUIA-INTEGRACAO-COMPRA.md
// §1). Called only from the client (checkout page) — like cart.ts, these DO
// NOT swallow errors: the UI needs ApiError.code (CART_EMPTY,
// ITEMS_UNAVAILABLE, INSUFFICIENT_STOCK, ...) to react per-case.

// Shared by the guest and the customer quote (the customer one adds the
// wallet alternatives) — GUIA_FRONTEND_CUPOES.md §5.
export function toQuoteVM(api: CustomerOrderQuoteApi): OrderQuoteVM {
  return {
    items: api.items.map((it) => ({
      variantId: it.variantId,
      productName: it.productName,
      sku: it.sku,
      quantity: it.quantity,
      unitPrice: Number(it.unitPrice),
      totalPrice: Number(it.totalPrice),
    })),
    subtotal: Number(api.subtotal),
    shippingAmount: Number(api.shippingAmount),
    totalAmount: Number(api.totalAmount),
    isPresaleOrder: api.isPresaleOrder,
    discountAmount: Number(api.discountAmount ?? 0),
    shippingDiscountAmount: Number(api.shippingDiscountAmount ?? 0),
    promotionName: api.promotion?.label || api.promotion?.name || null,
    coupon: api.coupon
      ? {
          name: api.coupon.label || api.coupon.name,
          code: api.coupon.code,
          type: api.coupon.type,
          source: api.coupon.source,
          customerCouponId: api.coupon.customerCouponId,
        }
      : null,
    couponError: api.couponError ?? null,
    couponAlternatives: api.couponAlternatives ?? [],
    couponsNotApplicable: api.couponsNotApplicable ?? [],
  };
}

export async function getGuestQuote(cartToken: string, country: string, promoCode?: string): Promise<OrderQuoteVM> {
  const promo = promoCode ? `&promoCode=${encodeURIComponent(promoCode)}` : "";
  const api = await apiFetch<GuestOrderQuoteApi>(
    `/orders/guest/quote?country=${encodeURIComponent(country)}${promo}`,
    { headers: { "x-cart-token": cartToken }, revalidate: false }
  );
  return toQuoteVM(api);
}

export async function createGuestOrder(
  cartToken: string,
  input: { phone: string; country: string; locale?: string; promoCode?: string; refCode?: string }
): Promise<CreateGuestOrderVM> {
  const api = await apiFetch<CreateGuestOrderApi>("/orders/guest", {
    method: "POST",
    headers: { "x-cart-token": cartToken },
    body: JSON.stringify(input),
    revalidate: false,
  });
  return {
    orderId: api.orderId,
    orderNumber: api.orderNumber,
    guestToken: api.guestToken,
    clientSecret: api.clientSecret,
    publishableKey: api.publishableKey,
  };
}

// Converts an accepted offer into a real guest order (GUIA-INTEGRACAO-OFERTAS.md
// §6.1) — header is `x-offer-token`, NOT `x-cart-token` (this bypasses the
// cart entirely, the offer's own variant/price is the only line item).
// Response shape is identical to createGuestOrder's.
export async function createGuestOrderFromOffer(
  offerId: string,
  guestOfferToken: string,
  input: { phone: string; country: string; locale?: string }
): Promise<CreateGuestOrderVM> {
  const api = await apiFetch<CreateGuestOrderApi>("/orders/guest/from-offer", {
    method: "POST",
    headers: { "x-offer-token": guestOfferToken },
    body: JSON.stringify({ offerId, ...input }),
    revalidate: false,
  });
  return {
    orderId: api.orderId,
    orderNumber: api.orderNumber,
    guestToken: api.guestToken,
    clientSecret: api.clientSecret,
    publishableKey: api.publishableKey,
  };
}

export async function getGuestOrder(orderId: string, guestToken: string): Promise<GuestOrderVM> {
  const api = await apiFetch<GuestOrderApi>(
    `/orders/guest/${orderId}?token=${encodeURIComponent(guestToken)}`,
    { revalidate: false }
  );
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
    subtotal: Number(api.subtotal),
    shippingAmount: Number(api.shippingAmount),
    totalAmount: Number(api.total ?? api.totalAmount),
    country: api.shippingAddress?.country ?? "",
    paymentStatus: api.payment?.status ?? null,
    createdAt: api.createdAt,
  };
}
