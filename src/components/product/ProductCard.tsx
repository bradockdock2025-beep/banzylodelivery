"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, ShoppingCart, Star, Truck, Zap } from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import { useSiteFeatures } from "@/components/providers/SiteFeaturesProvider";
import { formatSoldCountRounded } from "@/lib/format-sold-count";
import { getProductDetail } from "@/lib/api/product-detail";
import QuickViewModal from "./QuickViewModal";
import ProductPriceRow from "./ProductPriceRow";
import type { ProductCardVM } from "@/types/view/product-card";

// Consumes ProductCardVM (real API data for /collections, adapted mock data
// for /search — see src/app/search/page.tsx) instead of the old mock
// Product type, per PLANO-INTEGRACAO-ACCESSORIES.md §7.
//
// Structurally near-identical to components/home/HomeProductCard.tsx (same
// VM, same plain-<img> approach — see that file for why not next/image).
// Left as a separate component rather than unified, since collapsing them
// would mean editing the home page's rendering, which is out of scope here.
//
// Text block (AliExpress reference): product name on one line, then the
// price in bold with the previous price struck through beside it when the
// endpoint sends one, then the star rating and "Frete grátis" when the
// product has them.
//
// Hover choreography (card grows + "Pré-visualizar" appears,
// cart icon inverts colors independently) follows an AliExpress-reference
// spec the user supplied directly. One deliberate simplification from that
// spec: the expanding panel is NOT position:absolute (which would need a
// fixed-height spacer under it to keep the grid row from collapsing — no
// reliable constant exists across column counts/title lengths/breakpoints).
// Instead it stays in normal flow, so hovering a card can grow its own grid
// row slightly while hovered (pushing later rows down a little, reverting
// on mouse-out) — a common, robust trade-off, instead of guessing a pixel
// height that would be wrong somewhere.
//
// Two separate <Link>s (image region, text region) rather than one wrapping
// everything: the cart/"Pré-visualizar" buttons need to be
// true DOM siblings of the image Link (not descendants) to stay valid HTML
// (no nested interactive elements) and to position the cart button against
// the image's own box via plain CSS, without measuring anything in JS. The
// image Link is aria-hidden/untabbable so screen readers and keyboard focus
// only ever land on the one link that carries the product name.
export default function ProductCard({
  product,
  imageBg = "white",
  compact = false,
  hoverPreview = true,
  roundSoldCount = false,
}: {
  product: ProductCardVM;
  imageBg?: "white" | "neutral";
  /** Denser spacing/type for ProductGrid.tsx's compact mode (the Home's
   * general grid) — smaller gap between image and text, smaller text, a
   * smaller cart button, and a shallower hover-expand so the card doesn't
   * look oversized next to its tighter neighbors. */
  compact?: boolean;
  /** false = no hover-expand and no "Pré-visualizar" button. Used inside
   * horizontal sliders (SuperOfertasSlider), where a card growing on hover
   * would be clipped by the scroll container and push the page down. */
  hoverPreview?: boolean;
  /** "+10mil vendidos" instead of the exact count — the home's "Mais
   * vendidos" sliders only (GUIA_FRONTEND_LOJA_HOME_LAYOUT.md §2). */
  roundSoldCount?: boolean;
}) {
  const router = useRouter();
  const { addItem, openDrawer } = useCart();
  const { cartEnabled } = useSiteFeatures();
  const [isResolvingCart, setIsResolvingCart] = useState(false);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  const bgClass = imageBg === "neutral" ? "bg-neutral-100" : "bg-white";
  const pdpHref = product.slug ? `/products/${product.slug}` : null;
  const isSoldOut = product.stockAvailable === 0;
  const isDeal = useIsDealActive(product.deal);
  const isSoon = product.novelty === "soon";

  // The grid card (ProductCardVM) never carries a variantId — a product
  // with exactly one variant can be added straight away; anything with a
  // real size/color choice sends the shopper to the PDP instead of
  // guessing. Same reasoning applied to QuickViewModal.tsx.
  async function handleCartClick() {
    if (!product.slug || isResolvingCart || isSoldOut) return;
    // GET /products now says how many variants there are and which one is
    // the default (GUIA_FRONTEND_SUPER_OFERTAS.md §5) — a single-variant
    // product goes straight to the cart, no detail lookup.
    if (product.variantCount === 1 && product.defaultVariantId) {
      setIsResolvingCart(true);
      await addItem(product.defaultVariantId);
      setIsResolvingCart(false);
      openDrawer();
      return;
    }
    if (product.variantCount !== undefined && product.variantCount > 1) {
      router.push(pdpHref!);
      return;
    }
    setIsResolvingCart(true);
    const detail = await getProductDetail(product.slug);
    setIsResolvingCart(false);
    if (detail && detail.variants.length === 1 && detail.variants[0].available) {
      await addItem(detail.variants[0].id);
      openDrawer();
      return;
    }
    router.push(pdpHref!);
  }

  const gallery = useCardGallery(product);

  const imageStack = (
    <>
      {gallery.images[0] && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={gallery.images[0]} alt={product.name} className="absolute inset-0 h-full w-full object-cover" />
      )}
      {/* Extra photos mount only after the first mouse hover on this card,
       * so a page of cards never downloads every gallery up front. Stacked
       * over photo 1: one still loading is transparent, so the previous
       * photo shows through instead of a blank flash. */}
      {gallery.activated &&
        gallery.images.slice(1).map((src, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={src}
            src={src}
            alt=""
            aria-hidden
            className={`absolute inset-0 h-full w-full object-cover ${gallery.index === i + 1 ? "opacity-100" : "opacity-0"}`}
          />
        ))}
    </>
  );

  const smallLine = compact ? "mt-0.5 text-[11px]" : "mt-1 text-xs";

  const cardText = (
    <>
      <h3
        title={product.name}
        className={`truncate font-medium text-neutral-900 ${compact ? "text-xs" : "text-sm"}`}
      >
        {product.name}
      </h3>
      <ProductPriceRow
        price={product.priceFrom}
        compareAt={product.compareAtPrice}
        discountPercent={product.discountPercent}
        condition={product.condition}
        size={compact ? "sm" : "md"}
        className={compact ? "mt-0.5" : "mt-1"}
      />
      {product.lowStock && !isSoldOut && product.stockAvailable !== undefined && (
        <p className={`font-medium text-amber-700 ${smallLine}`}>🔥 Apenas {product.stockAvailable} restantes</p>
      )}
      {!!product.soldCount && product.soldCount > 0 && (
        <p className={`text-neutral-500 ${smallLine}`}>
          {roundSoldCount ? formatSoldCountRounded(product.soldCount) : `${product.soldCount.toLocaleString("pt-BR")} vendido(s)`}
        </p>
      )}
      {product.rating && product.rating.count > 0 && (
        <RatingRow average={product.rating.average} count={product.rating.count} compact={compact} />
      )}
      {product.freeShipping && (
        <p className={`flex items-center gap-1 font-medium text-emerald-700 ${smallLine}`}>
          <Truck className={compact ? "h-3 w-3" : "h-3.5 w-3.5"} strokeWidth={2} aria-hidden />
          Frete grátis
        </p>
      )}
    </>
  );

  const hoverExpandClass = !hoverPreview
    ? ""
    : compact
    ? "hover:z-20 hover:-m-2 hover:border hover:border-neutral-200 hover:bg-white hover:p-2 hover:shadow-[0_2px_12px_rgba(0,0,0,0.12)]"
    : "hover:z-20 hover:-m-4 hover:border hover:border-neutral-200 hover:bg-white hover:p-4 hover:shadow-[0_2px_12px_rgba(0,0,0,0.12)]";

  return (
    <div className={`group relative transition-[box-shadow,background-color,margin,padding] duration-150 ${hoverExpandClass}`}>
      <div onPointerLeave={gallery.reset}>
        <div
          className={`relative aspect-square overflow-hidden ${bgClass}`}
          onPointerEnter={gallery.onPointerEnter}
          onPointerMove={gallery.onPointerMove}
        >
          {/* GET /products (this endpoint) doesn't return a slug — see
           * PLANO-INTEGRACAO-HOMEPAGE.md §5.7. Card renders without a link
           * rather than guessing a URL. */}
          {pdpHref ? (
            <Link href={pdpHref} aria-hidden tabIndex={-1} className="absolute inset-0 block">
              {imageStack}
            </Link>
          ) : (
            <div className="absolute inset-0">{imageStack}</div>
          )}

          {(isDeal || isSoon) && (
            <div className="pointer-events-none absolute left-2 top-2 flex flex-col items-start gap-1">
              {isDeal && (
                <span
                  className={`flex items-center gap-0.5 rounded-sm bg-ink font-bold text-brand ${
                    compact ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-xs"
                  }`}
                >
                  <Zap className={`fill-brand ${compact ? "h-2.5 w-2.5" : "h-3 w-3"}`} strokeWidth={2} aria-hidden />
                  SuperOfertas
                </span>
              )}
              {isSoon && <SoonBadge date={product.noveltyDate ?? null} compact={compact} />}
            </div>
          )}

          {isSoldOut && (
            <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-black/60 py-1.5 text-center text-xs font-semibold uppercase tracking-wide text-white">
              Esgotado
            </span>
          )}

          {/* Round cart button — own independent hover (color inversion),
           * separate from the card's group-hover. Sibling of the image Link
           * above, not nested inside it. */}
          {cartEnabled && pdpHref && !isSoldOut && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                handleCartClick();
              }}
              disabled={isResolvingCart}
              aria-label="Add to cart"
              className={`absolute bottom-2 right-2 z-10 flex cursor-pointer items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-900 shadow-md transition-colors duration-150 hover:bg-neutral-900 hover:text-white disabled:opacity-60 ${
                compact ? "h-7 w-7" : "h-8 w-8"
              }`}
            >
              <ShoppingCart className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} strokeWidth={1.75} />
            </button>
          )}
        </div>

        {/* One dot per photo, centred under the image (AliExpress reference).
         * Mouse devices only — the row is always reserved there so names stay
         * aligned across a grid row even when a card has a single photo. */}
        <div aria-hidden className="mt-1.5 hidden h-1.5 items-center justify-center [@media(hover:hover)]:flex">
          {gallery.images.length > 1 &&
            gallery.images.map((src, i) => (
              <span key={src} onPointerEnter={() => gallery.show(i)} className="flex px-[3px] py-1">
                <span className={`h-1.5 w-1.5 rounded-full ${gallery.index === i ? "bg-ink" : "bg-neutral-300"}`} />
              </span>
            ))}
        </div>
      </div>

      {pdpHref ? (
        <Link href={pdpHref} className={`block ${compact ? "mt-1.5" : "mt-3"}`}>
          {cardText}
        </Link>
      ) : (
        <div className={compact ? "mt-1.5" : "mt-3"}>{cardText}</div>
      )}

      {/* "Pré-visualizar" — hidden on touch-sized viewports (no hover
       * there); desktop only, revealed via group-hover. Same slim size on
       * every grid (Home, category pages, /ofertas, search), whatever the
       * card density. */}
      {pdpHref && hoverPreview && (
        <div className="hidden pt-2 sm:group-hover:block">
          <button
            type="button"
            onClick={() => setIsQuickViewOpen(true)}
            className="w-full cursor-pointer bg-neutral-900 py-2 text-xs font-semibold text-white transition-colors hover:bg-black"
          >
            Pré-visualizar
          </button>
        </div>
      )}

      {isQuickViewOpen && product.slug && (
        <QuickViewModal product={product} onClose={() => setIsQuickViewOpen(false)} />
      )}
    </div>
  );
}

