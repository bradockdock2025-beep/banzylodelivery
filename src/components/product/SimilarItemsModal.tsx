"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useBodyScrollLock } from "@/lib/use-body-scroll-lock";
import { getAlsoViewed } from "@/lib/api/product-detail";
import { Spinner } from "@/components/ui/spinner";
import ProductGrid from "./ProductGrid";
import type { ProductCardVM } from "@/types/view/product-card";

// "Similar items" on card hover (AliExpress reference). The backend has no
// "similar products" endpoint — reusing GET /products/:id/also-viewed
// (already built for the PDP's recommendation rail) is the honest,
// data-backed stand-in rather than inventing a fake "similarity" the store
// doesn't compute.
export default function SimilarItemsModal({
  productId,
  productName,
  onClose,
}: {
  productId: string;
  productName: string;
  onClose: () => void;
}) {
  const [items, setItems] = useState<ProductCardVM[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useBodyScrollLock(true);

  useEffect(() => {
    let cancelled = false;
    getAlsoViewed(productId, 8).then((res) => {
      if (cancelled) return;
      setItems(res);
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [productId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 px-4 py-10" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Similar items"
        className="w-full max-w-3xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold uppercase tracking-wide text-neutral-900">Similar Items</h2>
            <p className="mt-1 text-sm text-neutral-500">Shoppers who viewed &quot;{productName}&quot; also looked at</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="p-1">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6">
          {isLoading ? (
            <div className="flex h-40 items-center justify-center">
              <Spinner className="h-6 w-6 text-neutral-400" />
            </div>
          ) : items.length === 0 ? (
            <p className="py-10 text-center text-sm text-neutral-500">No similar items found.</p>
          ) : (
            <ProductGrid products={items} columns={4} />
          )}
        </div>
      </div>
    </div>
  );
}
