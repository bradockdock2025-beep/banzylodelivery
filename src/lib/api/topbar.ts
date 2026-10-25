import type { TopBarConfigApi } from "@/types/api/topbar";
import { TOP_BAR_PLACEHOLDER } from "@/lib/placeholder/topbar";

// PLACEHOLDER: substituir por GET /homepage/top-bar
// Same signature the real service will have — integrating means replacing
// this body with apiFetch<TopBarConfigApi>("/homepage/top-bar", { revalidate })
// (with a safe fallback, like getMenu), without touching TopBar or Header.
export async function getTopBar(): Promise<TopBarConfigApi> {
  return TOP_BAR_PLACEHOLDER;
}
