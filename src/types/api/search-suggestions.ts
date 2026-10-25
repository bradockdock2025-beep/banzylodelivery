// Shape of GET /search/suggestions?q=:text — confirmed live 2026-10-18.
// Deliberately NOT ProductListItemApi (types/api/catalog.ts): `image` here is
// an { url, alt } object or null, not a bare URL string like the catalog
// grid's `image` field — a different shape for the same concept.
export interface SearchSuggestionItemApi {
  id: string;
  name: string;
  slug: string;
  image: { url: string; alt: string } | null;
  price: number;
  compareAtPrice: number | null;
}

export interface SearchSuggestionsResponseApi {
  data: SearchSuggestionItemApi[];
}
