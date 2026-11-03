"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import { useCustomerAuth } from "@/components/providers/CustomerAuthProvider";
import { readCartToken } from "@/lib/cart-token";
import { getGuestQuote, createGuestOrder } from "@/lib/api/orders";
import { ApiError } from "@/lib/api/http";
import { useBodyScrollLock } from "@/lib/use-body-scroll-lock";
import type { AddressVM } from "@/types/view/customer";
import GuestContactForm from "./GuestContactForm";
import StripePaymentForm from "./StripePaymentForm";
import CodConfirmation from "./CodConfirmation";

// Two checkout paths, chosen by whether a customer session exists:
//   - logged in  → POST /customers/orders (Bearer + x-cart-token), saved address,
//                  confirmation at /account/orders/:id (Bearer-polled).
//   - guest      → POST /orders/guest (x-cart-token), phone+country form,
//                  confirmation at /checkout/confirmation/:id?token=guestToken.
// Using the guest path while logged in is the bug in
// RELATORIO-BUG-PEDIDO-CONVIDADO-CLIENTE-LOGADO.md — the order is created with
// customerId null and never linked to the account.
// Presented as a centered modal over whatever page the shopper was on (not a
// route) — step 1 collects the contact (guest) or confirms the address (logged
// in), step 2 hands off to Stripe Elements.

const ERROR_COPY: Record<string, string> = {
  CART_EMPTY: "Your cart is empty.",
  ITEMS_UNAVAILABLE: "Some items in your cart are no longer available — remove them to continue.",
  MIXED_CART_NOT_ALLOWED: "Pre-order and in-stock items can't be checked out together.",
  INSUFFICIENT_STOCK: "Not enough stock for one of the items in your cart.",
  PRESALE_LIMIT_REACHED: "Pre-order limit reached for one of the items in your cart.",
  EMAIL_VERIFICATION_REQUIRED: "Please verify your email before checking out.",
  SHIPPING_ADDRESS_REQUIRED: "Add a shipping address in your account to continue.",
  // 403 when the admin switched the cart off (GUIA_FRONTEND_LOJA_BANNERS_E_CONFIG_SITE.md §2.6).
  FEATURE_DISABLED: "Purchases are temporarily unavailable.",
};

function messageFor(err: unknown): string {
  if (err instanceof ApiError) return (err.code && ERROR_COPY[err.code]) || err.message;
  return "Something went wrong. Please try again.";
}

type Step = "contact" | "payment" | "cod";

// Cash on delivery (logged-in only): the order exists, the code is in the email.
interface CodSession {
  orderId: string;
  codExpiresAt: string | null;
}

// Everything the payment step needs, regardless of which path produced it.
interface PaymentSession {
  clientSecret: string;
  publishableKey: string;
  confirmationPath: string;
}

