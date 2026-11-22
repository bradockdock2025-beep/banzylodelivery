"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import { useCustomerAuth } from "@/components/providers/CustomerAuthProvider";
import { readCartToken } from "@/lib/cart-token";
import { getGuestQuote, createGuestOrder } from "@/lib/api/orders";
import { quoteCustomerOrder } from "@/lib/api/customer-orders";
import { ApiError } from "@/lib/api/http";
import { couponApiErrorMessage, couponErrorMessage, isCouponNotice } from "@/lib/coupons";
import { readRef } from "@/lib/ref-code";
import type { OrderQuoteVM } from "@/types/view/order";
import type { WalletOptionApi } from "@/types/api/coupon";
import { useBodyScrollLock } from "@/lib/use-body-scroll-lock";
import type { AddressVM } from "@/types/view/customer";
import GuestContactForm from "./GuestContactForm";
import StripePaymentForm from "./StripePaymentForm";
import CodConfirmation from "./CodConfirmation";
import CheckoutCoupons from "./CheckoutCoupons";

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
  const { customer, isLoading: authLoading, error: authError, getAddresses, checkoutCart, callAuthed } = useCustomerAuth();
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

  // Coupons (GUIA_FRONTEND_CUPOES.md §5). Every change re-quotes; the order
  // is then placed with exactly what the last quote accepted.
  const [quote, setQuote] = useState<OrderQuoteVM | null>(null);
  // Key of the last quote request that finished — "quoting" is derived from it.
  const [quotedKey, setQuotedKey] = useState<string | null>(null);
  // Code sent with the quote/order. A partner link's code is prefilled (§4).
  const [promoCode, setPromoCode] = useState("");
  const [codeMessage, setCodeMessage] = useState<{ text: string; notice: boolean } | null>(null);
  // undefined = the server picks the best wallet coupon; [] = none.
  const [couponIds, setCouponIds] = useState<string[] | undefined>(undefined);
  const [guestCountry, setGuestCountry] = useState("AO");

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
    setQuote(null);
    setQuotedKey(null);
    setCodeMessage(null);
    setCouponIds(undefined);
    setGuestCountry("AO");
  }

  // Prefill the partner link's code each time the checkout opens
  // (render-time "adjust state when a value changes", like Header.tsx).
  const [wasOpen, setWasOpen] = useState(isCheckoutOpen);
  if (isCheckoutOpen !== wasOpen) {
    setWasOpen(isCheckoutOpen);
    if (isCheckoutOpen) setPromoCode(readRef()?.code ?? "");
  }

  const addressId = addresses?.[0]?.id;
  const couponIdsKey = couponIds === undefined ? "auto" : couponIds.join(",");
  const canQuote = isCheckoutOpen && step === "contact" && (!customer || !!addressId);
  const requestKey = [customer?.id ?? "guest", addressId, guestCountry, promoCode, couponIdsKey].join("|");
  const isQuoting = canQuote && quotedKey !== requestKey;

  useEffect(() => {
    if (!canQuote) return; // logged in: wait for the address
    const cartToken = readCartToken();
    if (!cartToken) return;
    let cancelled = false;
    const refCode = readRef()?.refCode;
    const request = customer
      ? callAuthed((token) =>
          quoteCustomerOrder(token, cartToken, { addressId, promoCode: promoCode || undefined, couponIds, refCode })
        )
      : getGuestQuote(cartToken, guestCountry, promoCode || undefined);
    request
      .then((next) => {
        if (cancelled) return;
        setQuote(next);
        const couponError = next.couponError;
        if (couponError && promoCode) {
          const notice = isCouponNotice(couponError.code);
          setCodeMessage({ text: couponErrorMessage(couponError), notice });
          // A refused code is dropped so the order isn't rejected with it.
          if (!notice) setPromoCode("");
        }
      })
      .catch((err) => {
        if (cancelled) return;
        const couponMessage = couponApiErrorMessage(err);
        if (couponMessage) setCodeMessage({ text: couponMessage, notice: false });
        // Other quote errors (empty cart…) surface on submit, as before.
      })
      .finally(() => {
        if (!cancelled) setQuotedKey(requestKey);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canQuote, requestKey]);

  function applyCode(code: string) {
    setCodeMessage(null);
    setPromoCode(code);
  }

  function removeCode() {
    setCodeMessage(null);
    setPromoCode("");
  }

  // Max 1 discount + 1 free-shipping coupon: keep the applied one of the other kind.
  function chooseWalletCoupon(option: WalletOptionApi) {
    const applied = quote?.coupon?.source === "wallet" ? quote.coupon : null;
    const isShipping = (type: string) => type === "free_shipping";
    const keep =
      applied?.customerCouponId && isShipping(applied.type) !== isShipping(option.type) ? [applied.customerCouponId] : [];
    setCouponIds([option.customerCouponId, ...keep]);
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
      await getGuestQuote(token, input.country, promoCode || undefined);
      const created = await createGuestOrder(token, {
        ...input,
        promoCode: promoCode || undefined,
        refCode: readRef()?.refCode,
      });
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
      // A coupon that stopped fitting (400 COUPON_*) or 429: message under the
      // code field, code dropped, and the quote reruns.
      const couponMessage = couponApiErrorMessage(err);
      if (couponMessage) {
        setCodeMessage({ text: couponMessage, notice: false });
        setPromoCode("");
      } else {
        setError(messageFor(err));
      }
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
    const result = await checkoutCart({
      cartToken: token,
      addressId,
      paymentMethod: paymentChoice,
      promoCode: promoCode || undefined,
      couponIds,
      refCode: readRef()?.refCode,
    });
    if (result?.paymentMethod === null) {
      setCodeMessage({ text: result.couponErrorMessage, notice: false });
      // Drop the refused code / wallet pick and let the quote choose again.
      setPromoCode("");
      setCouponIds(undefined);
    } else if (result?.paymentMethod === "stripe") {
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
            <CheckoutCoupons
              quote={quote}
              isQuoting={isQuoting}
              appliedCode={promoCode}
              codeMessage={codeMessage?.text ?? null}
              codeMessageIsNotice={codeMessage?.notice ?? false}
              onApplyCode={applyCode}
              onRemoveCode={removeCode}
              onUseWalletCoupon={chooseWalletCoupon}
              onWalletAuto={() => setCouponIds(undefined)}
              onWalletNone={() => setCouponIds([])}
              showWallet={false}
              walletMode="auto"
            />
            <GuestContactForm
              onSubmit={handleGuestSubmit}
              onCountryChange={setGuestCountry}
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
                <CheckoutCoupons
                  quote={quote}
                  isQuoting={isQuoting}
                  appliedCode={promoCode}
                  codeMessage={codeMessage?.text ?? null}
                  codeMessageIsNotice={codeMessage?.notice ?? false}
                  onApplyCode={applyCode}
                  onRemoveCode={removeCode}
                  onUseWalletCoupon={chooseWalletCoupon}
                  onWalletAuto={() => setCouponIds(undefined)}
                  onWalletNone={() => setCouponIds([])}
                  showWallet
                  walletMode={couponIds === undefined ? "auto" : couponIds.length === 0 ? "none" : "manual"}
                />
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
