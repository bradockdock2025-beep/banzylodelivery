import { cookies } from "next/headers";
import HeroCarousel from "@/components/home/HeroCarousel";
import CategorySlider from "@/components/home/CategorySlider";
import SuperOfertasSlider from "@/components/home/SuperOfertasSlider";
import TrustBar from "@/components/home/TrustBar";
import HomeProductsGrid from "@/components/home/HomeProductsGrid";
import PromoBanners from "@/components/home/PromoBanners";
import BestSellersSlider from "@/components/home/BestSellersSlider";
import BannerPairRow from "@/components/home/BannerPairRow";
import CollectionsPrefetch from "@/components/home/CollectionsPrefetch";
import { getHeroSlides } from "@/lib/api/homepage";
import { getHomeCategories } from "@/lib/api/home-categories";
import { getSuperOfertasCampaign, getSuperOfertasProducts } from "@/lib/api/super-ofertas";
import { getPromoBanners } from "@/lib/api/promo-banners";
import { getBrandBanners, toBrandCards } from "@/lib/api/brands";
import { getSiteConfig } from "@/lib/api/site-config";
import { getHomeLayout, type HomeBlock } from "@/lib/api/home-layout";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale } from "@/lib/locale";

// Only fetch the data of fixed blocks that the layout actually contains
// (GUIA_FRONTEND_LOJA_HOME_LAYOUT.md §1).
function when<T>(present: boolean, load: () => Promise<T>): Promise<T | null> {
  return present ? load() : Promise.resolve(null);
}

export default async function Home() {
  const cookieStore = await cookies();
  const localeCookie = cookieStore.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(localeCookie) ? localeCookie : DEFAULT_LOCALE;

  // The home is drawn in the admin's order: only visible blocks with content
  // come back, unknown types are already dropped, and a failed request falls
  // back to the fixed order.
  const blocks = await getHomeLayout(locale);
  const has = (type: HomeBlock["type"]) => blocks.some((block) => block.type === type);

  const [heroSlides, categories, superOfertas, superOfertasProducts, promoBanners, siteConfig, originalBrands] = await Promise.all([
    when(has("hero"), () => getHeroSlides()),
    when(has("categories"), () => getHomeCategories(locale)),
    when(has("superOfertas"), () => getSuperOfertasCampaign(locale)),
    when(has("superOfertas"), () => getSuperOfertasProducts(locale, { page: 1, limit: 12 })),
    when(has("promoBanners"), () => getPromoBanners()),
    // Same cached request the root layout already made (trust bar items).
    when(has("trustBar"), () => getSiteConfig()),
    when(has("originalBrands"), () => getBrandBanners(locale)),
  ]);

  // Each component already renders nothing when it has no content.
  function renderBlock(block: HomeBlock) {
    switch (block.type) {
      case "hero":
        return heroSlides && <HeroCarousel key={block.id} slides={heroSlides} />;
      case "trustBar":
        return siteConfig && <TrustBar key={block.id} items={siteConfig.home.trustBar} />;
      case "categories":
        return categories && <CategorySlider key={block.id} categories={categories} />;
      case "superOfertas":
        return (
          superOfertasProducts && (
            <SuperOfertasSlider key={block.id} campaign={superOfertas} products={superOfertasProducts.items} />
          )
        );
      case "promoBanners":
        return promoBanners && <PromoBanners key={block.id} banners={promoBanners} />;
      case "originalBrands":
        // Same cards as "Compre por categoria" (GUIA-FRONTEND-LOJA-MARCAS-ORIGINAIS).
        return (
          originalBrands && (
            <CategorySlider
              key={block.id}
              categories={toBrandCards(originalBrands)}
              title="Marcas Originais"
              sectionId="original-brands"
            />
          )
        );
      case "productsGrid":
        return <HomeProductsGrid key={block.id} />;
      case "bestSellers":
        return <BestSellersSlider key={block.id} id={block.id} title={block.title} href={block.href} products={block.products} />;
      case "bannerPair":
        return <BannerPairRow key={block.id} id={block.id} leftWidthPercent={block.leftWidthPercent} banners={block.banners} />;
    }
  }

  return (
    <div>
      <CollectionsPrefetch />
      {blocks.map(renderBlock)}
    </div>
  );
}
