// Shape of GET /navigation/menu and GET /navigation/:slug — catalog v2's
// dynamic menu, confirmed live 2026-10-18 against GUIDE-CATALOGO-V2/01 and /02.
// "kind" is informative only — the front treats every kind the same way
// (a clickable link), only the destination differs for "rule" shortcuts.
export type NavigationNodeKind = "category" | "rule" | "collection" | "link";

export interface NavigationEntryApi {
  slug: string;
  name: string;
  imageUrl: string | null;
}

export interface NavigationFeaturedBrandApi {
  id: string;
  slug: string;
  name: string;
  logoUrl: string | null;
}

// children[].children[] — max 3 levels total (top -> group -> subcategory),
// confirmed in 01_GUIA-MENU.md §"Campos".
export interface NavigationMenuChildApi {
  id: string;
  slug: string;
  name: string;
  kind: NavigationNodeKind;
  imageUrl: string | null;
  icon: string | null;
  children: NavigationMenuChildApi[];
}

export interface NavigationMenuItemApi {
  id: string;
  slug: string;
  name: string;
  kind: NavigationNodeKind;
  imageUrl: string | null;
  /** lucide icon name, kebab-case (e.g. "sport-shoe") — render with
   * <DynamicIcon name={icon} /> from "lucide-react/dynamic". null = no icon. */
  icon: string | null;
  /** Non-null = external/special link, use this instead of /c/<slug>. */
  href: string | null;
  /** Groups (and their nested subcategories) — the mega-menu's right panel blocks. */
  children: NavigationMenuChildApi[];
  /** Up to 7 — the mega-menu's "Recommended" block. */
  recommended: NavigationEntryApi[];
  /** The category page's top carousel (only populated on top-level items). */
  strip: NavigationEntryApi[];
  /** Up to 7 — the mega-menu's "Shop By Brand" block. */
  featuredBrands: NavigationFeaturedBrandApi[];
}

export interface NavigationMenuResponseApi {
  locale: string;
  /** Top-level categories, already in admin order. Entries with no products are hidden server-side. */
  items: NavigationMenuItemApi[];
}

export interface NavigationBreadcrumbEntryApi {
  slug: string;
  name: string;
}

// Flat, single level — unlike NavigationMenuChildApi this has no nested
// children of its own (confirmed live: /navigation/:slug's children[] entries
// carry no "children" key).
export interface NavigationNodeChildApi {
  slug: string;
  name: string;
  kind: NavigationNodeKind;
  imageUrl: string | null;
  href: string | null;
}

export interface NavigationNodeScopeApi {
  category: { id: string; slug: string; name: string };
  includeDescendants: boolean;
  /** Filters a shortcut/rule node already applies (e.g. { activity: ["running"] })
   * — never render these as removable, the backend already hides them from the sidebar. */
  fixedFilters: Record<string, unknown>;
  isCollection: boolean;
  productCount: number;
}

export interface NavigationNodeResponseApi {
  locale: string;
  id: string;
  slug: string;
  name: string;
  kind: NavigationNodeKind;
  href: string | null;
  imageUrl: string | null;
  icon: string | null;
  banner: { title: string; description: string | null };
  /** Path to this page, NOT including the page itself. Empty for a top-level category. */
  breadcrumb: NavigationBreadcrumbEntryApi[];
  children: NavigationNodeChildApi[];
  scope: NavigationNodeScopeApi;
  /** Seasonal collections only — null otherwise. */
  startsAt: string | null;
  endsAt: string | null;
}
