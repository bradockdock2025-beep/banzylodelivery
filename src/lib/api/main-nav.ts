import type { MainNavConfigApi, MainNavLinkApi } from "@/types/api/main-nav";
import type { NavigationMenuResponseApi } from "@/types/api/navigation";
import { MAIN_NAV_PLACEHOLDER } from "@/lib/placeholder/main-nav";
import { getSiteConfig } from "./site-config";

// Links come from `header.mainLinks` of GET /site/config (only the visible
// ones, already sorted). The region isn't part of the API and stays local
// (GUIA_FRONTEND_LOJA_BANNERS_E_CONFIG_SITE.md §2.4).
export async function getMainNav(): Promise<MainNavConfigApi> {
  const config = await getSiteConfig();
  return { links: config.header.mainLinks, region: MAIN_NAV_PLACEHOLDER.region };
}

// Kept on the front by the guide (§2.4): GET /navigation/menu entries that also get a shortcut in the nav row, right
// after "Ofertas" (GUIA_FRONTEND_CONDICAO_E_FARDO.md §3,
// GUIA_FRONTEND_MODA_AFRICANA.md §1), in the menu's own order. Only the choice of
// entry lives here — name and link come from the menu response, and the
// shortcut disappears on its own if the API stops sending the entry.
const MENU_SHORTCUT_SLUGS = ["fardo", "moda-africana"];
const SHORTCUTS_AFTER_HREF = "/ofertas";

export function withMenuShortcuts(mainNav: MainNavConfigApi, menu: NavigationMenuResponseApi): MainNavConfigApi {
  const shortcuts: MainNavLinkApi[] = menu.items
    .filter((item) => MENU_SHORTCUT_SLUGS.includes(item.slug))
    .map((item) => ({ id: `menu-${item.slug}`, label: item.name, href: item.href ?? `/c/${item.slug}`, badge: null }));
  if (shortcuts.length === 0) return mainNav;

  const anchor = mainNav.links.findIndex((link) => link.href === SHORTCUTS_AFTER_HREF);
  const at = anchor === -1 ? mainNav.links.length : anchor + 1;
  return { ...mainNav, links: [...mainNav.links.slice(0, at), ...shortcuts, ...mainNav.links.slice(at)] };
}
