import type { TrustBarItemApi } from "@/types/api/trust-bar";
import { TRUST_BAR_PLACEHOLDER } from "@/lib/placeholder/trust-bar";

// PLACEHOLDER: substituir por GET /homepage/trust-bar
// Same signature the real service will have — integrating means replacing
// this body with apiFetch<TrustBarItemApi[]>(...) (falling back to [] on
// error), without touching TrustBar or the home page.
export async function getTrustBar(): Promise<TrustBarItemApi[]> {
  return TRUST_BAR_PLACEHOLDER;
}
