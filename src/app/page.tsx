import { cookies } from "next/headers";
import HeroCarousel from "@/components/home/HeroCarousel";
import CategorySlider from "@/components/home/CategorySlider";
import SuperOfertasSlider from "@/components/home/SuperOfertasSlider";
import TrustBar from "@/components/home/TrustBar";
import HomeProductsGrid from "@/components/home/HomeProductsGrid";
import PromoBanners from "@/components/home/PromoBanners";
import CollectionsPrefetch from "@/components/home/CollectionsPrefetch";
import { getHeroSlides } from "@/lib/api/homepage";
import { getHomeCategories } from "@/lib/api/home-categories";
import { getSuperOfertasCampaign, getSuperOfertasProducts } from "@/lib/api/super-ofertas";
import { getPromoBanners } from "@/lib/api/promo-banners";
import { getSiteConfig, isHomeSectionVisible } from "@/lib/api/site-config";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale } from "@/lib/locale";

// Only fetch a section the admin left visible (GUIA_FRONTEND_LOJA_BANNERS_E_CONFIG_SITE.md §2.1).
function when<T>(visible: boolean, load: () => Promise<T>): Promise<T | null> {
  return visible ? load() : Promise.resolve(null);
}

export default async function Home() {
  const cookieStore = await cookies();
  const localeCookie = cookieStore.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(localeCookie) ? localeCookie : DEFAULT_LOCALE;

  // Same cached request the root layout already made.
  const siteConfig = await getSiteConfig();
  const show = {
    hero: isHomeSectionVisible(siteConfig, "hero"),
    trustBar: isHomeSectionVisible(siteConfig, "trustBar"),
    categories: isHomeSectionVisible(siteConfig, "categories"),
    superOfertas: isHomeSectionVisible(siteConfig, "superOfertas"),
    promoBanners: isHomeSectionVisible(siteConfig, "promoBanners"),
    productsGrid: isHomeSectionVisible(siteConfig, "productsGrid"),
  };

  const [heroSlides, categories, superOfertas, superOfertasProducts, promoBanners] = await Promise.all([
    when(show.hero, () => getHeroSlides()),
    when(show.categories, () => getHomeCategories(locale)),
    when(show.superOfertas, () => getSuperOfertasCampaign(locale)),
    when(show.superOfertas, () => getSuperOfertasProducts(locale, { page: 1, limit: 12 })),
    when(show.promoBanners, () => getPromoBanners()),
  ]);

  // Each component already renders nothing when its list is empty.
  return (
    <div>
      <CollectionsPrefetch />
      {heroSlides && <HeroCarousel slides={heroSlides} />}
      {show.trustBar && <TrustBar items={siteConfig.home.trustBar} />}
      {categories && <CategorySlider categories={categories} />}
      {show.superOfertas && superOfertasProducts && (
        <SuperOfertasSlider campaign={superOfertas} products={superOfertasProducts.items} />
      )}
      {promoBanners && <PromoBanners banners={promoBanners} />}
      {show.productsGrid && <HomeProductsGrid />}
    </div>
  );
}
