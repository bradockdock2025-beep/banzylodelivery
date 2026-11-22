"use client";

import { useEffect, useRef, useState } from "react";
import { Minus, Plus, Zap } from "lucide-react";
import type { ProductDetailVM } from "@/types/view/product-detail";
import { useCart } from "@/components/providers/CartProvider";
import { useSiteFeatures } from "@/components/providers/SiteFeaturesProvider";
import ProductInfoAccordions from "./ProductInfoAccordions";
import MakeOfferModal from "./MakeOfferModal";
import ProductPriceRow from "./ProductPriceRow";
import VariantPicker from "./VariantPicker";
import ProductCoupons from "@/components/coupons/ProductCoupons";
import { formatPrice } from "@/lib/format-price";

// Right column of the product detail page. All product data comes from the
// API (ProductDetailVM). Variant choice is VariantPicker (sizes as buttons,
// read-only color — HOME-REDESIGN-V2/04_ANALISE-PDP-VARIANTES.md); the
// selected variant feeds the cart and Make Offer.
//
// Policy copy / installments are NOT in the API — kept static (see
// PRODUCT-DETAIL-INTEGRACAO/PLANO-INTEGRACAO-PRODUCT-DETAIL.md §5). No store
// pickup copy — Banzylo é 100% online, sem loja física.

