"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { useCustomerAuth } from "@/components/providers/CustomerAuthProvider";
import { createGuestOffer } from "@/lib/api/offer";
import { ApiError } from "@/lib/api/http";
import type { ProductVariantVM } from "@/types/view/product-detail";

// Same centered-modal chrome as CheckoutModal.tsx (backdrop, Escape, scroll
// lock) — single step, no stepper needed here. Logged-in customers skip the
// email field (POST /customers/offers, guide §2); guests provide one (POST
// /products/:variantId/offers, guide §1). Local state only, opened from
// ProductPurchasePanel — no context needed since only the PDP triggers this.

const GUEST_ERROR_COPY: Record<string, string> = {
  OFFER_NOT_ALLOWED: "This item isn't accepting offers right now.",
};

function guestMessageFor(err: unknown): string {
  if (err instanceof ApiError) return (err.code && GUEST_ERROR_COPY[err.code]) || err.message;
  return "Something went wrong. Please try again.";
}

export default function MakeOfferModal({
  isOpen,
  onClose,
  productName,
  variant,
}: {
  isOpen: boolean;
  onClose: () => void;
  productName: string;
  variant: ProductVariantVM;
}) {
  const router = useRouter();
  const { customer, createOffer, error: authError, clearError } = useCustomerAuth();

  const [offeredPrice, setOfferedPrice] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Logged-in submissions go through the provider's createOffer, which
  // reports failures via its own shared `error` state, not this modal's
  // local one — surfaced together below.
  const displayError = customer ? authError : error;

  function handleClose() {
    onClose();
    setOfferedPrice("");
    setGuestEmail("");
    setIsSubmitting(false);
    setError(null);
    clearError();
  }

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && handleClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const price = Number(offeredPrice);
    if (!Number.isFinite(price) || price < 0.01) {
      setError("Enter a valid offer amount.");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    clearError();

    if (customer) {
      const result = await createOffer({ variantId: variant.id, offeredPrice: price });
      setIsSubmitting(false);
      if (result) {
        handleClose();
        // Either a fresh offer, or OFFER_ALREADY_PENDING resolved to the
        // existing one (guide §2: redirect straight to its status instead
        // of a dead-end error) — both cases land on the same route.
        router.push(`/account/offers/${result.offerId}`);
      }
      // Any other failure is surfaced via the provider's shared `error`
      // state, read as `displayError` below — createOffer already set it.
      return;
    }

    if (!guestEmail) {
      setError("Enter your email so we can notify you.");
      setIsSubmitting(false);
      return;
    }
    try {
      const created = await createGuestOffer(variant.id, { offeredPrice: price, guestEmail });
      handleClose();
      router.push(`/offers/${created.offerId}?token=${created.guestToken}`);
    } catch (err) {
      setError(guestMessageFor(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 px-4 py-10"
      onClick={handleClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Make an offer"
        className="w-full max-w-md bg-white p-8 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <h2 className="text-xl font-semibold uppercase tracking-wide text-neutral-900">
            Make an Offer
          </h2>
          <button type="button" onClick={handleClose} aria-label="Close" className="p-1">
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-2 text-sm text-neutral-500">{productName}</p>
        <p className="mt-1 text-sm text-neutral-500">
          Listed price: <span className="text-neutral-900">${variant.price.toFixed(2)}</span>
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-neutral-500" htmlFor="offer-price">
              Your offer
            </label>
            <div className="mt-2 flex items-center gap-1 border border-neutral-300 px-3 py-2">
              <span className="text-neutral-400">$</span>
              <input
                id="offer-price"
                type="text"
                inputMode="decimal"
                value={offeredPrice}
                onChange={(e) => setOfferedPrice(e.target.value.replace(/[^0-9.]/g, ""))}
                className="w-full bg-transparent text-sm outline-none"
                placeholder="0.00"
              />
            </div>
          </div>

          {!customer && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-neutral-500" htmlFor="offer-email">
                Email
              </label>
              <input
                id="offer-email"
                type="email"
                required
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                className="mt-2 h-10 w-full border border-neutral-300 px-3 text-sm outline-none focus:border-neutral-900"
                placeholder="you@example.com"
              />
              <p className="mt-1 text-xs text-neutral-400">We&apos;ll email you when the team responds.</p>
            </div>
          )}

          {displayError && (
            <p className="border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{displayError}</p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-neutral-900 px-6 py-4 text-xs font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Submitting…" : "Submit Offer"}
          </button>
        </form>
      </div>
    </div>
  );
}
