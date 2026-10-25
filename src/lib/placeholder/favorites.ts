// PLACEHOLDER: substituir por um FavoritesProvider ligado a GET /customers/me/favorites
// (endpoint ainda não existe). Kept as a hook so the header's Favoritos
// block already consumes it the way it will consume the real provider —
// integrating means swapping this body for useContext(FavoritesContext).
export function useFavoritesCount(): number {
  return 0;
}

// PLACEHOLDER: no favorites page exists yet; points at the account area until
// the wishlist feature (and its route) is built.
export const FAVORITES_HREF = "/account";
