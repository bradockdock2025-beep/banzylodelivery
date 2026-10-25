import type { MainNavConfigApi } from "@/types/api/main-nav";
import { MAIN_NAV_PLACEHOLDER } from "@/lib/placeholder/main-nav";

// PLACEHOLDER: substituir por GET /navigation/main-links
// Same signature the real service will have — integrating means replacing
// this body with apiFetch<MainNavConfigApi>(...) (with a safe fallback, like
// getMenu), without touching CategoryBar or Header.
export async function getMainNav(): Promise<MainNavConfigApi> {
  return MAIN_NAV_PLACEHOLDER;
}
