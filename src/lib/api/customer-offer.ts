import { apiFetch } from "./http";
import { toOfferVM } from "./offer";
import type { OfferApi, CreateCustomerOfferResponseApi, OfferStatusApi } from "@/types/api/offer";
import type { OfferVM, OfferStatus, CreateCustomerOfferVM } from "@/types/view/offer";

// Customer (logged-in) side of Make Offer (GUIA-INTEGRACAO-OFERTAS.md §2, §3).
// Same non-swallowing pattern as customer-account.ts — the UI needs
// ApiError.code (OFFER_ALREADY_PENDING, ...) to react per-case.

function authHeaders(accessToken: string) {
  return { Authorization: `Bearer ${accessToken}` };
}

function toStatus(status: OfferStatusApi): OfferStatus {
  return status === "pending_window" ? "pending" : status;
}

export async function createCustomerOffer(
  accessToken: string,
  input: { variantId: string; offeredPrice: number; locale?: string }
): Promise<CreateCustomerOfferVM> {
  const api = await apiFetch<CreateCustomerOfferResponseApi>("/customers/offers", {
    method: "POST",
    headers: authHeaders(accessToken),
    body: JSON.stringify(input),
    revalidate: false,
  });
  return { offerId: api.offerId, status: toStatus(api.status), expiresAt: api.expiresAt };
}

export async function getCustomerOffer(accessToken: string, offerId: string): Promise<OfferVM> {
  const api = await apiFetch<OfferApi>(`/customers/offers/${offerId}`, {
    headers: authHeaders(accessToken),
    revalidate: false,
  });
  return toOfferVM(api);
}
