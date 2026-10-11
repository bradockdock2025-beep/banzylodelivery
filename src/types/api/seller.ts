// Shape of /seller/submissions (GUIA-FRONTEND-LOJA-SELLER-SUBMISSIONS-2026-10-11.md).
// No login — a seller submission is identified by id + guestToken, same pattern
// as the guest cart/order token, never a customer Bearer token.

export type SellerSubmissionCondition = "new" | "like_new" | "used_good" | "used_fair";

// POST /seller/submissions response — HTTP 201.
export interface CreateSellerSubmissionResponseApi {
  id: string;
  guestToken: string;
}

// GET /seller/submissions/:id?token= response — "mesmo formato de dados da
// submissão + status + rejectionReason". The guide doesn't enumerate every
// echoed field, so only what the status page actually renders is typed here;
// everything else on the wire is ignored, not assumed absent.
export interface SellerSubmissionStatusApi {
  id: string;
  status: "pending_review" | "approved" | "rejected";
  rejectionReason: string | null;
  brand: string;
  modelName: string;
  categoryId: string;
  createdAt: string;
}
