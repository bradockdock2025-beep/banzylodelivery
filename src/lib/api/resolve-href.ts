// The backend's homepage content (tiles, hero CTA) links using its own
// scheme (e.g. "/products?categoryId=<uuid>" or bare "/sneakers"), which
// doesn't match this app's actual routes (/collections/[handle], slug-based).
// Per PLANO-INTEGRACAO-HOMEPAGE.md §5.2/§5.6: use the API only as a content
// source, never trust a tile's href as a navigation target — resolve
// against our own known local collection slugs instead. Hero slides are the
// exception: their ctaHref is set per slide in the admin and is followed
// (resolveAdminHref below) — same for the home layout blocks' links.
const LOCAL_COLLECTION_SLUGS = new Set(["sneakers", "apparel", "accessories"]);

/** Maps a known category slug or display name to this app's local /collections/<slug> route, or null if unrecognized. */
export function resolveCollectionHref(slugOrName: string): string | null {
  const key = slugOrName.trim().toLowerCase();
  return LOCAL_COLLECTION_SLUGS.has(key) ? `/collections/${key}` : null;
}

// The admin saves links as full URLs of the deployed store
// (e.g. "https://banzylo-frontend.vercel.app/c/womens-clothing"). Those are
// reduced to their path so they navigate inside the app on any host
// (localhost included).
const STORE_HOSTS = new Set(["banzylo-frontend.vercel.app"]);

/** A link set in the admin (hero slide, home block): own-store URL → its path,
 * relative path → as is, other URL → external, empty → null (no link). */
export function resolveAdminHref(apiHref: string | null | undefined): string | null {
  const href = apiHref?.trim();
  if (!href) return null;
  if (href.startsWith("/")) return href;
  try {
    const url = new URL(href);
    if (STORE_HOSTS.has(url.host)) return `${url.pathname}${url.search}${url.hash}`;
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    // No scheme and no leading slash, e.g. "ofertas".
    return `/${href}`;
  }
}
