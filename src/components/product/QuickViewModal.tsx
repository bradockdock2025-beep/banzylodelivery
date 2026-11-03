"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ArrowRight, X, Zap } from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import { useSiteFeatures } from "@/components/providers/SiteFeaturesProvider";
import { useBodyScrollLock } from "@/lib/use-body-scroll-lock";
import { getProductDetail } from "@/lib/api/product-detail";
import { Spinner } from "@/components/ui/spinner";
import ProductGallery from "./ProductGallery";
import ProductPriceRow from "./ProductPriceRow";
import type { ProductDetailVM } from "@/types/view/product-detail";
import type { ProductCardVM } from "@/types/view/product-card";

// "Pré-visualizar" on card hover (HOME-REDESIGN-V2/03_ANALISE-MODAL-
// PREVISUALIZAR.md): a bigger card, not a PDP clone. Opens instantly with
// what the card already has (name, photos, price, offer, stock); GET
// /products/slug/:slug then fills in the description, the full photo set
// (the card carries at most 6) and the variants for the cart button.
//
// No variant picker yet (planned for a later phase): one variant is added
// straight from here; a real size/color choice goes to the product page —
// never guess a variant.
export default function QuickViewModal({
  product,
  onClose,
}: {
  product: ProductCardVM;
  onClose: () => void;
}) {
  const { addItem, openDrawer } = useCart();
  const { cartEnabled } = useSiteFeatures();
  const [detail, setDetail] = useState<ProductDetailVM | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);

  const slug = product.slug!;
  const pdpHref = `/products/${slug}`;

  useBodyScrollLock(true);

  useEffect(() => {
    let cancelled = false;
    getProductDetail(slug).then((res) => {
      if (cancelled) return;
      setDetail(res);
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function handleAddToCart(variantId: string) {
    setIsAdding(true);
    await addItem(variantId);
    setIsAdding(false);
    onClose();
    openDrawer();
  }

  const cardImages = product.images?.length ? product.images : product.imageUrl ? [product.imageUrl] : [];
  const images = detail?.images.length ? detail.images : cardImages;
  const singleVariant = detail && detail.variants.length === 1 ? detail.variants[0] : null;
  const isSoldOut = detail ? !detail.inStock : product.stockAvailable === 0;

  // Portaled to <body>: rendered inside the card, the card's hover
  // `z-20` stacking context trapped this z-50 overlay under the sticky
  // header (header undimmed, modal top hidden behind it). The modal only
  // opens from a click, so `document` always exists here.
  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/40 px-4 py-10" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Pré-visualizar: ${product.name}`}
        className="relative w-full max-w-4xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="absolute right-3 top-3 z-20 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-neutral-600 hover:bg-neutral-100 hover:text-ink"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid grid-cols-1 gap-6 p-5 sm:p-6 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:gap-8">
          <ProductGallery images={images} title={product.name} href={pdpHref} onNavigate={onClose} keyboard />

          <div className="flex min-w-0 flex-col md:pr-6">
            {product.deal && (
              <span className="mb-2 flex w-fit items-center gap-1 rounded-sm bg-ink px-2 py-0.5 text-xs font-bold text-brand">
                <Zap className="h-3 w-3 fill-brand" strokeWidth={2} aria-hidden />
                SuperOfertas
              </span>
            )}
            <h2 className="line-clamp-2 text-lg font-semibold leading-snug text-ink">{product.name}</h2>

            <ProductPriceRow
              price={product.priceFrom}
              compareAt={product.compareAtPrice}
              discountPercent={product.discountPercent}
              condition={product.condition}
              size="lg"
              className="mt-3"
            />
            {product.lowStock && !isSoldOut && product.stockAvailable !== undefined && (
              <p className="mt-1.5 text-sm font-medium text-amber-700">🔥 Apenas {product.stockAvailable} restantes</p>
            )}
            {!!product.soldCount && product.soldCount > 0 && (
              <p className="mt-1 text-sm text-neutral-500">{product.soldCount.toLocaleString("pt-BR")} vendido(s)</p>
            )}

            {isLoading ? (
              <div className="mt-5 space-y-2" aria-hidden>
                <div className="h-3 w-full animate-pulse rounded bg-neutral-100" />
                <div className="h-3 w-11/12 animate-pulse rounded bg-neutral-100" />
                <div className="h-3 w-3/4 animate-pulse rounded bg-neutral-100" />
              </div>
            ) : (
              detail?.description && <p className="mt-5 line-clamp-4 text-sm leading-relaxed text-neutral-600">{detail.description}</p>
            )}

            <div className="mt-auto flex flex-col gap-3 pt-6">
              {!cartEnabled ? null : isLoading ? (
                <div className="flex h-10 items-center justify-center bg-neutral-100">
                  <Spinner className="h-4 w-4 text-neutral-400" />
                </div>
              ) : isSoldOut ? (
                <p className="flex h-10 items-center justify-center bg-neutral-100 text-sm font-semibold text-neutral-500">Esgotado</p>
              ) : singleVariant ? (
                <button
                  type="button"
                  onClick={() => handleAddToCart(singleVariant.id)}
                  disabled={isAdding || !singleVariant.available}
                  className="h-10 w-full cursor-pointer bg-ink text-sm font-semibold text-white transition-colors hover:bg-black disabled:cursor-default disabled:opacity-50"
                >
                  {isAdding ? "A adicionar…" : "Adicionar ao carrinho"}
                </button>
              ) : (
                <Link
                  href={pdpHref}
                  onClick={onClose}
                  className="flex h-10 w-full items-center justify-center bg-ink text-sm font-semibold text-white transition-colors hover:bg-black"
                >
                  Escolher opções
                </Link>
              )}
              <Link
                href={pdpHref}
                onClick={onClose}
                className="group flex items-center justify-center gap-1 text-sm font-medium text-ink hover:underline"
              >
                Ver detalhes do produto
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" strokeWidth={2} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
