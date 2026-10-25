// Shape of GET /navigation/super-ofertas — confirmed live 2026-10-24
// (STACKZ/stockzy-ecommerce-api/GUIA_FRONTEND_SUPER_OFERTAS.md §2.1). Same
// endpoint as a menu node (types/api/navigation.ts), but a campaign has no
// category scope and adds maxDiscountPercent/startsAt/endsAt, so it gets
// its own narrow type with only what the band and page use.
export interface SuperOfertasCampaignApi {
  slug: string;
  name: string;
  banner: { title: string; description: string | null };
  scope: { productCount: number };
  maxDiscountPercent: number;
  startsAt: string | null;
  endsAt: string | null;
}
