import { apiFetch } from "./http";
import type {
  OfferApi,
  CreateGuestOfferResponseApi,
  OfferStatusApi,
} from "@/types/api/offer";
import type { OfferVM, OfferStatus, CreateGuestOfferVM } from "@/types/view/offer";

// Guest side of Make Offer (GUIA-INTEGRACAO-OFERTAS.md §1, §3). Called only
// from the client — like orders.ts/cart.ts, these DO NOT swallow errors: the
// UI needs ApiError.code (OFFER_NOT_ALLOWED, ...) to react per-case.

// `pending_window` exists in the API enum but is never actually assigned
// (guide §0) — collapse it to "pending" defensively rather than widen the
// view-model's status union for a state that can't occur.
function toStatus(status: OfferStatusApi): OfferStatus {
  return status === "pending_window" ? "pending" : status;
}

export function toOfferVM(api: OfferApi): OfferVM {
  return {
    id: api.id,
    variantId: api.variantId,
    guestToken: api.guestToken,
    listedPrice: Number(api.listedPrice),
    offeredPrice: Number(api.offeredPrice),
    status: toStatus(api.status),
    rejectionReason: api.rejectionReason,
    expiresAt: api.expiresAt,
    orderId: api.orderId,
  };
}

export async function createGuestOffer(
  variantId: string,
  input: { offeredPrice: number; guestEmail: string; locale?: string }
): Promise<CreateGuestOfferVM> {
  const api = await apiFetch<CreateGuestOfferResponseApi>(`/products/${variantId}/offers`, {
    method: "POST",
    body: JSON.stringify(input),
    revalidate: false,
  });
  return {
    offerId: api.offerId,
    status: toStatus(api.status),
    guestToken: api.guestToken,
    expiresAt: api.expiresAt,
  };
}

// Token goes in the query string, not a header — same pattern getGuestOrder
// already uses (guide §3: "query token = o guestToken recebido na criação").
export async function getGuestOffer(offerId: string, guestToken: string): Promise<OfferVM> {
  const api = await apiFetch<OfferApi>(
    `/orders/offers/${offerId}?token=${encodeURIComponent(guestToken)}`,
    { revalidate: false }
  );
  return toOfferVM(api);
}
