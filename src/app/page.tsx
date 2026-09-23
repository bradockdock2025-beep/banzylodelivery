import Hero from "@/components/home/Hero";
import BrandLogoStrip from "@/components/home/BrandLogoStrip";
import NewArrivals from "@/components/home/NewArrivals";
import CategoryBanners from "@/components/home/CategoryBanners";
import ShopByCategory from "@/components/home/ShopByCategory";
import NewSeasonBanner from "@/components/home/NewSeasonBanner";
import MensCollection from "@/components/home/MensCollection";
import WomensCollection from "@/components/home/WomensCollection";
import TopsSweatshirts from "@/components/home/TopsSweatshirts";
import BrandCollectionBanners from "@/components/home/BrandCollectionBanners";
import BrandSection from "@/components/home/BrandSection";
import AboutSection from "@/components/home/AboutSection";
import CollectionsPrefetch from "@/components/home/CollectionsPrefetch";
import { getHero, getTiles } from "@/lib/api/homepage";
import { getNewArrivals } from "@/lib/api/new-arrivals";
import { getBrandCarousels } from "@/lib/api/brand-carousels";
import { getShopByCategoryTiles } from "@/lib/api/shop-by-category";
import { getMensCollection } from "@/lib/api/mens-collection";
import { getWomensCollection } from "@/lib/api/womens-collection";
import { getTopsSweatshirts } from "@/lib/api/tops-sweatshirts";
import { CURATED_BRAND_SECTIONS } from "@/data/curated-brands";
// "About" has no backend endpoint (guide §12) — still served from the
// original real-content JSON, unlike every other section on this page.
import { getAboutSection } from "@/lib/home-featured";

export default async function Home() {
  const [
    hero,
    tiles,
    newArrivals,
    brandCarousels,
    shopByCategoryTiles,
    mensCollection,
    womensCollection,
    topsSweatshirts,
  ] = await Promise.all([
    getHero(),
    getTiles("categorias-destaque"),
    getNewArrivals(),
    getBrandCarousels(CURATED_BRAND_SECTIONS),
    getShopByCategoryTiles(),
    getMensCollection(),
    getWomensCollection(),
    getTopsSweatshirts(),
  ]);

  const about = getAboutSection();

  return (
    <div>
      <CollectionsPrefetch />
      <Hero hero={hero} />
      <BrandLogoStrip />
      <ShopByCategory tiles={shopByCategoryTiles} />
      <NewArrivals
        tabs={[
          { key: "apparel", label: "Apparel", ...newArrivals.apparel },
          { key: "sneakers", label: "Sneakers", ...newArrivals.sneakers },
          { key: "accessories", label: "Accessories", ...newArrivals.accessories },
        ]}
      />
      <CategoryBanners tiles={tiles} />
      <WomensCollection products={womensCollection} />
      <BrandCollectionBanners />
      <MensCollection products={mensCollection} />
      <TopsSweatshirts products={topsSweatshirts} />
      <NewSeasonBanner />
      {CURATED_BRAND_SECTIONS.map((section) => (
        <BrandSection
          key={section.slug}
          heading={section.heading}
          // "View All" lands on the Apparel collection pre-filtered by this
          // brand — no dedicated brand page. The collection page reads
          // ?brand= from the URL and applies it as the initial filter.
          viewAllHref={`/collections/apparel?brand=${section.slug}`}
          products={brandCarousels[section.slug] ?? []}
        />
      ))}
      <AboutSection about={about} />
    </div>
  );
}
