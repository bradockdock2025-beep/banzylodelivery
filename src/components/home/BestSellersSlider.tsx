"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";
import { SITE_CONTAINER } from "@/components/layout/site-container";
import { resolveAdminHref } from "@/lib/api/resolve-href";
import type { ProductCardVM } from "@/types/view/product-card";

// "Mais vendidos" block of GET /home/layout (GUIA_FRONTEND_LOJA_HOME_LAYOUT.md
// §2): title as the API words it, "Ir para Mais vendidos" next to it, and a
// slider of the same ProductCard used everywhere. Wide screens page through
// 6 cards at a time with ‹ › and page dots top-right; phones swipe with
// ~2.2 cards visible. Up to 18 products = 3 pages.
const GAP_PX = 16;

export default function BestSellersSlider({
  id,
  title,
  href,
  products,
}: {
  id: string;
  title: string;
  href: string;
  products: ProductCardVM[];
}) {
  const listRef = useRef<HTMLUListElement>(null);
  const [page, setPage] = useState(0);
  const [pageCount, setPageCount] = useState(1);
  const titleId = `home-block-${id}`;
  const allHref = resolveAdminHref(href);

  // One page = the visible width plus the gap after the last visible card,
  // so each page starts exactly on a card.
  const measure = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    const pageWidth = el.clientWidth + GAP_PX;
    setPageCount(Math.max(1, Math.ceil((el.scrollWidth + GAP_PX) / pageWidth - 0.01)));
    setPage(Math.round(el.scrollLeft / pageWidth));
  }, []);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [measure, products.length]);

  function goTo(target: number) {
    const el = listRef.current;
    if (!el) return;
    const next = Math.min(Math.max(target, 0), pageCount - 1);
    el.scrollTo({ left: next * (el.clientWidth + GAP_PX), behavior: "smooth" });
  }

  if (products.length === 0) return null;

  const itemBasis =
    "basis-[calc((100%-1*0.75rem)/2.2)] sm:basis-[calc((100%-3*1rem)/3.5)] lg:basis-[calc((100%-4*1rem)/5)] xl:basis-[calc((100%-5*1rem)/6)]";

  return (
    <section aria-labelledby={titleId} className="bg-white">
      <div className={`${SITE_CONTAINER} py-8 lg:py-10`}>
        <div className="flex items-end justify-between gap-4">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-4 gap-y-1">
            <h2 id={titleId} className="text-xl font-bold text-ink sm:text-2xl 3xl:text-[28px]">
              {title}
            </h2>
            {allHref && (
              <Link href={allHref} className="whitespace-nowrap text-sm font-semibold text-ink underline-offset-4 hover:underline">
                Ir para Mais vendidos
              </Link>
            )}
          </div>

          {pageCount > 1 && (
            <div className="hidden shrink-0 items-center gap-3 lg:flex">
              <PageArrow direction="prev" disabled={page === 0} onClick={() => goTo(page - 1)} />
              <div className="flex items-center gap-1.5">
                {Array.from({ length: pageCount }, (_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={`Página ${i + 1} de ${pageCount}`}
                    aria-current={i === page}
                    className={`h-2 cursor-pointer rounded-full transition-all ${i === page ? "w-5 bg-ink" : "w-2 bg-neutral-300 hover:bg-neutral-400"}`}
                  />
                ))}
              </div>
              <PageArrow direction="next" disabled={page >= pageCount - 1} onClick={() => goTo(page + 1)} />
            </div>
          )}
        </div>

        <ul
          ref={listRef}
          onScroll={measure}
          className="mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth [-ms-overflow-style:none] [scrollbar-width:none] sm:gap-4 [&::-webkit-scrollbar]:hidden"
        >
          {products.map((product) => (
            <li key={product.id} className={`min-w-0 shrink-0 snap-start ${itemBasis}`}>
              <ProductCard product={product} compact hoverPreview={false} roundSoldCount />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function PageArrow({ direction, disabled, onClick }: { direction: "prev" | "next"; disabled: boolean; onClick: () => void }) {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={direction === "prev" ? "Página anterior" : "Página seguinte"}
      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-neutral-200 bg-white text-ink transition-colors hover:border-neutral-300 hover:bg-neutral-50 disabled:cursor-default disabled:opacity-40 disabled:hover:bg-white"
    >
      <Icon className="h-5 w-5" strokeWidth={1.75} />
    </button>
  );
}
