import type { SellerSubmissionCondition } from "@/types/api/seller";

export type { SellerSubmissionCondition };

export interface CreateSellerSubmissionVM {
  id: string;
  guestToken: string;
}

export interface SellerSubmissionStatusVM {
  id: string;
  status: "pending_review" | "approved" | "rejected";
  rejectionReason: string | null;
  brand: string;
  modelName: string;
  createdAt: string;
}