export default function CheckoutModal() {
  const router = useRouter();
  const { cart, isCheckoutOpen, closeCheckout, emptyCart } = useCart();
  const { customer, isLoading: authLoading, error: authError, getAddresses, checkoutCart } = useCustomerAuth();
  const [step, setStep] = useState<Step>("contact");
  const [payment, setPayment] = useState<PaymentSession | null>(null);
  const [cod, setCod] = useState<CodSession | null>(null);
  // Logged-in only: which method the customer picked on step 1. Stripe stays the default.
  const [paymentChoice, setPaymentChoice] = useState<"stripe" | "cod">("stripe");
  // Kept around after step 1 purely to prefill Stripe's AddressElement phone
  // field on step 2 — otherwise the guest's phone never reaches Stripe at
  // all (AddressElement has no phone field by default).
  const [phone, setPhone] = useState("");
  const [addresses, setAddresses] = useState<AddressVM[] | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isLoggedIn = !!customer;

  // Logged-in only: load saved addresses for the step-1 confirmation. Guests
  // never reach this (no session → no call).
  useEffect(() => {
    if (!isCheckoutOpen || !customer) return;
    let cancelled = false;
    getAddresses().then((list) => {
      if (!cancelled) setAddresses(list ?? []);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCheckoutOpen, customer?.id]);

  // Resets local step/payment state right when the modal closes (whichever way
  // it closes — X, backdrop, Escape, or after a successful payment) so the
  // next open always starts clean, without needing an effect keyed off
  // isCheckoutOpen just to synchronize local state.
  function handleClose() {
    closeCheckout();
    setStep("contact");
    setPayment(null);
    setCod(null);
    setPaymentChoice("stripe");
    setPhone("");
    setAddresses(null);
    setIsSubmitting(false);
    setError(null);
  }

  useBodyScrollLock(isCheckoutOpen);

  useEffect(() => {
    if (!isCheckoutOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && handleClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCheckoutOpen]);

  if (!isCheckoutOpen) return null;

  const items = cart?.items ?? [];
  const hasUnavailable = items.some((line) => !line.available);

  // Guest path — unchanged from before the logged-in branch existed.
  async function handleGuestSubmit(input: { phone: string; country: string }) {
    const token = readCartToken();
    if (!token) {
      setError("Your cart session expired — please add your items again.");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      // Quote first, purely to surface CART_EMPTY/ITEMS_UNAVAILABLE/etc.
      // before committing to an order — its numbers aren't shown in this
      // modal (no order-summary sidebar in the reference UI), the created
      // order's own total is authoritative anyway.
      await getGuestQuote(token, input.country);
      const created = await createGuestOrder(token, input);
      setPayment({
        clientSecret: created.clientSecret,
        publishableKey: created.publishableKey,
        confirmationPath: `/checkout/confirmation/${created.orderId}?token=${created.guestToken}`,
      });
      setPhone(input.phone);
      // Server already emptied the cart on order creation — sync local
      // state so the header badge/drawer don't keep showing stale items.
      // Non-blocking: the order is already placed either way.
      emptyCart().catch(() => {});
      setStep("payment");
    } catch (err) {
      setError(messageFor(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  // Logged-in path — the cart checkout uses the first saved address (the
  // account has no "default address" flag in the API, so first-in-list is the
  // only deterministic choice here). The payment method is always sent explicitly.
  async function handleCustomerSubmit() {
    const token = readCartToken();
    const addressId = addresses?.[0]?.id;
    if (!token) {
      setError("Your cart session expired — please add your items again.");
      return;
    }
    if (!addressId) {
      setError("Add a shipping address in your account to continue.");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    const result = await checkoutCart({ cartToken: token, addressId, paymentMethod: paymentChoice });
    if (result?.paymentMethod === "stripe") {
      setPayment({
        clientSecret: result.clientSecret,
        publishableKey: result.publishableKey,
        confirmationPath: `/account/orders/${result.orderId}`,
      });
      setPhone(customer?.phoneNumber ?? "");
      emptyCart().catch(() => {});
      setStep("payment");
    } else if (result?.paymentMethod === "cod") {
      setCod({ orderId: result.orderId, codExpiresAt: result.codExpiresAt });
      emptyCart().catch(() => {});
      setStep("cod");
    }
    // On failure the provider has already set its own (friendly) `error` — shown below.
    setIsSubmitting(false);
  }

  function handlePaid() {
    if (!payment) return;
    const confirmationPath = payment.confirmationPath;
    handleClose();
    router.push(confirmationPath);
  }

  const origin = typeof window !== "undefined" ? window.location.origin : "";

  // Logged-in customers with no saved address can't check out yet — point them
  // to the account instead of failing on submit.
  const needsAddress = isLoggedIn && addresses !== null && addresses.length === 0;
  const shippingAddress = isLoggedIn ? addresses?.[0] ?? null : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 px-4 py-10"
      onClick={handleClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Checkout"
        className="w-full max-w-lg bg-white p-8 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <ol className="flex items-center gap-2 text-sm">
            <li className={step === "contact" ? "font-semibold text-neutral-900" : "text-neutral-400"}>
              1 — Contact
            </li>
            <li className="text-neutral-300">›</li>
            <li className={step === "payment" ? "font-semibold text-neutral-900" : "text-neutral-400"}>
              2 — Payment
            </li>
          </ol>
          <button type="button" onClick={handleClose} aria-label="Close checkout" className="p-1">
            <X className="h-5 w-5" />
          </button>
        </div>

        {step === "contact" && !isLoggedIn && (
          <>
            <h2 className="mt-6 text-xl font-semibold uppercase tracking-wide text-neutral-900">
              Checkout as Guest
            </h2>
            {hasUnavailable && (
              <p className="mt-4 border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                Some items in your cart are no longer available — remove them from your cart to
                continue.
              </p>
            )}
            <GuestContactForm
              onSubmit={handleGuestSubmit}
              isSubmitting={isSubmitting}
              error={error}
              disabled={hasUnavailable}
            />
          </>
        )}

        {step === "contact" && isLoggedIn && (
          <>
            <h2 className="mt-6 text-xl font-semibold uppercase tracking-wide text-neutral-900">
              Checkout
            </h2>
            {hasUnavailable && (
              <p className="mt-4 border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                Some items in your cart are no longer available — remove them from your cart to
                continue.
              </p>
            )}
            {authLoading || addresses === null ? (
              <p className="mt-6 text-sm text-neutral-500">Loading your details…</p>
            ) : needsAddress ? (
              <p className="mt-6 text-sm text-neutral-700">
                Add a shipping address to continue.{" "}
                <Link href="/account/addresses" className="underline hover:text-black">
                  Manage addresses
                </Link>
              </p>
            ) : (
              <div className="mt-6">
                {shippingAddress && (
                  <p className="text-sm text-neutral-700">
                    Shipping to {shippingAddress.street}, {shippingAddress.city}
                    {shippingAddress.state ? `, ${shippingAddress.state}` : ""} — {shippingAddress.country}
                  </p>
                )}
                <fieldset className="mt-6 space-y-3">
                  <legend className="mb-3 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                    Payment method
                  </legend>
                  <label className="flex cursor-pointer items-start gap-3 border border-neutral-300 p-4 text-sm has-[:checked]:border-neutral-900">
                    <input
                      type="radio"
                      name="payment-method"
                      value="stripe"
                      checked={paymentChoice === "stripe"}
                      onChange={() => setPaymentChoice("stripe")}
                      className="mt-0.5 accent-black"
                    />
                    <span>
                      <span className="block font-medium text-neutral-900">Pay by card</span>
                      <span className="text-xs text-neutral-500">Charged now, securely via Stripe.</span>
                    </span>
                  </label>
                  <label className="flex cursor-pointer items-start gap-3 border border-neutral-300 p-4 text-sm has-[:checked]:border-neutral-900">
                    <input
                      type="radio"
                      name="payment-method"
                      value="cod"
                      checked={paymentChoice === "cod"}
                      onChange={() => setPaymentChoice("cod")}
                      className="mt-0.5 accent-black"
                    />
                    <span>
                      <span className="block font-medium text-neutral-900">Cash on delivery</span>
                      <span className="text-xs text-neutral-500">
                        Pay when you receive your order. We&apos;ll email a code to confirm it.
                      </span>
                    </span>
                  </label>
                </fieldset>
                {(error ?? authError) && (
                  <p className="mt-4 border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                    {error ?? authError}
                  </p>
                )}
                <button
                  type="button"
                  onClick={handleCustomerSubmit}
                  disabled={isSubmitting || hasUnavailable}
                  className="mt-6 w-full bg-neutral-900 px-6 py-4 text-xs font-semibold uppercase tracking-[0.1em] text-white disabled:opacity-60"
                >
                  {isSubmitting
                    ? "Processing…"
                    : paymentChoice === "cod"
                      ? "Place order"
                      : "Continue to payment"}
                </button>
              </div>
            )}
          </>
        )}

        {step === "cod" && cod && (
          <>
            <h2 className="mt-6 text-xl font-semibold uppercase tracking-wide text-neutral-900">
              Confirm your order
            </h2>
            <CodConfirmation
              orderId={cod.orderId}
              codExpiresAt={cod.codExpiresAt}
              onConfirmed={() => {
                const orderId = cod.orderId;
                handleClose();
                router.push(`/account/orders/${orderId}`);
              }}
            />
          </>
        )}

        {step === "payment" && payment && (
          <>
            {/* Going back doesn't cancel the order already created above —
                it simply lapses on its own after the reservation timeout
                (GUIA-INTEGRACAO-AUTENTICACAO.md §7) if never paid. */}
            <button
              type="button"
              onClick={() => setStep("contact")}
              className="mt-4 text-xs text-neutral-500 underline hover:text-black"
            >
              ‹ Back
            </button>
            <h2 className="mt-2 text-xl font-semibold uppercase tracking-wide text-neutral-900">
              Payment
            </h2>
            <p className="mt-1 text-xs text-neutral-500">All transactions are secure and encrypted.</p>
            <div className="mt-6">
              <StripePaymentForm
                clientSecret={payment.clientSecret}
                publishableKey={payment.publishableKey}
                returnUrl={`${origin}${payment.confirmationPath}`}
                phone={phone}
                onPaid={handlePaid}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
