"use client";

import { useEffect, useState } from "react";
import { Ticket, X } from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import { recordRefClick } from "@/lib/api/coupons";
import { getVisitorToken, writeRef } from "@/lib/ref-code";

// Partner link ?ref=CODIGO on any page (GUIA_FRONTEND_CUPOES.md §4): make
// sure a cart exists, record the click on it, keep the refCode for 30 days
// and tell the shopper the code is applied. The param is then dropped from
// the URL so a reload doesn't count a second click.
export default function RefLinkCapture() {
  const { ensureCartToken } = useCart();
  const [appliedCode, setAppliedCode] = useState<string | null>(null);

  useEffect(() => {
    const url = new URL(window.location.href);
    const ref = url.searchParams.get("ref")?.trim();
    if (!ref) return;

    url.searchParams.delete("ref");
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);

    let cancelled = false;
    (async () => {
      try {
        const cartToken = await ensureCartToken();
        const res = await recordRefClick(cartToken, ref, {
          visitorToken: getVisitorToken(),
          landingPath: url.pathname,
        });
        if (cancelled || !res.valid) return;
        writeRef(res.refCode, res.code);
        setAppliedCode(res.code);
      } catch {
        // Invalid/blocked link — the shop works the same without it.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [ensureCartToken]);

  useEffect(() => {
    if (!appliedCode) return;
    const id = window.setTimeout(() => setAppliedCode(null), 6000);
    return () => window.clearTimeout(id);
  }, [appliedCode]);

  if (!appliedCode) return null;

  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-4 z-[60] mx-auto flex max-w-sm items-center gap-3 rounded-[6px] bg-ink px-4 py-3 text-sm text-white shadow-lg sm:inset-x-auto sm:right-6"
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-ink">
        <Ticket className="h-4 w-4" strokeWidth={2} aria-hidden />
      </span>
      <p className="flex-1">
        Código <span className="font-bold text-brand">{appliedCode}</span> aplicado
      </p>
      <button type="button" onClick={() => setAppliedCode(null)} aria-label="Fechar" className="cursor-pointer p-1 text-white/70 hover:text-white">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
