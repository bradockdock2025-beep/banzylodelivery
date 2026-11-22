import type { CouponErrorApi, WalletOptionApi } from "@/types/api/coupon";

// Normalized shapes the checkout UI consumes — adapted once in
// src/lib/api/orders.ts from OrderApi (raw API DTOs), same api/ -> view/
// split already used for catalog/product-detail/cart.

export interface OrderQuoteLineVM {
  variantId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface OrderQuoteVM {
  items: OrderQuoteLineVM[];
  subtotal: number;
  shippingAmount: number;
  totalAmount: number;
  isPresaleOrder: boolean;
  /** Discount on the items (coupon or automatic promotion). */
  discountAmount: number;
  shippingDiscountAmount: number;
  /** Name of what gives the item discount, coupon or automatic promotion. */
  promotionName: string | null;
  /** The shopper's own coupon, if applied. */
  coupon: {
    name: string;
    code: string | null;
    type: string;
    source: "code" | "wallet";
    customerCouponId: string | null;
  } | null;
  couponError: CouponErrorApi | null;
  /** Logged-in only: wallet coupons that also fit / don't fit this cart. */
  couponAlternatives: WalletOptionApi[];
  couponsNotApplicable: WalletOptionApi[];
}

export interface CreateGuestOrderVM {
  orderId: string;
  orderNumber: string;
  guestToken: string;
  clientSecret: string;
  publishableKey: string;
}

export interface GuestOrderLineVM {
  variantId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface GuestOrderVM {
  id: string;
  orderNumber: string;
  status: string;
  items: GuestOrderLineVM[];
  subtotal: number;
  shippingAmount: number;
  totalAmount: number;
  country: string;
  paymentStatus: string | null;
  createdAt: string;
}
