"use client";

import { X } from "lucide-react";
import type { CategoryFilterState } from "./CategorySidebar";
import type { CatalogV2FiltersResponseApi } from "@/types/api/catalog-v2";

export const EMPTY_FILTER_STATE: CategoryFilterState = {
  categoryId: "",
  facets: [],
  brand: [],
  belowRetail: false,
  minPrice: undefined,
  maxPrice: undefined,
};

interface ActiveFilterChip {
  key: string;
  label: string;
  /** The state with only this one filter removed. */
  without: (state: CategoryFilterState) => CategoryFilterState;
}

// One chip per applied filter, labelled from the current /catalog/filters
// response. A value the response no longer lists (e.g. its count dropped out
// after another filter narrowed the scope) still gets a chip with its raw
// value, so it can always be removed from here.
export function getActiveFilterChips(
  filters: CatalogV2FiltersResponseApi | null,
  state: CategoryFilterState
): ActiveFilterChip[] {
  const chips: ActiveFilterChip[] = [];

  if (state.belowRetail) {
    chips.push({ key: "belowRetail", label: "Em promoção", without: (s) => ({ ...s, belowRetail: false }) });
  }

  if (state.categoryId) {
    const name = filters?.categories.find((c) => c.id === state.categoryId)?.name ?? "Categoria";
    chips.push({ key: "categoryId", label: name, without: (s) => ({ ...s, categoryId: "" }) });
  }

  for (const token of state.facets) {
    const [facetKey, ...rest] = token.split(":");
    const value = rest.join(":");
    const facet = filters?.facets.find((f) => f.key === facetKey);
    const valueLabel = value.startsWith("@")
      ? facet?.ranges?.find((r) => r.key === value.slice(1))?.label
      : facet?.values?.find((v) => v.value === value)?.label;
    chips.push({
      key: token,
      label: `${facet?.name ?? facetKey}: ${valueLabel ?? value.replace(/^@/, "")}`,
      without: (s) => ({ ...s, facets: s.facets.filter((t) => t !== token) }),
    });
  }

  for (const brand of state.brand) {
    const label = filters?.brands.find((b) => b.value === brand)?.label ?? brand;
    chips.push({ key: `brand:${brand}`, label, without: (s) => ({ ...s, brand: s.brand.filter((b) => b !== brand) }) });
  }

  if (state.minPrice !== undefined || state.maxPrice !== undefined) {
    const label =
      state.minPrice !== undefined && state.maxPrice !== undefined
        ? `Preço: ${state.minPrice} – ${state.maxPrice}`
        : state.minPrice !== undefined
          ? `Preço: a partir de ${state.minPrice}`
          : `Preço: até ${state.maxPrice}`;
    chips.push({ key: "price", label, without: (s) => ({ ...s, minPrice: undefined, maxPrice: undefined }) });
  }

  return chips;
}

export default function ActiveFilters({
  filters,
  state,
  onChange,
  onClearAll,
}: {
  filters: CatalogV2FiltersResponseApi | null;
  state: CategoryFilterState;
  onChange: (next: CategoryFilterState) => void;
  onClearAll: () => void;
}) {
  const chips = getActiveFilterChips(filters, state);
  if (chips.length === 0) return null;

  return (
    <div className="mb-6 flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={() => onChange(chip.without(state))}
          aria-label={`Remover filtro ${chip.label}`}
          className="flex items-center gap-1.5 border border-neutral-300 px-3 py-1.5 text-xs text-neutral-800 transition-colors hover:border-black"
        >
          {chip.label}
          <X className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
        </button>
      ))}
      <button type="button" onClick={onClearAll} className="ml-1 text-xs font-semibold underline underline-offset-2 hover:text-neutral-500">
        Limpar filtros
      </button>
    </div>
  );
}
