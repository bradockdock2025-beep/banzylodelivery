"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import PhoneInput, { isValidPhoneNumber, type Country } from "react-phone-number-input";
import "react-phone-number-input/style.css";
import { X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createSellerSubmission } from "@/lib/api/seller";
import { addSellerSubmission } from "@/lib/seller-token";
import { ApiError } from "@/lib/api/http";
import type { SellerSubmissionCondition } from "@/types/view/seller";

// "Vender o seu item" — GUIA-FRONTEND-LOJA-SELLER-SUBMISSIONS-2026-10-11.md.
// Two steps, no account: step 1 (who you are) -> step 2 (the item + photos),
// both posted together as one multipart request on step 2's submit — the
// guide's `POST /seller/submissions` has no separate "step 1 saved" call.
// `quantity` is sent fixed at 1 (lib/api/seller.ts) — it was never on the
// reference screens, so no field for it here either.

const DEFAULT_COUNTRY: Country = "AO";
const MAX_FILES = 10;
// 25MB (raised from 15MB on 2026-10-11 — real phone photos routinely went
// over 15MB and hit a raw 413, no friendly error).
const MAX_FILE_BYTES = 25 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

const CONDITION_OPTIONS: { value: SellerSubmissionCondition; label: string }[] = [
  { value: "new", label: "New" },
  { value: "like_new", label: "Like New" },
  { value: "used_good", label: "Used – Good" },
  { value: "used_fair", label: "Used – Fair" },
];

const LABEL = "block text-xs font-semibold uppercase tracking-wide text-neutral-500";
const FIELD =
  "mt-2 h-10 w-full rounded-none border border-neutral-300 px-3 text-sm outline-none focus:border-neutral-900";
const TEXTAREA =
  "mt-2 w-full rounded-none border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900";

interface CategoryOption {
  id: string;
  label: string;
}

type Step = "contact" | "details" | "done";

interface ContactState {
  fullName: string;
  email: string;
  phone: string | undefined;
}

