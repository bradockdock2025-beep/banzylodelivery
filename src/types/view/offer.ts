// Normalized Offer shape the UI consumes — adapted once in lib/api/offer.ts
// from OfferApi, same api/ -> view/ split as order.ts/customer.ts.

export type OfferStatus = "pending" | "accepted" | "rejected" | "expired" | "converted";
export type OfferRejectionReason = "below_minimum" | "sold_out" | "other" | null;

export interface OfferVM {
  id: string;
  variantId: string;
  guestToken: string | null;
  listedPrice: number;
  offeredPrice: number;
  status: OfferStatus;
  rejectionReason: OfferRejectionReason;
  /** Review-window deadline while pending; checkout-window deadline once accepted (both reuse the same API field). */
  expiresAt: string;
  orderId: string | null;
}

export interface CreateGuestOfferVM {
  offerId: string;
  status: OfferStatus;
  guestToken: string;
  expiresAt: string;
}

export interface CreateCustomerOfferVM {
  offerId: string;
  status: OfferStatus;
  expiresAt: string;
}
