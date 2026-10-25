"use client";

import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";
import SuperOfertasBand from "@/components/offers/SuperOfertasBand";
import { useScrollArrows } from "@/components/offers/use-scroll-arrows";
import { SITE_CONTAINER } from "@/components/layout/site-container";
import { SUPER_OFERTAS_HREF } from "@/lib/api/super-ofertas";
import type { SuperOfertasCampaignApi } from "@/types/api/super-ofertas";
import type { ProductCardVM } from "@/types/view/product-card";

// Home entry to the SuperOfertas section (GUIA_FRONTEND_SUPER_OFERTAS.md
// §2.4/§7): the red band, then a row of up to 12 offer cards — 6 visible on
// desktop, ~2.2 on mobile — ending in a "Ver todas as ofertas" card. Band,
// that card and "Ver todas" all lead to /ofertas. Hidden entirely when the
// campaign is missing/ended or has no products.
export default function SuperOfertasSlider({
  campaign,
  products,
}: {
  campaign: SuperOfertasCampaignApi | null;
  products: ProductCardVM[];
}) {
  const { ref, canPrev, canNext, onScroll, scrollPage } = useScrollArrows<HTMLUListElement>([products.length]);

  if (!campaign || products.length === 0) return null;

  const itemBasis =
    "basis-[calc((100%-1*0.75rem)/2.2)] sm:basis-[calc((100%-3*1rem)/3.5)] lg:basis-[calc((100%-4*1rem)/5)] xl:basis-[calc((100%-5*1rem)/6)]";

  return (
    <section aria-label={campaign.banner.title} className="bg-white">
      <div className={`${SITE_CONTAINER} py-8 lg:py-10`}>
        <SuperOfertasBand campaign={campaign} href={SUPER_OFERTAS_HREF} />

        <div className="group/slider relative mt-5">
          <ul
            ref={ref}
            onScroll={onScroll}
            className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth [-ms-overflow-style:none] [scrollbar-width:none] sm:gap-4 [&::-webkit-scrollbar]:hidden"
          >
            {products.map((product) => (
              <li key={product.id} className={`min-w-0 shrink-0 snap-start ${itemBasis}`}>
                <ProductCard product={product} compact hoverPreview={false} />
              </li>
            ))}
            <li className={`shrink-0 snap-start ${itemBasis}`}>
              <Link
                href={SUPER_OFERTAS_HREF}
                className="group/all flex aspect-square flex-col items-center justify-center gap-3 rounded-lg bg-ink text-center text-white transition-colors hover:bg-black"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand text-ink transition-transform group-hover/all:translate-x-0.5">
                  <ArrowRight className="h-5 w-5" strokeWidth={2.25} />
                </span>
                <span className="px-3 text-sm font-semibold">Ver todas as ofertas</span>
              </Link>
            </li>
          </ul>

          <SliderArrow direction="prev" visible={canPrev} onClick={() => scrollPage(-1)} />
          <SliderArrow direction="next" visible={canNext} onClick={() => scrollPage(1)} />
        </div>
      </div>
    </section>
  );
}

// Centred on the card images, hidden on touch screens (swipe there).
function SliderArrow({ direction, visible, onClick }: { direction: "prev" | "next"; visible: boolean; onClick: () => void }) {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      aria-label={direction === "prev" ? "Ofertas anteriores" : "Mais ofertas"}
      className={`absolute top-[35%] z-10 hidden h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-neutral-200 bg-white text-ink shadow-md transition-opacity duration-200 hover:border-neutral-300 [@media(hover:hover)]:flex ${
        direction === "prev" ? "-left-2 xl:-left-5" : "-right-2 xl:-right-5"
      } ${visible ? "opacity-0 group-hover/slider:opacity-100 focus-visible:opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <Icon className="h-5 w-5" strokeWidth={1.75} />
    </button>
  );
}
