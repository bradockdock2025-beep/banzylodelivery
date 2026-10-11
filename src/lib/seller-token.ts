// A seller submission has no account behind it — `guestToken` is the only
// way to check its status later (GUIA-FRONTEND-LOJA-SELLER-SUBMISSIONS-
// 2026-10-11.md: "se perderem o token, não há como recuperar o acesso").
// Same localStorage-guarding pattern as cart-token.ts. Stored as a small
// list (not a single value) so a seller who submits more than one item can
// still find each one later.

const KEY = "hyp:seller-submissions";
const MAX_STORED = 20;

export interface StoredSellerSubmission {
  id: string;
  guestToken: string;
  createdAt: string;
}

export function readSellerSubmissions(): StoredSellerSubmission[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addSellerSubmission(entry: { id: string; guestToken: string }): void {
  try {
    const existing = readSellerSubmissions().filter((s) => s.id !== entry.id);
    const next = [{ ...entry, createdAt: new Date().toISOString() }, ...existing].slice(0, MAX_STORED);
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // storage unavailable — the submission still succeeded, just not trackable later
  }
}
