import { apiFetch, ApiError } from "./http";
import type { CreateSellerSubmissionResponseApi, SellerSubmissionStatusApi } from "@/types/api/seller";
import type { CreateSellerSubmissionVM, SellerSubmissionStatusVM, SellerSubmissionCondition } from "@/types/view/seller";

// "Vender o seu item" — public, no account needed
// (GUIA-FRONTEND-LOJA-SELLER-SUBMISSIONS-2026-10-11.md). Mirrors the guest
// cart/order services: errors are NOT swallowed here, the form needs the
// ApiError to show per-field messages.

export interface SellerSubmissionInput {
  sellerName: string;
  sellerEmail: string;
  /** E.164, e.g. "+13055551234" — react-phone-number-input already outputs this. */
  sellerPhone: string;
  categoryId: string;
  brand: string;
  modelName: string;
  size: string;
  condition: SellerSubmissionCondition;
  originalBox?: boolean;
  /** Required `true` — the API rejects with 400 if this is `false` or omitted
   * (GUIA-FRONTEND-LOJA-TERMOS-ACEITACAO-2026-10-11.md). The caller only
   * reaches this function once the checkbox is checked, so it's never false
   * here in practice, but the field is still sent explicitly every time. */
  termsAccepted: true;
  askingPrice: number;
  additionalDetails?: string;
  spreadsheetLink?: string;
  /** 1-10 images, 25MB each — validated for real by the backend regardless of client-side checks. */
  files: File[];
}

export async function createSellerSubmission(input: SellerSubmissionInput): Promise<CreateSellerSubmissionVM> {
  const form = new FormData();
  form.set("sellerName", input.sellerName);
  form.set("sellerEmail", input.sellerEmail);
  form.set("sellerPhone", input.sellerPhone);
  form.set("categoryId", input.categoryId);
  form.set("brand", input.brand);
  form.set("modelName", input.modelName);
  form.set("size", input.size);
  form.set("condition", input.condition);
  if (input.originalBox !== undefined) form.set("originalBox", String(input.originalBox));
  form.set("termsAccepted", "true");
  // Not on the reference screens (guide §"quantity") — always 1, no field for it.
  form.set("quantity", "1");
  form.set("askingPrice", String(input.askingPrice));
  if (input.additionalDetails) form.set("additionalDetails", input.additionalDetails);
  if (input.spreadsheetLink) form.set("spreadsheetLink", input.spreadsheetLink);
  for (const file of input.files) form.append("files", file);

  const api = await apiFetch<CreateSellerSubmissionResponseApi>("/seller/submissions", {
    method: "POST",
    body: form,
    revalidate: false,
  });
  return { id: api.id, guestToken: api.guestToken };
}

function toStatusVM(api: SellerSubmissionStatusApi): SellerSubmissionStatusVM {
  return {
    id: api.id,
    status: api.status,
    rejectionReason: api.rejectionReason,
    brand: api.brand,
    modelName: api.modelName,
    createdAt: api.createdAt,
  };
}

// 404 on a wrong/missing token is deliberate (guide: "não revela se a
// submissão existe") — treated as "not found", not an error banner.
export async function getSellerSubmissionStatus(
  id: string,
  token: string
): Promise<SellerSubmissionStatusVM | null> {
  try {
    const api = await apiFetch<SellerSubmissionStatusApi>(
      `/seller/submissions/${id}?token=${encodeURIComponent(token)}`,
      { revalidate: false }
    );
    return toStatusVM(api);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}