export default function ProductPurchasePanel({ product }: { product: ProductDetailVM }) {
  const { variants } = product;
  const { addItem, isBusy } = useCart();
  // Cart switched off in the admin → no quantity stepper, no "Adicionar ao
  // carrinho" and no sticky bar (GUIA_FRONTEND_LOJA_BANNERS_E_CONFIG_SITE.md §2.6).
  const { cartEnabled } = useSiteFeatures();

  const [variantId, setVariantId] = useState(variants.length === 1 ? variants[0].id : "");
  const [quantity, setQuantity] = useState(1);
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const [sizeError, setSizeError] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const sizesRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLButtonElement>(null);
  const showStickyBar = useOutOfView(ctaRef);

  // Phones: room at the end of the page so the sticky bar never covers the
  // footer's last lines. Removed when leaving the product page.
  useEffect(() => {
    if (!cartEnabled) return;
    document.body.classList.add("max-lg:pb-[76px]");
    return () => document.body.classList.remove("max-lg:pb-[76px]");
  }, [cartEnabled]);

  const selected = variants.find((v) => v.id === variantId) ?? null;
  const allSoldOut = variants.every((v) => !v.available || v.purchaseMode !== "normal");
  const canAddToCart = !!selected && selected.available && selected.purchaseMode === "normal";

  const price = selected?.price ?? product.priceFrom;
  const compareAt = selected?.compareAtPrice ?? product.compareAtPriceFrom;
  // The API's percentage (same as the card) for the product's own price; a
  // selected variant priced differently gets its own, same rounding.
  const discountPercent =
    compareAt && compareAt > price
      ? price === product.priceFrom && product.discountPercent > 0
        ? product.discountPercent
        : Math.round((1 - price / compareAt) * 100)
      : 0;
  const installment = price / 4;
  const maxQuantity = selected ? Math.max(1, selected.availableQuantity) : 99;
  const stockLeft = selected && canAddToCart ? selected.availableQuantity : null;

  function selectVariant(id: string) {
    setVariantId(id);
    setSizeError(false);
    const next = variants.find((v) => v.id === id);
    if (next) setQuantity((q) => Math.min(q, Math.max(1, next.availableQuantity)));
  }

  // The button stays enabled: without a size it points at the size group
  // (shake + "Escolha um tamanho" + scroll into view) instead of looking broken.
  function handleAddToCart() {
    if (!selected) {
      setSizeError(true);
      setShakeKey((k) => k + 1);
      sizesRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (canAddToCart) addItem(selected.id, quantity);
  }

  const ctaLabel = isBusy ? "A adicionar…" : allSoldOut ? "Esgotado" : "Adicionar ao carrinho";

  return (
    <div className="lg:max-w-md">
      {product.deal && (
        <span className="mb-2 flex w-fit items-center gap-1 rounded-sm bg-ink px-2 py-0.5 text-xs font-bold text-brand">
          <Zap className="h-3 w-3 fill-brand" strokeWidth={2} aria-hidden />
          SuperOfertas
        </span>
      )}
      {product.brandName && <p className="text-xs uppercase tracking-wide text-neutral-500">{product.brandName}</p>}
      <h1 className="mt-1 text-2xl font-semibold leading-snug text-ink">{product.name}</h1>

      {product.productFacets.length > 0 && (
        <p className="mt-2 text-xs text-neutral-500">
          {groupFacets(product.productFacets)
            .map((f) => `${f.name}: ${f.labels.join(", ")}`)
            .join(" · ")}
        </p>
      )}

      <ProductPriceRow
        price={price}
        compareAt={compareAt}
        discountPercent={discountPercent}
        condition={product.condition}
        size="lg"
        className="mt-4"
      />
      {product.condition?.grade && (
        <p className="mt-1.5 text-sm text-neutral-600">
          Estado: <span className="font-semibold text-ink">{product.condition.grade}</span>
        </p>
      )}
      <ProductCoupons productId={product.id} />

      <div className="mt-8">
        <VariantPicker
          ref={sizesRef}
          variants={variants}
          siblings={product.siblings}
          selectedId={variantId}
          onSelect={selectVariant}
          error={sizeError}
          shakeKey={shakeKey}
        />
      </div>

      <div className="mt-6">
        {cartEnabled && <p className="text-sm text-neutral-600">Quantidade</p>}
        <div className="mt-2 flex items-center gap-4">
          {cartEnabled && (
            <div className="flex h-11 items-center rounded-full border border-neutral-300">
              <button
                type="button"
                aria-label="Diminuir quantidade"
                disabled={quantity <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-full w-11 cursor-pointer items-center justify-center rounded-l-full text-ink hover:bg-neutral-100 disabled:cursor-not-allowed disabled:text-neutral-300 disabled:hover:bg-transparent"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                type="number"
                min={1}
                max={maxQuantity}
                value={quantity}
                onChange={(e) => setQuantity(Math.min(maxQuantity, Math.max(1, Number(e.target.value) || 1)))}
                aria-label="Quantidade"
                className="h-full w-10 bg-transparent text-center text-sm font-medium text-ink outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
              <button
                type="button"
                aria-label="Aumentar quantidade"
                disabled={quantity >= maxQuantity}
                onClick={() => setQuantity((q) => Math.min(maxQuantity, q + 1))}
                className="flex h-full w-11 cursor-pointer items-center justify-center rounded-r-full text-ink hover:bg-neutral-100 disabled:cursor-not-allowed disabled:text-neutral-300 disabled:hover:bg-transparent"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          )}
          {stockLeft !== null &&
            (stockLeft <= 5 ? (
              <span className="text-sm font-medium text-amber-700">🔥 Últimas {stockLeft} unidades</span>
            ) : (
              <span className="text-sm text-neutral-500">{stockLeft} disponíveis</span>
            ))}
        </div>
      </div>

      {cartEnabled && (
        <>
          <button
            ref={ctaRef}
            type="button"
            disabled={allSoldOut || isBusy}
            onClick={handleAddToCart}
            className="mt-6 h-12 w-full cursor-pointer rounded-md bg-brand text-sm font-bold text-ink transition-colors hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-400 disabled:hover:bg-neutral-100 disabled:hover:text-neutral-400"
          >
            {ctaLabel}
          </button>

          {/* Phones: once the main button scrolls out of view, a slim bar keeps
           * the price and the same action at the bottom of the screen. */}
          <div
            aria-hidden={!showStickyBar}
            className={`fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200 bg-white px-4 py-3 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] transition-transform duration-200 lg:hidden ${
              showStickyBar ? "translate-y-0" : "pointer-events-none translate-y-full"
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs text-neutral-500">
                  {selected?.sizeLabel ? `Tamanho ${selected.sizeLabel}` : product.name}
                </p>
                <p className="text-base font-bold text-ink">{formatPrice(price)}</p>
              </div>
              <button
                type="button"
                tabIndex={showStickyBar ? 0 : -1}
                disabled={allSoldOut || isBusy}
                onClick={handleAddToCart}
                className="h-11 shrink-0 cursor-pointer rounded-md bg-brand px-5 text-sm font-bold text-ink transition-colors hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-400"
              >
                {ctaLabel}
              </button>
            </div>
          </div>
        </>
      )}

      {selected?.offerEnabled && (
        <button
          type="button"
          onClick={() => setIsOfferModalOpen(true)}
          className="mt-3 w-full border border-neutral-900 bg-white px-6 py-4 text-xs font-semibold uppercase tracking-[0.1em] text-neutral-900 transition-colors hover:bg-neutral-900 hover:text-white"
        >
          Fazer uma oferta
        </button>
      )}
      <button type="button" className="mt-3 block w-full text-center text-xs text-neutral-500 underline">
        More payment options
      </button>

      <p className="mt-4 text-xs text-neutral-500">
        4 interest-free installments, or from {formatPrice(installment)}/mo with Shop
      </p>

      <p className="mt-3 flex items-center gap-1 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-neutral-900">
        <span aria-hidden>⚡</span> Ships same or next day · Next day air available
      </p>

      <ProductInfoAccordions />

      {selected?.offerEnabled && (
        <MakeOfferModal
          isOpen={isOfferModalOpen}
          onClose={() => setIsOfferModalOpen(false)}
          productName={product.name}
          variant={selected}
        />
      )}
    </div>
  );
}

// True once the element has scrolled out of the viewport (above or below) —
// drives the phone-only sticky add-to-cart bar.
function useOutOfView(ref: React.RefObject<HTMLElement | null>): boolean {
  const [outOfView, setOutOfView] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setOutOfView(!entry.isIntersecting));
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);
  return outOfView;
}

// "Material: Rede · Material: Malha técnica" → "Material: Rede, Malha técnica"
// (a product can carry several values of one facet), keeping first-seen order.
function groupFacets(facets: ProductDetailVM["productFacets"]): { name: string; labels: string[] }[] {
  const groups = new Map<string, string[]>();
  for (const f of facets) {
    const labels = groups.get(f.name) ?? [];
    if (!labels.includes(f.label)) labels.push(f.label);
    groups.set(f.name, labels);
  }
  return [...groups].map(([name, labels]) => ({ name, labels }));
}
