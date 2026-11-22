// Partner link state (GUIA_FRONTEND_CUPOES.md §4): the refCode is kept for
// 30 days and sent on every checkout; the coupon `code` it gave is prefilled
// in the checkout's promo field. localStorage guarded like cart-token.ts.

const REF_KEY = "hyp:ref-code";
const VISITOR_KEY = "hyp:visitor-token";
const REF_TTL_MS = 30 * 24 * 60 * 60 * 1000;

interface StoredRef {
  refCode: string;
  code: string;
  savedAt: number;
}

export function readRef(): StoredRef | null {
  try {
    const raw = window.localStorage.getItem(REF_KEY);
    if (!raw) return null;
    const stored = JSON.parse(raw) as StoredRef;
    if (Date.now() - stored.savedAt > REF_TTL_MS) {
      window.localStorage.removeItem(REF_KEY);
      return null;
    }
    return stored;
  } catch {
    return null;
  }
}

export function writeRef(refCode: string, code: string): void {
  try {
    window.localStorage.setItem(REF_KEY, JSON.stringify({ refCode, code, savedAt: Date.now() }));
  } catch {
    // storage unavailable — the code still applies to this cart server-side
  }
}

/** Anonymous id for the visitor (no personal data), created once. */
export function getVisitorToken(): string {
  try {
    let token = window.localStorage.getItem(VISITOR_KEY);
    if (!token) {
      token = crypto.randomUUID();
      window.localStorage.setItem(VISITOR_KEY, token);
    }
    return token;
  } catch {
    return crypto.randomUUID();
  }
}
