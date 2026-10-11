"use client";

import { useEffect, useState } from "react";
import { useCustomerAuth } from "@/components/providers/CustomerAuthProvider";

// Cash-on-delivery step 2 (GUIA-INTEGRACAO-PAGAMENTO-NA-ENTREGA.md §3–4). The
// order exists already in `pending`; the customer proves it's theirs by typing
// the 6-digit code from the confirmation email. Used by the checkout modal right
// after the order is created, and by the account order page when it's reopened.
//
// Wrong codes are counted by the backend (5 tries), after which the payment is
// `failed` and only a fresh code (resend) unlocks it.

const RESEND_COOLDOWN_SECONDS = 60;

interface CodConfirmationProps {
  orderId: string;
  /** ISO date from the server — drives the "expired" state. */
  codExpiresAt: string | null;
  onConfirmed: () => void;
}

export default function CodConfirmation({ orderId, codExpiresAt, onConfirmed }: CodConfirmationProps) {
  const { confirmCod, resendCod } = useCustomerAuth();
  const [code, setCode] = useState("");
  const [expiresAt, setExpiresAt] = useState(codExpiresAt);
  const [locked, setLocked] = useState(false); // attempts exhausted
  const [expired, setExpired] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  // Flip to "expired" exactly when the server's expiry passes — a timer, not a
  // Date.now() during render, so the UI stays pure and updates on its own.
  useEffect(() => {
    if (!expiresAt) return;
    const ms = Date.parse(expiresAt) - Date.now();
    const t = setTimeout(() => setExpired(true), Math.max(0, ms));
    return () => clearTimeout(t);
  }, [expiresAt]);

  const needsNewCode = locked || expired;

  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    if (code.length !== 6 || isBusy) return;
    setIsBusy(true);
    setMessage(null);
    const result = await confirmCod(orderId, code);
    setIsBusy(false);

    if (result.ok) {
      onConfirmed();
      return;
    }
    switch (result.code) {
      case "PAYMENT_CODE_INVALID":
        if (result.attemptsRemaining === 0) setLocked(true);
        setMessage(
          result.attemptsRemaining !== null
            ? `Incorrect code. ${result.attemptsRemaining} attempt${result.attemptsRemaining === 1 ? "" : "s"} left.`
            : "Incorrect code. Please try again."
        );
        setCode("");
        break;
      case "PAYMENT_CODE_ATTEMPTS_EXCEEDED":
        setLocked(true);
        setMessage("Too many incorrect attempts. Request a new code to continue.");
        break;
      case "PAYMENT_CODE_EXPIRED":
        setExpired(true);
        setMessage("This code has expired. Request a new one.");
        break;
      case "PAYMENT_ALREADY_CONFIRMED":
        onConfirmed();
        break;
      default:
        setMessage("We couldn't confirm the code. Please try again.");
    }
  }

  async function handleResend() {
    if (cooldown > 0 || isBusy) return;
    setIsBusy(true);
    setMessage(null);
    const result = await resendCod(orderId);
    setIsBusy(false);

    if (result.ok) {
      setExpiresAt(result.expiresAt);
      setExpired(false);
      setLocked(false);
      setCode("");
      setCooldown(RESEND_COOLDOWN_SECONDS);
      setMessage("A new code was sent to your email.");
      return;
    }
    if (result.cooldownSeconds !== null) {
      setCooldown(result.cooldownSeconds);
      setMessage(`Please wait ${result.cooldownSeconds}s before requesting another code.`);
    } else {
      setMessage("We couldn't send a new code. Please try again.");
    }
  }

  const resendLabel =
    cooldown > 0 ? `Resend code in ${cooldown}s` : needsNewCode ? "Send a new code" : "Didn't get the code? Resend";

  return (
    <div className="mt-6 space-y-4">
      <p className="text-sm text-neutral-700">
        Pay on delivery. We emailed you a 6-digit code — enter it below to confirm your order.
      </p>

      <form onSubmit={handleConfirm} className="space-y-4">
        <input
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          aria-label="Confirmation code"
          value={code}
          disabled={locked || isBusy}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          placeholder="000000"
          className="w-full border border-neutral-300 px-3 py-3 text-center text-lg tracking-[0.3em] outline-none focus:border-neutral-900 disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={code.length !== 6 || locked || isBusy}
          className="w-full bg-neutral-900 px-6 py-4 text-xs font-semibold uppercase tracking-[0.1em] text-white disabled:opacity-60"
        >
          {isBusy ? "Checking…" : "Confirm order"}
        </button>
      </form>

      {message && (
        <p className="border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm text-neutral-700">{message}</p>
      )}

      <button
        type="button"
        onClick={handleResend}
        disabled={cooldown > 0 || isBusy}
        className={
          needsNewCode
            ? "w-full border border-neutral-900 px-6 py-4 text-xs font-semibold uppercase tracking-[0.1em] hover:bg-neutral-900 hover:text-white disabled:opacity-40"
            : "text-xs text-neutral-500 underline hover:text-black disabled:opacity-40"
        }
      >
        {resendLabel}
      </button>
    </div>
  );
}
