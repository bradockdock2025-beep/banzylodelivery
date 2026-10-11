"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { getSellerSubmissionStatus } from "@/lib/api/seller";
import { Spinner } from "@/components/ui/spinner";
import type { SellerSubmissionStatusVM } from "@/types/view/seller";

// Optional "track my submission" screen (guide §"Tela de acompanhar"). The
// token is the only access key (no login) — a wrong/missing one gets a 404
// from the API on purpose, not distinguishable from "doesn't exist".
// Same useSearchParams()-needs-a-Suspense-boundary requirement as the
// checkout confirmation page — without it `next build` fails prerendering.

const STATUS_COPY: Record<SellerSubmissionStatusVM["status"], string> = {
  pending_review: "We're reviewing your submission.",
  approved: "Your item was approved!",
  rejected: "This submission wasn't approved.",
};

export default function SellerSubmissionStatusPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
          <Spinner className="mx-auto h-5 w-5 text-neutral-400" />
        </div>
      }
    >
      <SellerSubmissionStatusBody />
    </Suspense>
  );
}

function SellerSubmissionStatusBody() {
  const params = useParams<{ submissionId: string }>();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [submission, setSubmission] = useState<SellerSubmissionStatusVM | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    getSellerSubmissionStatus(params.submissionId, token)
      .then((fresh) => {
        if (cancelled) return;
        if (!fresh) {
          setNotFound(true);
          return;
        }
        setSubmission(fresh);
      })
      .catch(() => {
        if (!cancelled) setError("We couldn't load this submission.");
      });

    return () => {
      cancelled = true;
    };
  }, [params.submissionId, token]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
      {!token && <p className="text-red-600">Missing tracking link — this link looks incomplete.</p>}
      {token && notFound && (
        <p className="text-neutral-600">
          We couldn&apos;t find that submission — double-check the link we emailed you.
        </p>
      )}
      {token && error && <p className="text-red-600">{error}</p>}
      {token && !submission && !notFound && !error && (
        <p className="flex items-center justify-center gap-2 text-neutral-500">
          <Spinner className="h-4 w-4" /> Loading your submission…
        </p>
      )}

      {submission && (
        <>
          <h1 className="text-2xl font-semibold text-neutral-900">{STATUS_COPY[submission.status]}</h1>
          <p className="mt-2 text-neutral-500">
            {submission.brand} — {submission.modelName}
          </p>
          {submission.status === "rejected" && submission.rejectionReason && (
            <p className="mt-4 border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {submission.rejectionReason}
            </p>
          )}
          {submission.status === "approved" && (
            <p className="mt-4 text-sm text-neutral-600">
              We emailed you a link to the live listing.
            </p>
          )}
        </>
      )}

      <Link
        href="/sell"
        className="mt-10 inline-block border border-neutral-900 px-6 py-3 text-xs font-semibold uppercase tracking-[0.1em] hover:bg-neutral-900 hover:text-white"
      >
        Sell another item
      </Link>
    </div>
  );
}