// "Em breve" + arrival date on Novidades' presale products. Lançamento /
// Tendência get no badge: on the Novidades page every product already is
// one, so the label would only repeat the page (user's call, 2026-11-11).
const ARRIVAL_DATE = new Intl.DateTimeFormat("pt-PT", { day: "numeric", month: "short" });

function SoonBadge({ date, compact }: { date: string | null; compact: boolean }) {
  const arrival = date ? ARRIVAL_DATE.format(new Date(date)).replace(".", "") : null;
  return (
    <span
      className={`flex items-center gap-1 rounded-sm border border-ink bg-white font-bold text-ink ${
        compact ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-xs"
      }`}
    >
      <Clock className={compact ? "h-2.5 w-2.5" : "h-3 w-3"} strokeWidth={2.25} aria-hidden />
      Em breve
      {arrival && <span className="font-medium">· {arrival}</span>}
    </span>
  );
}

// Five outline stars with a filled copy clipped to average/5 on top, so
// fractional ratings (4.8) show a partly filled last star.
function RatingRow({ average, count, compact }: { average: number; count: number; compact: boolean }) {
  const clamped = Math.min(Math.max(average, 0), 5);
  const starClass = compact ? "h-3 w-3" : "h-3.5 w-3.5";
  const stars = (filled: boolean) =>
    Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`${starClass} shrink-0 ${filled ? "fill-neutral-900 text-neutral-900" : "fill-neutral-200 text-neutral-200"}`}
        strokeWidth={1.5}
      />
    ));

  return (
    <p
      className={`flex items-center gap-1.5 text-neutral-600 ${compact ? "mt-0.5 text-[11px]" : "mt-1 text-xs"}`}
      aria-label={`Avaliação ${clamped.toFixed(1)} de 5, ${count} avaliações`}
    >
      <span className="relative flex" aria-hidden>
        <span className="flex">{stars(false)}</span>
        <span className="absolute inset-y-0 left-0 flex overflow-hidden" style={{ width: `${(clamped / 5) * 100}%` }}>
          {stars(true)}
        </span>
      </span>
      <span aria-hidden className="font-medium text-neutral-900">{clamped.toFixed(1)}</span>
      <span aria-hidden>({count.toLocaleString("pt-BR")})</span>
    </p>
  );
}

