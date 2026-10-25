import { cookies } from "next/headers";
import HeroCarousel from "@/components/home/HeroCarousel";
import CategorySlider from "@/components/home/CategorySlider";
import SuperOfertasSlider from "@/components/home/SuperOfertasSlider";
import TrustBar from "@/components/home/TrustBar";
import HomeProductsGrid from "@/components/home/HomeProductsGrid";
import PromoBanners from "@/components/home/PromoBanners";
import { PROMO_BANNERS_PLACEHOLDER } from "@/lib/placeholder/promo-banners";
import CollectionsPrefetch from "@/components/home/CollectionsPrefetch";
import { getHeroSlides } from "@/lib/api/homepage";
import { getTrustBar } from "@/lib/api/trust-bar";
import { getHomeCategories } from "@/lib/api/home-categories";
import { getSuperOfertasCampaign, getSuperOfertasProducts } from "@/lib/api/super-ofertas";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale } from "@/lib/locale";

export default async function Home() {
  const cookieStore = await cookies();
  const localeCookie = cookieStore.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(localeCookie) ? localeCookie : DEFAULT_LOCALE;

  const [heroSlides, categories, trustBarItems, superOfertas, superOfertasProducts] = await Promise.all([
    getHeroSlides(),
    getHomeCategories(locale),
    getTrustBar(),
    getSuperOfertasCampaign(locale),
    getSuperOfertasProducts(locale, { page: 1, limit: 12 }),
  ]);

  return (
    <div>
      <CollectionsPrefetch />
      <HeroCarousel slides={heroSlides} />
      <TrustBar items={trustBarItems} />
      <CategorySlider categories={categories} />
      <SuperOfertasSlider campaign={superOfertas} products={superOfertasProducts.items} />
      <PromoBanners banners={PROMO_BANNERS_PLACEHOLDER} />
      <HomeProductsGrid />
    </div>
  );
}
