"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { readSellerSubmissions } from "@/lib/seller-token";
import { Spinner } from "@/components/ui/spinner";

// Convenience entry point — "check my submission" with no id/token in the URL
// (e.g. a bookmark). Redirects to the most recent one this browser has saved
// (lib/seller-token.ts); there's no server-side list, so anything older than
// what's in localStorage simply isn't findable from here.
export default function SellerSubmissionsLatestRedirect() {
  const router = useRouter();
  const [hasNone, setHasNone] = useState(false);

  useEffect(() => {
    const [latest] = readSellerSubmissions();
    if (latest) {
      router.replace(`/sell/status/${latest.id}?token=${latest.guestToken}`);
    } else {
      // Deferred, not a synchronous setState-in-effect — same pattern used
      // elsewhere for a flip that genuinely has no external system to sync from.
      Promise.resolve().then(() => setHasNone(true));
    }
  }, [router]);

  if (!hasNone) {
    return (
      <div className="flex justify-center py-24">
        <Spinner className="h-5 w-5 text-neutral-400" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
      <p className="text-neutral-600">
        We don&apos;t have a submission saved on this browser — use the link we emailed you instead.
      </p>
      <Link
        href="/sell"
        className="mt-6 inline-block border border-neutral-900 px-6 py-3 text-xs font-semibold uppercase tracking-[0.1em] hover:bg-neutral-900 hover:text-white"
      >
        Sell an item
      </Link>
    </div>
  );
}
