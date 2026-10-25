"use client";

import { forwardRef, useState } from "react";
import Link from "next/link";
import type { ProductSiblingsVM, ProductVariantVM } from "@/types/view/product-detail";

// Color + size choice for a product (HOME-REDESIGN-V2/04_ANALISE-PDP-
// VARIANTES.md §3). Meant to be reused by the "Pré-visualizar" modal later.
//
// Sizes are buttons, all visible at once (not a dropdown): the chosen one is
// filled black, sold-out ones stay visible but struck through and disabled.
// Color: every variant of a product shares one color (each color/model is
// its own product). When the API groups them (`siblings`, GUIA_FRONTEND_
// PRODUTO_IRMAOS.md) the other colors/models show as photo swatches linking
// to those products; otherwise just "Cor: X" with a color dot.
//
// The forwarded ref is the size group, so the parent can scroll to it and
// `error` + a changing `shakeKey` replay the "Escolha um tamanho" shake.
const VariantPicker = forwardRef<
  HTMLDivElement,
  {
    variants: ProductVariantVM[];
    siblings?: ProductSiblingsVM | null;
    selectedId: string;
    onSelect: (id: string) => void;
    error?: boolean;
    shakeKey?: number;
  }
>(function VariantPicker({ variants, siblings = null, selectedId, onSelect, error = false, shakeKey = 0 }, ref) {
  const selected = variants.find((v) => v.id === selectedId) ?? null;
  const sized = variants.filter((v) => v.sizeLabel !== "");
  const colorSource = selected ?? variants[0];

  return (
    <div className="space-y-6">
      {siblings ? (
        <SiblingSwatches siblings={siblings} />
      ) : colorSource?.colorLabel && (
        <div>
          <p className="text-sm text-neutral-600">
            Cor: <span className="font-semibold text-ink">{colorSource.colorLabel}</span>
          </p>
          {colorSource.colorHex && (
            <span
              aria-hidden
              className="mt-2 flex h-9 w-9 items-center justify-center rounded-full ring-2 ring-ink ring-offset-2"
            >
              <span
                className="h-full w-full rounded-full border border-black/10"
                style={{ backgroundColor: colorSource.colorHex }}
              />
            </span>
          )}
        </div>
      )}

      {sized.length > 0 && (
        <div ref={ref} className="scroll-mt-40">
          <p className="text-sm text-neutral-600">
            Tamanho:{" "}
            <span className="font-semibold text-ink">
              {sized.length === 1 ? sized[0].sizeLabel : selected?.sizeLabel ?? ""}
            </span>
          </p>

          {sized.length > 1 && (
            <>
              {error && (
                <p role="alert" className="mt-2 text-sm font-medium text-amber-700">
                  Escolha um tamanho
                </p>
              )}
              <div
                // Re-keyed on every failed attempt so the shake replays.
                key={shakeKey}
                role="radiogroup"
                aria-label="Tamanho"
                className={`mt-3 flex flex-wrap gap-2 rounded-lg ${
                  error ? "animate-shake p-2 ring-2 ring-amber-400" : ""
                }`}
              >
                {sized.map((v) => {
                  const soldOut = !v.available || v.purchaseMode !== "normal";
                  const isSelected = v.id === selectedId;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      aria-label={soldOut ? `${v.sizeLabel} (esgotado)` : v.sizeLabel}
                      title={soldOut ? "Esgotado" : undefined}
                      disabled={soldOut}
                      onClick={() => onSelect(v.id)}
                      className={`relative h-11 min-w-14 overflow-hidden rounded-md border px-3 text-sm font-medium transition-colors ${
                        isSelected
                          ? "border-ink bg-ink text-white"
                          : soldOut
                            ? "cursor-not-allowed border-neutral-200 bg-neutral-50 text-neutral-300"
                            : "cursor-pointer border-neutral-300 bg-white text-ink hover:border-ink"
                      }`}
                    >
                      {v.sizeLabel}
                      {soldOut && (
                        // Diagonal strike across the whole button.
                        <span
                          aria-hidden
                          className="pointer-events-none absolute inset-0 [background:linear-gradient(to_top_right,transparent_calc(50%-0.5px),#d4d4d4_calc(50%-0.5px),#d4d4d4_calc(50%+0.5px),transparent_calc(50%+0.5px))]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
});

export default VariantPicker;

// Photo swatches of the same product in other colors/models — the photo is
// the main swatch (a facet hex is only approximate: "Azul" and "Azul-Marinho"
// can share one). Hovering one previews its name in the label; the current
// one is ringed in black; sold-out ones are struck through but still open.
function SiblingSwatches({ siblings }: { siblings: ProductSiblingsVM }) {
  const current = siblings.items.find((i) => i.current) ?? null;
  const [hovered, setHovered] = useState<string | null>(null);
  const shown = hovered ?? current?.label ?? "";

  return (
    <div>
      <p className="text-sm text-neutral-600">
        {siblings.label}: <span className="font-semibold text-ink">{shown}</span>
      </p>
      <ul className="mt-3 flex flex-wrap gap-2" onMouseLeave={() => setHovered(null)}>
        {siblings.items.map((item) => {
          const swatch = (
            <>
              {item.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <span className="absolute inset-0" style={{ backgroundColor: item.hex ?? "#f5f5f5" }} />
              )}
              {!item.inStock && (
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-white/40 [background-image:linear-gradient(to_top_right,transparent_calc(50%-0.75px),#a3a3a3_calc(50%-0.75px),#a3a3a3_calc(50%+0.75px),transparent_calc(50%+0.75px))]"
                />
              )}
              <span
                aria-hidden
                className={`pointer-events-none absolute inset-0 rounded-md ${
                  item.current ? "ring-2 ring-ink ring-inset" : "ring-1 ring-neutral-200 ring-inset group-hover/sw:ring-neutral-500"
                }`}
              />
            </>
          );
          const label = `${siblings.label}: ${item.label}${item.inStock ? "" : " (esgotado)"}`;
          return (
            <li key={item.slug} onMouseEnter={() => setHovered(item.label)}>
              {item.current ? (
                <span aria-current="true" aria-label={label} title={item.label} className="relative block h-14 w-14 overflow-hidden rounded-md bg-neutral-100">
                  {swatch}
                </span>
              ) : (
                <Link
                  href={`/products/${item.slug}`}
                  aria-label={label}
                  title={item.label}
                  className="group/sw relative block h-14 w-14 overflow-hidden rounded-md bg-neutral-100"
                >
                  {swatch}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
