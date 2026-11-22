import { apiFetch } from "./http";
import type {
  ClaimCouponApi,
  CouponCardApi,
  CouponListApi,
  RefClickApi,
  WalletCouponApi,
  WalletListApi,
  WalletStatus,
} from "@/types/api/coupon";

// Coupons (GUIA_FRONTEND_CUPOES.md). Client-only, like cart.ts: errors are
// NOT swallowed where the UI needs the ApiError.code (claim, ref link).

function bearer(accessToken: string | null) {
  return accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined;
}

/** /cupons page. With a session, each card says whether it was already collected. */
export async function getPublicCoupons(accessToken: string | null): Promise<CouponCardApi[]> {
  const res = await apiFetch<CouponListApi>("/coupons", { headers: bearer(accessToken), revalidate: false });
  return res.items;
}

/** Coupons that apply to a product (PDP). Empty on error — it's an extra, never a blocker. */
export async function getProductCoupons(productId: string): Promise<CouponCardApi[]> {
  try {
    const res = await apiFetch<CouponListApi>(`/coupons/product/${productId}`, { revalidate: false });
    return res.items;
  } catch {
    return [];
  }
}

export async function claimCoupon(accessToken: string, promotionId: string): Promise<ClaimCouponApi> {
  return apiFetch<ClaimCouponApi>(`/customers/coupons/${promotionId}/claim`, {
    method: "POST",
    headers: bearer(accessToken),
    revalidate: false,
  });
}

export async function getWalletCoupons(accessToken: string, status: WalletStatus): Promise<WalletCouponApi[]> {
  const res = await apiFetch<WalletListApi>(`/customers/coupons?status=${status}`, {
    headers: bearer(accessToken),
    revalidate: false,
  });
  return res.items;
}

/** Partner link (?ref=CODIGO): records the click and keeps the code on the cart. */
export async function recordRefClick(
  cartToken: string,
  code: string,
  body: { visitorToken: string; landingPath: string }
): Promise<RefClickApi> {
  return apiFetch<RefClickApi>(`/coupons/ref/${encodeURIComponent(code)}`, {
    method: "POST",
    headers: { "x-cart-token": cartToken },
    body: JSON.stringify(body),
    revalidate: false,
  });
}
