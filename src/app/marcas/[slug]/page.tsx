import Link from "next/link";
import { cookies } from "next/headers";
import { getCatalogFiltersV2 } from "@/lib/api/catalog-v2";
import { getProducts } from "@/lib/api/catalog";
import { getBrandBanners } from "@/lib/api/brands";
import type { RawSearchParams } from "@/lib/catalog-query";
import { parseCategorySearchParams } from "@/lib/category-search-params";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale } from "@/lib/locale";
import CategoryPageBody from "@/components/category/CategoryPageBody";

const LIMIT = 24;

// /marcas/<slug> — a brand's products, the target of the "Marcas Originais"
// slider (GET /products?brand=<slug>, GUIA-FRONTEND-LOJA-MARCAS-ORIGINAIS).
// Same grid/filters/sort as the category pages, with the brand always applied.
export default async function BrandPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  const { slug: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug);
  const rawSearchParams = await searchParams;
  const cookieStore = await cookies();
  const localeCookie = cookieStore.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(localeCookie) ? localeCookie : DEFAULT_LOCALE;

  const initialState = { ...parseCategorySearchParams(rawSearchParams), brand: [] };
  const queryParams = {
    categoryId: initialState.categoryId,
    brand: [slug],
    facets: initialState.facets,
    minPrice: initialState.minPrice,
    maxPrice: initialState.maxPrice,
    belowRetail: initialState.belowRetail,
    sort: initialState.sort,
    locale,
    page: 1,
    limit: LIMIT,
  };

  const [filters, productsRes, brands] = await Promise.all([
    getCatalogFiltersV2(queryParams),
    getProducts(queryParams),
    getBrandBanners(locale),
  ]);
  // The brand's name comes from its banners (the only public brand data);
  // any other slug still works, titled from the slug.
  const name = brands.find((b) => b.brand.slug === slug)?.brand.name ?? slug.replace(/-/g, " ");

  return (
    <div className="pt-2">
      <CategoryPageBody
        nav=""
        locale={locale}
        initialFilters={filters}
        initialProducts={productsRes.items}
        initialMeta={productsRes.meta}
        initialState={initialState}
        basePath={`/marcas/${encodeURIComponent(slug)}`}
        fixedBrand={slug}
        emptyMessage="Ainda não há produtos desta marca. Volte em breve."
        header={<BrandHeader name={name} total={productsRes.meta.total} />}
      />
    </div>
  );
}

function BrandHeader({ name, total }: { name: string; total: number }) {
  return (
    <div className="min-w-0">
      <h1 className="font-serif text-4xl uppercase tracking-wide text-neutral-900">{name}</h1>
      <p className="mt-2 text-xs uppercase tracking-wide text-neutral-400">
        <Link href="/" className="hover:text-neutral-600">
          Home
        </Link>
        {` / Marcas / ${name} · ${total} produtos`}
      </p>
    </div>
  );
}
