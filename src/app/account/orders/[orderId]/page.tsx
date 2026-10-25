"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useCustomerAuth } from "@/components/providers/CustomerAuthProvider";
import CodConfirmation from "@/components/checkout/CodConfirmation";
import { Spinner } from "@/components/ui/spinner";
import type { CustomerOrderVM } from "@/types/view/customer-order";
import { formatPrice } from "@/lib/format-price";

// Minimal logged-in order confirmation — same polling shape as
// checkout/confirmation/[orderId]/page.tsx (guest), but Bearer-authed via
// getOrder, no token in the URL. Reached after converting an accepted offer
// (app/account/offers/[offerId]/page.tsx); not a full order-history page.
const POLL_INTERVAL_MS = 3000;
const MAX_POLLS = 40; // ~2 minutes, same margin as the guest confirmation page

export default function CustomerOrderConfirmationPage() {
  const params = useParams<{ orderId: string }>();
  const router = useRouter();
  const { customer, isLoading, getOrder } = useCustomerAuth();

  const [order, setOrder] = useState<CustomerOrderVM | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pollCount, setPollCount] = useState(0);

  useEffect(() => {
    if (!isLoading && !customer) router.replace("/login");
  }, [isLoading, customer, router]);

  useEffect(() => {
    if (!customer) return;
    let cancelled = false;

    getOrder(params.orderId).then((fresh) => {
      if (cancelled) return;
      if (!fresh) {
        setError("We couldn't find this order.");
        return;
      }
      setOrder(fresh);
      setError(null);
      if (fresh.paymentStatus === "pending" && pollCount < MAX_POLLS) {
        setTimeout(() => {
          if (!cancelled) setPollCount((c) => c + 1);
        }, POLL_INTERVAL_MS);
      }
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customer, params.orderId, pollCount]);

  // COD orders wait for the emailed code instead of Stripe — same page, different step.
  const isCodPending = order?.paymentMethod === "cod" && order.paymentStatus !== "paid";

  if (isLoading || !customer) {
    return (
      <div className="flex justify-center py-24">
        <Spinner className="h-5 w-5 text-neutral-400" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
      {error && !order && <p className="text-red-600">{error}</p>}
      {!order && !error && (
        <p className="flex items-center justify-center gap-2 text-neutral-500">
          <Spinner className="h-4 w-4" /> Loading your order…
        </p>
      )}

      {order && (
        <>
          <h1 className="text-2xl font-semibold text-neutral-900">
            {order.paymentStatus === "paid"
              ? "Order confirmed!"
              : isCodPending
                ? "Confirm your order"
                : "Confirming your payment…"}
          </h1>
          <p className="mt-2 text-neutral-500">Order #{order.orderNumber}</p>

          {order.paymentStatus === "pending" && (
            <p className="mt-4 flex items-center justify-center gap-2 text-sm text-neutral-500">
              <Spinner className="h-4 w-4" /> Waiting for payment confirmation…
            </p>
          )}
          {isCodPending && (
            <CodConfirmation
              orderId={order.id}
              codExpiresAt={order.codExpiresAt}
              onConfirmed={() => setPollCount((c) => c + 1)}
            />
          )}

          {order.paymentStatus && !["pending", "paid"].includes(order.paymentStatus) && !isCodPending && (
            <p className="mt-4 text-sm text-red-600">
              Payment status: {order.paymentStatus}. If this looks wrong, contact support with
              your order number.
            </p>
          )}

          <ul className="mt-8 divide-y divide-neutral-200 border-y border-neutral-200 text-left">
            {order.items.map((line) => (
              <li key={line.variantId} className="flex justify-between py-3 text-sm">
                <span>
                  {line.productName} × {line.quantity}
                </span>
                <span>{formatPrice(line.totalPrice)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex justify-between text-base font-semibold text-neutral-900">
            <span>Total</span>
            <span>{formatPrice(order.totalAmount)}</span>
          </div>

          <Link
            href="/"
            className="mt-10 inline-block border border-neutral-900 px-6 py-3 text-xs font-semibold uppercase tracking-[0.1em] hover:bg-neutral-900 hover:text-white"
          >
            Continue shopping
          </Link>
        </>
      )}
    </div>
  );
}
