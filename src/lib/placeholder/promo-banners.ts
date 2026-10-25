// PLACEHOLDER: substituir por um endpoint de banners da home (ainda não existe)
// Static artwork in public/home/promo/ — the text is baked into each image,
// so `title` is only the alt/aria label. href null = no page yet (the banner
// renders without a link instead of pointing at a 404).
export interface PromoBannerItem {
  title: string;
  imageUrl: string;
  href: string | null;
}

export const PROMO_BANNERS_PLACEHOLDER: PromoBannerItem[] = [
  { title: "Moda Africana Masculina", imageUrl: "/home/promo/moda-africana-masculina.webp", href: "/c/moda-africana-masculina" },
  { title: "Moda Africana Feminina", imageUrl: "/home/promo/moda-africana-feminina.webp", href: "/c/moda-africana-feminina" },
  // No /envio-rapido page exists yet.
  { title: "Envio Rápido", imageUrl: "/home/promo/envio-rapido.webp", href: null },
  { title: "Ofertas Imperdíveis", imageUrl: "/home/promo/ofertas-imperdiveis.webp", href: "/ofertas" },
];
