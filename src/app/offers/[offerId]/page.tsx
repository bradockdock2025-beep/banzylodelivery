"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { getGuestOffer } from "@/lib/api/offer";
import { createGuestOrderFromOffer } from "@/lib/api/orders";
import { useCustomerAuth } from "@/components/providers/CustomerAuthProvider";
import { Spinner } from "@/components/ui/spinner";
import GuestContactForm from "@/components/checkout/GuestContactForm";
import StripePaymentForm from "@/components/checkout/StripePaymentForm";
import { ApiError } from "@/lib/api/http";
import type { OfferVM, OfferRejectionReason } from "@/types/view/offer";
import type { CreateGuestOrderVM } from "@/types/view/order";
import { formatPrice } from "@/lib/format-price";

// Guest offer status + purchase (GUIA-INTEGRACAO-OFERTAS.md §3, §6.1). Same
// polling-page shape as checkout/confirmation/[orderId]/page.tsx, but the
// window here is review time (up to 48h per the guide), not payment
// settlement — so no MAX_POLLS cap, the poll just stops when the tab closes.
const POLL_INTERVAL_MS = 45000;

const STATUS_TITLE: Record<OfferVM["status"], string> = {
  pending: "Reviewing your offer…",
  accepted: "Your offer was accepted!",
  rejected: "Offer declined",
  expired: "This offer has expired",
  converted: "Offer already purchased",
};

const REJECTION_COPY: Record<Exclude<OfferRejectionReason, null>, string> = {
  below_minimum: "Your offer was below the minimum we can accept for this item.",
  sold_out: "This item sold out before we could respond to your offer.",
  other: "We weren't able to accept this offer.",
};

// Same useSearchParams()-needs-a-Suspense-boundary requirement as
// checkout/confirmation/[orderId]/page.tsx — without it `next build` fails
// prerendering.
export default function GuestOfferPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
          <Spinner className="mx-auto h-5 w-5 text-neutral-400" />
        </div>
      }
    >
      <GuestOfferBody />
    </Suspense>
  );
}

function GuestOfferBody() {
  const params = useParams<{ offerId: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token") ?? "";

  const [offer, setOffer] = useState<OfferVM | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pollCount, setPollCount] = useState(0);

  useEffect(() => {
    if (!token) return; // rendered directly below, nothing to fetch
    let cancelled = false;

    getGuestOffer(params.offerId, token)
      .then((fresh) => {
        if (cancelled) return;
        setOffer(fresh);
        setError(null);
        if (fresh.status === "pending") {
          setTimeout(() => {
            if (!cancelled) setPollCount((c) => c + 1);
          }, POLL_INTERVAL_MS);
        }
      })
      .catch(() => {
        if (!cancelled) setError("We couldn't find this offer.");
      });

    return () => {
      cancelled = true;
    };
  }, [params.offerId, token, pollCount]);

  // A logged-in customer must buy through the account flow — a guest purchase
  // here creates an order with customerId null (RELATORIO-BUG-PEDIDO-CONVIDADO-CLIENTE-LOGADO.md).
  const { customer, isLoading: authLoading } = useCustomerAuth();
  useEffect(() => {
    if (!authLoading && customer) router.replace(`/account/offers/${params.offerId}`);
  }, [authLoading, customer, params.offerId, router]);

  // Purchase sub-flow, only reachable once the offer is accepted — same
  // contact -> payment step shape as CheckoutModal.tsx, minus the stepper
  // chrome (this is a full page, not a modal).
  const [step, setStep] = useState<"contact" | "payment">("contact");
  const [order, setOrder] = useState<CreateGuestOrderVM | null>(null);
  const [phone, setPhone] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [purchaseError, setPurchaseError] = useState<string | null>(null);

  async function handleContactSubmit(input: { phone: string; country: string }) {
    setIsSubmitting(true);
    setPurchaseError(null);
    try {
      const created = await createGuestOrderFromOffer(params.offerId, token, input);
      setOrder(created);
      setPhone(input.phone);
      setStep("payment");
    } catch (err) {
      setPurchaseError(
        err instanceof ApiError ? err.message : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const confirmationPath = order
    ? `/checkout/confirmation/${order.orderId}?token=${order.guestToken}`
    : "";

  function handlePaid() {
    if (!order) return;
    router.push(confirmationPath);
  }

  if (authLoading || customer) {
    return (
      <div className="flex justify-center py-24">
        <Spinner className="h-5 w-5 text-neutral-400" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      {!token && (
        <p className="text-center text-red-600">Missing offer token — this link looks incomplete.</p>
      )}
      {token && error && !offer && <p className="text-center text-red-600">{error}</p>}
      {token && !offer && !error && (
        <p className="flex items-center justify-center gap-2 text-neutral-500">
          <Spinner className="h-4 w-4" /> Loading your offer…
        </p>
      )}

      {offer && (
        <>
          <h1 className="text-center text-2xl font-semibold text-neutral-900">
            {STATUS_TITLE[offer.status]}
          </h1>

          <div className="mt-6 flex justify-center gap-8 border-y border-neutral-200 py-6 text-center text-sm text-neutral-500">
            <p>
              Listed price
              <br />
              <span className="text-base text-neutral-900">{formatPrice(offer.listedPrice)}</span>
            </p>
            <p>
              Your offer
              <br />
              <span className="text-base text-neutral-900">{formatPrice(offer.offeredPrice)}</span>
            </p>
          </div>

          {offer.status === "pending" && (
            <p className="mt-6 flex items-center justify-center gap-2 text-sm text-neutral-500">
              <Spinner className="h-4 w-4" /> We&apos;ll update this page automatically once the
              seller responds.
            </p>
          )}

          {offer.status === "rejected" && (
            <p className="mt-6 text-center text-sm text-neutral-500">
              {REJECTION_COPY[offer.rejectionReason ?? "other"]}
            </p>
          )}

          {offer.status === "expired" && (
            <p className="mt-6 text-center text-sm text-neutral-500">
              This offer&apos;s window has closed.
            </p>
          )}

          {offer.status === "converted" && (
            <p className="mt-6 text-center text-sm text-neutral-500">
              This offer has already been turned into an order — check your email for the
              confirmation.
            </p>
          )}

          {offer.status === "accepted" &&
            (step === "contact" ? (
              <div className="mt-6">
                <p className="text-center text-sm text-neutral-500">
                  Complete your purchase before this offer expires.
                </p>
                <GuestContactForm
                  onSubmit={handleContactSubmit}
                  isSubmitting={isSubmitting}
                  error={purchaseError}
                />
              </div>
            ) : (
              order && (
                <div className="mt-6">
                  <h2 className="text-lg font-semibold uppercase tracking-wide text-neutral-900">
                    Payment
                  </h2>
                  <p className="mt-1 text-xs text-neutral-500">
                    All transactions are secure and encrypted.
                  </p>
                  <div className="mt-6">
                    <StripePaymentForm
                      clientSecret={order.clientSecret}
                      publishableKey={order.publishableKey}
                      returnUrl={`${origin}${confirmationPath}`}
                      phone={phone}
                      onPaid={handlePaid}
                    />
                  </div>
                </div>
              )
            ))}
        </>
      )}
    </div>
  );
}
