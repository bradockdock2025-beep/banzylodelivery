// The single product shape UI components (HomeProductCard/HomeProductGrid)
// consume. Each API service adapts its own raw shape into this — components
// never import a src/types/api/* type directly.
export interface ProductCardVM {
  id: string;
  /** null when the source endpoint doesn't provide a slug (see brand-carousels.ts) — card renders without a link. */
  slug: string | null;
  name: string;
  /** null when the source endpoint doesn't expand brand (see new-arrivals.ts) — brand line is omitted, never guessed. */
  brandName: string | null;
  imageUrl: string | null;
  secondaryImageUrl?: string | null;
  /** Card hover gallery, imageUrl first. Adapters without it fall back to
   * [imageUrl, secondaryImageUrl] in the card. */
  images?: string[];
  priceFrom: number;
  /** Previous price, shown struck through next to priceFrom. null/absent =
   * no discount (or the source endpoint doesn't send it) — line is omitted. */
  compareAtPrice?: number | null;
  /** Shows the "Frete grátis" line. false/absent = line omitted. */
  freeShipping?: boolean;
  /** average 0–5 + number of reviews. null/absent or count 0 = row omitted. */
  rating?: { average: number; count: number } | null;
  /** "-71%" badge next to the previous price; 0/absent = no badge. */
  discountPercent?: number;
  /** undefined = unknown (endpoint doesn't send it) — never treated as sold out. */
  stockAvailable?: number;
  lowStock?: boolean;
  soldCount?: number;
  variantCount?: number;
  defaultVariantId?: string | null;
  deal?: { campaign: string; endsAt: string | null } | null;
  isNew?: boolean;
  /** null/absent = the source endpoint doesn't send it — no badge. */
  condition?: ProductConditionVM | null;
  /** Novidades part; only "soon" shows a badge (Em breve + date). null/absent = none. */
  novelty?: "launch" | "trend" | "soon" | null;
  /** ISO arrival date shown next to "Em breve" — filled from
   * GET /catalog/release-calendar (lib/api/novidades.ts), null = unknown. */
  noveltyDate?: string | null;
}

export interface ProductConditionVM {
  /** "Novo" / "Usado" / "Fardo" — shown as-is next to the price. */
  badge: string;
  isUsed: boolean;
  /** "Bom estado"… only on used items; shown on the PDP as "Estado: …". */
  grade: string | null;
}
