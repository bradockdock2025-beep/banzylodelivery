"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useCustomerAuth } from "@/components/providers/CustomerAuthProvider";
import { Spinner } from "@/components/ui/spinner";
import StripePaymentForm from "@/components/checkout/StripePaymentForm";
import type { OfferVM, OfferRejectionReason } from "@/types/view/offer";
import type { AddressVM } from "@/types/view/customer";
import { formatPrice } from "@/lib/format-price";

// Logged-in-customer counterpart of app/offers/[offerId]/page.tsx (guest) —
// same polling shape, but no URL token (Bearer auth via CustomerAuthProvider)
// and address comes from the saved-addresses list instead of a fresh
// phone/country form (GUIA-INTEGRACAO-OFERTAS.md §3, §6.2).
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

interface PaymentInfo {
  orderId: string;
  clientSecret: string;
  publishableKey: string;
}

export default function CustomerOfferPage() {
  const params = useParams<{ offerId: string }>();
  const router = useRouter();
  const { customer, isLoading, isBusy, error, getOffer, getAddresses, convertOfferToOrder } =
    useCustomerAuth();

  const [offer, setOffer] = useState<OfferVM | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [pollCount, setPollCount] = useState(0);
  const [addresses, setAddresses] = useState<AddressVM[] | null>(null);
  const [addressId, setAddressId] = useState<string | null>(null);
  const [payment, setPayment] = useState<PaymentInfo | null>(null);

  useEffect(() => {
    if (!isLoading && !customer) router.replace("/login");
  }, [isLoading, customer, router]);

  useEffect(() => {
    if (!customer) return;
    let cancelled = false;

    getOffer(params.offerId).then((fresh) => {
      if (cancelled) return;
      if (!fresh) {
        setFetchError("We couldn't find this offer.");
        return;
      }
      setOffer(fresh);
      setFetchError(null);
      if (fresh.status === "pending") {
        setTimeout(() => {
          if (!cancelled) setPollCount((c) => c + 1);
        }, POLL_INTERVAL_MS);
      }
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customer, params.offerId, pollCount]);

  useEffect(() => {
    if (offer?.status === "accepted" && customer) {
      getAddresses().then((list) => {
        setAddresses(list ?? []);
        if (list && list.length > 0) setAddressId(list[0].id);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offer?.status, customer]);

  if (isLoading || !customer) {
    return (
      <div className="flex justify-center py-24">
        <Spinner className="h-5 w-5 text-neutral-400" />
      </div>
    );
  }

  async function handleCompletePurchase() {
    if (!addressId) return;
    const result = await convertOfferToOrder({ offerId: params.offerId, addressId });
    if (result) {
      setPayment({
        orderId: result.orderId,
        clientSecret: result.clientSecret,
        publishableKey: result.publishableKey,
      });
    }
  }

  function handlePaid() {
    if (!payment) return;
    router.push(`/account/orders/${payment.orderId}`);
  }

  const origin = typeof window !== "undefined" ? window.location.origin : "";

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      {fetchError && !offer && <p className="text-center text-red-600">{fetchError}</p>}
      {!offer && !fetchError && (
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
              This offer has already been turned into an order — check your order history for
              the confirmation.
            </p>
          )}

          {offer.status === "accepted" &&
            (!payment ? (
              <div className="mt-6">
                <p className="text-center text-sm text-neutral-500">
                  Complete your purchase before this offer expires.
                </p>

                {addresses === null ? (
                  <p className="mt-6 text-center text-sm text-neutral-500">Loading addresses…</p>
                ) : addresses.length === 0 ? (
                  <p className="mt-6 text-center text-sm text-neutral-500">
                    You don&apos;t have a saved address yet.{" "}
                    <a href="/account/addresses" className="underline hover:text-black">
                      Add one
                    </a>{" "}
                    to complete your purchase.
                  </p>
                ) : (
                  <>
                    <fieldset className="mt-6 space-y-3">
                      <legend className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
                        Shipping address
                      </legend>
                      {addresses.map((addr) => (
                        <label
                          key={addr.id}
                          className="flex cursor-pointer items-start gap-3 border border-neutral-200 p-4 text-sm has-[:checked]:border-neutral-900"
                        >
                          <input
                            type="radio"
                            name="address"
                            value={addr.id}
                            checked={addressId === addr.id}
                            onChange={() => setAddressId(addr.id)}
                            className="mt-1"
                          />
                          <span>
                            <span className="block text-neutral-900">{addr.street}</span>
                            <span className="block text-neutral-500">
                              {addr.city}
                              {addr.state ? `, ${addr.state}` : ""} {addr.zipcode ?? ""}
                            </span>
                            <span className="block text-neutral-500">{addr.country}</span>
                          </span>
                        </label>
                      ))}
                    </fieldset>

                    {error && (
                      <p className="mt-4 border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                        {error}
                      </p>
                    )}

                    <button
                      type="button"
                      disabled={!addressId || isBusy}
                      onClick={handleCompletePurchase}
                      className="mt-6 w-full bg-neutral-900 px-6 py-4 text-xs font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isBusy ? "Processing…" : "Complete Purchase"}
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div className="mt-6">
                <h2 className="text-lg font-semibold uppercase tracking-wide text-neutral-900">
                  Payment
                </h2>
                <p className="mt-1 text-xs text-neutral-500">
                  All transactions are secure and encrypted.
                </p>
                <div className="mt-6">
                  <StripePaymentForm
                    clientSecret={payment.clientSecret}
                    publishableKey={payment.publishableKey}
                    returnUrl={`${origin}/account/orders/${payment.orderId}`}
                    phone={customer.phoneNumber ?? ""}
                    onPaid={handlePaid}
                  />
                </div>
              </div>
            ))}
        </>
      )}
    </div>
  );
}
