// Shape of the Offer ("Make Offer") endpoints — GUIA-INTEGRACAO-OFERTAS.md.
// Money fields are decimal strings on the wire ("100.00"), same Postgres
// quirk already handled in order.ts/product-detail.ts — Number() in the
// adapter, never here.

export type OfferStatusApi = "pending" | "accepted" | "rejected" | "expired" | "converted" | "pending_window";
export type OfferRejectionReasonApi = "below_minimum" | "sold_out" | "other" | null;

// POST /products/:variantId/offers response
export interface CreateGuestOfferResponseApi {
  offerId: string;
  status: OfferStatusApi;
  guestToken: string;
  expiresAt: string;
}

// POST /customers/offers response
export interface CreateCustomerOfferResponseApi {
  offerId: string;
  status: OfferStatusApi;
  expiresAt: string;
}

// GET /orders/offers/:id?token=  and  GET /customers/offers/:id — same shape,
// the full raw Offer model, guide §3.
export interface OfferApi {
  id: string;
  variantId: string;
  customerId: string | null;
  guestEmail: string | null;
  guestToken: string | null;
  listedPrice: string;
  offeredPrice: string;
  locale: string;
  status: OfferStatusApi;
  windowClosesAt: string | null;
  rejectionReason: OfferRejectionReasonApi;
  expiresAt: string;
  respondedAt: string | null;
  respondedBy: string | null;
  orderId: string | null;
  createdAt: string;
  updatedAt: string;
}
