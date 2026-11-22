// Coupons (GUIA_FRONTEND_CUPOES.md). Money values are plain numbers in the
// store currency, like every other price from the API.

export type CouponType = "percent" | "fixed" | "free_shipping";

/** One coupon card — GET /coupons, GET /coupons/product/:id, and the base of a wallet item. */
export interface CouponCardApi {
  promotionId: string;
  name: string;
  label: string | null;
  description: string | null;
  /** "claim" = collect into the wallet; "code" = type the code at checkout. */
  distribution: "claim" | "code";
  /** Only on "code" coupons. */
  code: string | null;
  type: CouponType | string;
  value: number;
  maxDiscount: number | null;
  minSubtotal: number | null;
  appliesToDiscounted: boolean;
  newCustomersOnly: boolean;
  endsAt: string | null;
  validDaysAfterClaim: number | null;
  /** null = no limit. */
  remaining: number | null;
  /** Only on GET /coupons with a session. */
  claimed?: boolean;
}

export interface CouponListApi {
  items: CouponCardApi[];
}

export type WalletStatus = "available" | "used" | "expired";

/** GET /customers/coupons?status= */
export interface WalletCouponApi extends CouponCardApi {
  customerCouponId: string;
  status: WalletStatus | string;
  obtainedVia: string;
  validFrom: string | null;
  validUntil: string | null;
  usedAt: string | null;
  order: { id: string; orderNumber: string } | null;
}

export interface WalletListApi {
  items: WalletCouponApi[];
}

/** POST /customers/coupons/:promotionId/claim */
export interface ClaimCouponApi {
  customerCouponId: string;
  validUntil: string | null;
}

export type CouponErrorCode =
  | "COUPON_INVALID"
  | "COUPON_NOT_STARTED"
  | "COUPON_EXPIRED"
  | "COUPON_REQUIRES_WALLET"
  | "COUPON_USAGE_LIMIT_REACHED"
  | "COUPON_LOGIN_REQUIRED"
  | "COUPON_CUSTOMER_LIMIT_REACHED"
  | "COUPON_NEW_CUSTOMERS_ONLY"
  | "COUPON_PARTNER_INACTIVE"
  | "COUPON_OWN_CODE"
  | "COUPON_NO_ELIGIBLE_ITEMS"
  | "COUPON_MIN_SUBTOTAL_NOT_REACHED"
  | "COUPON_NO_SHIPPING_TO_DISCOUNT"
  | "COUPON_NOT_BETTER_THAN_AUTOMATIC";

export interface CouponErrorApi {
  code: CouponErrorCode | string;
  message: string;
  /** Only on COUPON_MIN_SUBTOTAL_NOT_REACHED. */
  missingAmount?: number;
  minSubtotal?: number;
}

/** POST /coupons/ref/:code — partner link click. */
export type RefClickApi =
  | {
      valid: true;
      refCode: string;
      code: string;
      name: string;
      type: CouponType | string;
      value: number;
    }
  | { valid: false; reason: CouponErrorApi };

/** Applied promotion/coupon in a quote. */
export interface QuotePromotionApi {
  id: string;
  name: string;
  code: string | null;
  type: string;
  value: number | string;
  label: string | null;
  discountAmount: number;
  shippingDiscount: number;
}

export interface QuoteCouponApi extends QuotePromotionApi {
  source: "code" | "wallet";
  customerCouponId: string | null;
}

/** Wallet coupon evaluated against the cart (alternatives / not applicable). */
export interface WalletOptionApi {
  customerCouponId: string;
  promotionId: string;
  name: string;
  label: string | null;
  type: string;
  validUntil: string | null;
  discountAmount: number;
  shippingDiscount: number;
  error: CouponErrorApi | null;
}