// A deal stops being one at endsAt even if a cached listing still says so
// (GUIA_FRONTEND_SUPER_OFERTAS.md §8). Starts from the server's answer and
// re-checks on the client only, so server and first client render match.
function useIsDealActive(deal: ProductCardVM["deal"]): boolean {
  const [expired, setExpired] = useState(false);
  const endsAt = deal?.endsAt ?? null;
  useEffect(() => {
    if (!endsAt) return;
    const ms = new Date(endsAt).getTime() - Date.now();
    // setTimeout overflows above ~24.8 days — only arm it when it's closer.
    // An already-past endsAt fires on the next tick (delay 0).
    if (ms > 2_000_000_000) return;
    const id = window.setTimeout(() => setExpired(true), Math.max(ms, 0));
    return () => window.clearTimeout(id);
  }, [endsAt]);
  return !!deal && !expired;
}

// Hover gallery: the photo follows the mouse across the image — the image
// is split into one invisible vertical strip per photo — and the dots under
// it also switch photos. Leaving the card returns to photo 1. Touch input is
// ignored (no hover there; the card keeps its first photo).
function useCardGallery(product: ProductCardVM) {
  const images = (
    product.images?.length ? product.images : [product.imageUrl, product.secondaryImageUrl]
  ).filter((src): src is string => !!src);
  const [index, setIndex] = useState(0);
  const [activated, setActivated] = useState(false);
  const multiple = images.length > 1;

  return {
    images,
    index,
    activated,
    show: (i: number) => {
      if (!multiple) return;
      setActivated(true);
      setIndex(i);
    },
    reset: () => setIndex(0),
    onPointerEnter: (e: React.PointerEvent) => {
      if (multiple && e.pointerType === "mouse") setActivated(true);
    },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      if (!multiple || e.pointerType !== "mouse") return;
      // Measured on every move: the card grows on hover, so widths change.
      const rect = e.currentTarget.getBoundingClientRect();
      const i = Math.floor(((e.clientX - rect.left) / rect.width) * images.length);
      setIndex(Math.min(Math.max(i, 0), images.length - 1));
    },
  };
}
