import type { MainNavConfigApi, MainNavLinkApi } from "@/types/api/main-nav";
import type { NavigationMenuResponseApi } from "@/types/api/navigation";
import { MAIN_NAV_PLACEHOLDER } from "@/lib/placeholder/main-nav";

// PLACEHOLDER: substituir por GET /navigation/main-links
// Same signature the real service will have — integrating means replacing
// this body with apiFetch<MainNavConfigApi>(...) (with a safe fallback, like
// getMenu), without touching CategoryBar or Header.
export async function getMainNav(): Promise<MainNavConfigApi> {
  return MAIN_NAV_PLACEHOLDER;
}

// PLACEHOLDER (same as above — goes away with GET /navigation/main-links):
// GET /navigation/menu entries that also get a shortcut in the nav row, right
// after "Ofertas" (GUIA_FRONTEND_CONDICAO_E_FARDO.md §3,
// GUIA_FRONTEND_MODA_AFRICANA.md §1), in the menu's own order. Only the choice of
// entry lives here — name and link come from the menu response, and the
// shortcut disappears on its own if the API stops sending the entry.
const MENU_SHORTCUT_SLUGS = ["fardo", "moda-africana"];
const SHORTCUTS_AFTER_HREF = "/ofertas";

export function withMenuShortcuts(mainNav: MainNavConfigApi, menu: NavigationMenuResponseApi): MainNavConfigApi {
  const shortcuts: MainNavLinkApi[] = menu.items
    .filter((item) => MENU_SHORTCUT_SLUGS.includes(item.slug))
    .map((item) => ({ label: item.name, href: item.href ?? `/c/${item.slug}`, badge: null }));
  if (shortcuts.length === 0) return mainNav;

  const anchor = mainNav.links.findIndex((link) => link.href === SHORTCUTS_AFTER_HREF);
  const at = anchor === -1 ? mainNav.links.length : anchor + 1;
  return { ...mainNav, links: [...mainNav.links.slice(0, at), ...shortcuts, ...mainNav.links.slice(at)] };
}