export default function SellForm({ categoryOptions }: { categoryOptions: CategoryOption[] }) {
  const [step, setStep] = useState<Step>("contact");
  const [contact, setContact] = useState<ContactState>({ fullName: "", email: "", phone: undefined });
  const [contactError, setContactError] = useState<string | null>(null);

  const [categoryId, setCategoryId] = useState("");
  const [brand, setBrand] = useState("");
  const [modelName, setModelName] = useState("");
  const [size, setSize] = useState("");
  const [condition, setCondition] = useState<SellerSubmissionCondition | "">("");
  const [originalBox, setOriginalBox] = useState<boolean | undefined>(undefined);
  const [askingPrice, setAskingPrice] = useState("");
  const [additionalDetails, setAdditionalDetails] = useState("");
  const [spreadsheetLink, setSpreadsheetLink] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<{ id: string; guestToken: string } | null>(null);

  // Thumbnails from object URLs — revoked on change/unmount so they don't leak.
  const previews = useObjectUrls(files);

  function handleContactSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!contact.phone || !isValidPhoneNumber(contact.phone)) {
      setContactError("Enter a valid phone number for the selected country.");
      return;
    }
    setContactError(null);
    setStep("details");
  }

  function handleFilesChosen(chosen: FileList | null) {
    if (!chosen) return;
    const incoming = Array.from(chosen);
    const accepted: File[] = [];
    let error: string | null = null;

    for (const file of incoming) {
      if (!ACCEPTED_TYPES.includes(file.type)) {
        error = `"${file.name}" isn't a JPEG, PNG, WebP or GIF.`;
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        error = `"${file.name}" is over 25MB.`;
        continue;
      }
      accepted.push(file);
    }

    const next = [...files, ...accepted];
    if (next.length > MAX_FILES) {
      error = `Only ${MAX_FILES} photos max — the rest weren't added.`;
    }
    setFiles(next.slice(0, MAX_FILES));
    setFileError(error);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setFileError(null);
  }

  async function handleDetailsSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (files.length === 0) {
      setFileError("Add at least one photo of the item.");
      return;
    }
    if (!condition) return; // required <select>, button stays disabled until chosen
    if (!termsAccepted) return; // required checkbox, button stays disabled until checked

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const created = await createSellerSubmission({
        sellerName: contact.fullName,
        sellerEmail: contact.email,
        sellerPhone: contact.phone!,
        categoryId,
        brand,
        modelName,
        size,
        condition,
        originalBox,
        termsAccepted: true,
        askingPrice: Number(askingPrice),
        additionalDetails: additionalDetails || undefined,
        spreadsheetLink: spreadsheetLink || undefined,
        files,
      });
      addSellerSubmission(created);
      setResult(created);
      setStep("done");
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (step === "done" && result) {
    return (
      <div className="mt-10 border border-neutral-200 p-8 text-center">
        <h2 className="text-xl font-semibold text-neutral-900">Thanks — we got it!</h2>
        <p className="mt-2 text-sm text-neutral-600">
          We&apos;ll review your item and email you at <span className="text-neutral-900">{contact.email}</span>{" "}
          with our decision.
        </p>
        <Link
          href={`/sell/status/${result.id}?token=${result.guestToken}`}
          className="mt-6 inline-block border border-neutral-900 px-6 py-3 text-xs font-semibold uppercase tracking-[0.1em] hover:bg-neutral-900 hover:text-white"
        >
          Track this submission
        </Link>
      </div>
    );
  }

  return (
    <>
      <ol className="mt-8 flex items-center gap-2 text-sm">
        <li className={step === "contact" ? "font-semibold text-neutral-900" : "text-neutral-400"}>
          1 — Let&apos;s Get Started
        </li>
        <li className="text-neutral-300">›</li>
        <li className={step === "details" ? "font-semibold text-neutral-900" : "text-neutral-400"}>
          2 — Product Details
        </li>
      </ol>

      {step === "contact" && (
        <form onSubmit={handleContactSubmit} className="mt-6 space-y-6">
          <div>
            <label className={LABEL} htmlFor="seller-name">
              Full Name
            </label>
            <input
              id="seller-name"
              required
              value={contact.fullName}
              onChange={(e) => setContact((c) => ({ ...c, fullName: e.target.value }))}
              className={FIELD}
            />
          </div>
          <div>
            <label className={LABEL} htmlFor="seller-email">
              Email
            </label>
            <input
              id="seller-email"
              type="email"
              required
              value={contact.email}
              onChange={(e) => setContact((c) => ({ ...c, email: e.target.value }))}
              className={FIELD}
            />
            <p className="mt-1 text-xs text-neutral-400">We&apos;ll send our decision here.</p>
          </div>
          <div>
            <label className={LABEL} htmlFor="seller-phone">
              Phone Number
            </label>
            <PhoneInput
              id="seller-phone"
              international
              defaultCountry={DEFAULT_COUNTRY}
              value={contact.phone}
              onChange={(v) => {
                setContact((c) => ({ ...c, phone: v }));
                setContactError(null);
              }}
              className="seller-phone-input mt-2"
            />
            {contactError && <p className="mt-1 text-xs text-red-600">{contactError}</p>}
          </div>
          <button
            type="submit"
            className="w-full bg-neutral-900 px-6 py-4 text-xs font-semibold uppercase tracking-[0.1em] text-white hover:bg-neutral-800"
          >
            Next
          </button>
        </form>
      )}

      {step === "details" && (
        <form onSubmit={handleDetailsSubmit} className="mt-6 space-y-6">
          <button
            type="button"
            onClick={() => setStep("contact")}
            className="text-xs text-neutral-500 underline hover:text-black"
          >
            ‹ Back
          </button>

          <div>
            <label className={LABEL}>Category</label>
            <Select
              value={categoryId}
              onValueChange={(v) => setCategoryId(v ?? "")}
              items={categoryOptions.map((c) => ({ value: c.id, label: c.label }))}
            >
              <SelectTrigger className={FIELD}>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {categoryOptions.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label className={LABEL} htmlFor="seller-brand">
                Brand
              </label>
              <input id="seller-brand" required value={brand} onChange={(e) => setBrand(e.target.value)} className={FIELD} />
            </div>
            <div>
              <label className={LABEL} htmlFor="seller-model">
                Model / Design Name
              </label>
              <input
                id="seller-model"
                required
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                className={FIELD}
              />
            </div>
            <div>
              <label className={LABEL} htmlFor="seller-size">
                Size
              </label>
              <input id="seller-size" required value={size} onChange={(e) => setSize(e.target.value)} className={FIELD} />
            </div>
            <div>
              <label className={LABEL}>Condition</label>
              <Select
                value={condition}
                onValueChange={(v) => setCondition((v as SellerSubmissionCondition | null) ?? "")}
                items={CONDITION_OPTIONS}
              >
                <SelectTrigger className={FIELD}>
                  <SelectValue placeholder="Select…" />
                </SelectTrigger>
                <SelectContent>
                  {CONDITION_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <label className={LABEL}>Original Box (optional)</label>
            <div className="mt-2 flex gap-2">
              {([true, false] as const).map((v) => (
                <button
                  key={String(v)}
                  type="button"
                  onClick={() => setOriginalBox(originalBox === v ? undefined : v)}
                  aria-pressed={originalBox === v}
                  className={`h-10 flex-1 border text-sm ${
                    originalBox === v ? "border-neutral-900 bg-neutral-900 text-white" : "border-neutral-300 text-neutral-700"
                  }`}
                >
                  {v ? "Yes" : "No"}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className={LABEL} htmlFor="seller-price">
              Asking Price (USD)
            </label>
            <input
              id="seller-price"
              type="number"
              min={0}
              step="0.01"
              required
              value={askingPrice}
              onChange={(e) => setAskingPrice(e.target.value)}
              className={FIELD}
            />
          </div>

          <div>
            <label className={LABEL} htmlFor="seller-details">
              Additional Details (optional)
            </label>
            <textarea
              id="seller-details"
              rows={4}
              value={additionalDetails}
              onChange={(e) => setAdditionalDetails(e.target.value)}
              className={TEXTAREA}
            />
          </div>

          <div>
            <label className={LABEL} htmlFor="seller-spreadsheet">
              Link to Spreadsheet (optional)
            </label>
            <input
              id="seller-spreadsheet"
              type="url"
              placeholder="https://…"
              value={spreadsheetLink}
              onChange={(e) => setSpreadsheetLink(e.target.value)}
              className={FIELD}
            />
          </div>

          <div>
            <label className={LABEL}>Pictures</label>
            <p className="mt-1 text-xs text-neutral-400">
              Up to {MAX_FILES} photos, 25MB each — JPEG, PNG, WebP or GIF.
            </p>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={ACCEPTED_TYPES.join(",")}
              onChange={(e) => handleFilesChosen(e.target.files)}
              className="hidden"
              id="seller-files"
            />
            <div className="mt-3 flex flex-wrap gap-3">
              {previews.map((src, i) => (
                <div key={src} className="relative h-20 w-20 shrink-0 overflow-hidden border border-neutral-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeFile(i)}
                    aria-label="Remove photo"
                    className="absolute right-0 top-0 bg-black/60 p-0.5 text-white hover:bg-black"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
              {files.length < MAX_FILES && (
                <label
                  htmlFor="seller-files"
                  className="flex h-20 w-20 shrink-0 cursor-pointer flex-col items-center justify-center border border-dashed border-neutral-300 text-center text-[0.65rem] text-neutral-500 hover:border-neutral-900 hover:text-neutral-900"
                >
                  + Add
                  <span>{files.length}/{MAX_FILES}</span>
                </label>
              )}
            </div>
            {fileError && <p className="mt-2 text-xs text-red-600">{fileError}</p>}
          </div>

          {/* Text is exact, not a paraphrase — it's reused verbatim in the
              seller's email receipt and internal record
              (GUIA-FRONTEND-LOJA-TERMOS-ACEITACAO-2026-10-11.md), so what
              they see here has to match what gets recorded. Do not translate
              or reword. */}
          <label className="flex items-start gap-3 text-sm text-neutral-700">
            <input
              type="checkbox"
              required
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-black"
            />
            Confirmo que sou o proprietário legítimo deste item, que a descrição fornecida é
            precisa, e que o item é autêntico.
          </label>

          {submitError && (
            <p className="border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{submitError}</p>
          )}

          <button
            type="submit"
            disabled={isSubmitting || !condition || !categoryId || !termsAccepted}
            className="w-full bg-neutral-900 px-6 py-4 text-xs font-semibold uppercase tracking-[0.1em] text-white hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Submitting…" : "Submit"}
          </button>
        </form>
      )}
    </>
  );
}

// Object URLs for the picked files' thumbnails. Created in useMemo (derived
// from `files`, not synced from an external system — no setState-in-effect
// needed); the effect's only job is revoking the previous batch on cleanup.
function useObjectUrls(files: File[]): string[] {
  const urls = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => {
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [urls]);
  return urls;
}
