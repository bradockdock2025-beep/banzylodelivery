import type { Metadata } from "next";
import { cookies } from "next/headers";
import OfertasPageBody from "@/components/offers/OfertasPageBody";
import { getCatalogFiltersV2 } from "@/lib/api/catalog-v2";
import { getProducts } from "@/lib/api/catalog";
import { getSuperOfertasCampaign, superOfertasParams } from "@/lib/api/super-ofertas";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale } from "@/lib/locale";
import type { RawSearchParams } from "@/lib/catalog-query";

export const metadata: Metadata = {
  title: "SuperOfertas | Banzylo",
  description: "Ofertas por tempo limitado na Banzylo.",
};

const LIMIT = 24;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

// SuperOfertas section page (GUIA_FRONTEND_SUPER_OFERTAS.md §6): band +
// category pills + search + grid of every product in the campaign. URL state
// is ?categoria=<category slug>&q=<search>, read once here so reloads and
// shared links rebuild the same view; from then on OfertasPageBody owns it.
export default async function OfertasPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const raw = await searchParams;
  const cookieStore = await cookies();
  const localeCookie = cookieStore.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(localeCookie) ? localeCookie : DEFAULT_LOCALE;

  const campaign = await getSuperOfertasCampaign(locale);
  if (!campaign) return <OfertasPageBody campaign={null} locale={locale} categories={[]} total={0} initial={null} />;

  // Pills come from the unfiltered scope so they never change while the
  // shopper filters; the "categoria" slug is resolved to the id /products needs.
  const filters = await getCatalogFiltersV2(superOfertasParams(locale, { page: 1, limit: 1 }));
  const categories = [...(filters?.categories ?? [])]
    .filter((c) => c.count > 0)
    .sort((a, b) => b.count - a.count)
    .map((c) => ({ id: c.id, slug: c.slug, name: c.name, count: c.count }));

  const categorySlug = first(raw.categoria);
  const category = categories.find((c) => c.slug === categorySlug) ?? null;
  const q = first(raw.q);

  const productsRes = await getProducts(
    superOfertasParams(locale, { page: 1, limit: LIMIT, categoryId: category?.id ?? "", search: q || undefined })
  );

  return (
    <OfertasPageBody
      campaign={campaign}
      locale={locale}
      categories={categories}
      total={filters?.total ?? campaign.scope.productCount}
      initial={{ categoryId: category?.id ?? "", q, products: productsRes.items, meta: productsRes.meta }}
    />
  );
}
