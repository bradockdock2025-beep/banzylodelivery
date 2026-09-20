"use client";

import { useState } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import FilterGroupsBody from "./FilterGroupsBody";
import { createDefaultLocalState, type LocalFilterState } from "@/lib/catalog-local";
import type { CatalogFiltersVM, CatalogCategoryOption } from "@/types/view/catalog-filters";

// PLANO-MOBILE-FILTRO-SORT-COLLECTION.md §4: unlike the desktop sidebar
// (every toggle applies immediately to CollectionBody's real filterState),
// this sheet edits its own local draft — nothing reaches the real grid
// until "Apply" is tapped. Counts shown here (e.g. "Nike (12)") reflect the
// catalog as of the last applied state, not a live preview of the
// in-progress edit — same as most e-commerce filter sheets, avoids having
// to simulate a client-side count preview.
export default function MobileFilterSheet({
  isOpen,
  onClose,
  filters,
  categoryOptions,
  activeCategoryId,
  appliedFilterState,
  onApply,
  onSelectSubcategory,
}: {
  isOpen: boolean;
  onClose: () => void;
  filters: CatalogFiltersVM;
  categoryOptions: CatalogCategoryOption[];
  activeCategoryId: string;
  appliedFilterState: LocalFilterState;
  onApply: (state: LocalFilterState) => void;
  onSelectSubcategory: (subcategory: CatalogCategoryOption) => void;
}) {
  const [draft, setDraft] = useState(appliedFilterState);

  // Re-seed the draft from the applied state only on the closed->open
  // transition — never while already open, or every keystroke/toggle would
  // get clobbered back to the applied state. Render-time comparison
  // ("adjusting state when a prop changes", react.dev) instead of a
  // useEffect, same pattern used elsewhere in this codebase.
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) setDraft(appliedFilterState);
  }

  function toggleBrand(value: string) {
    setDraft((prev) => {
      const has = prev.brand.includes(value);
      return { ...prev, brand: has ? prev.brand.filter((v) => v !== value) : [...prev.brand, value], page: 1 };
    });
  }

  function toggleFacet(key: string, value: string) {
    setDraft((prev) => {
      const token = `${key}:${value}`;
      const has = prev.facets.includes(token);
      return { ...prev, facets: has ? prev.facets.filter((f) => f !== token) : [...prev.facets, token], page: 1 };
    });
  }

  function changePrice(min: number, max: number) {
    setDraft((prev) => ({ ...prev, minPrice: min, maxPrice: max, page: 1 }));
  }

  function handleApply() {
    onApply(draft);
    onClose();
  }

  function handleReset() {
    const cleared = createDefaultLocalState();
    setDraft(cleared);
    onApply(cleared);
    onClose();
  }

  // Category is a heavier action (swaps the whole dataset, see
  // CollectionBody.tsx's handleSelectSubcategory) than a simple facet
  // toggle — applies immediately and closes the sheet, same as the desktop
  // sidebar's click today, instead of being staged behind Apply.
  function selectSubcategory(sub: CatalogCategoryOption) {
    onSelectSubcategory(sub);
    onClose();
  }

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title="Filter"
      footer={
        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="flex-1 border border-neutral-300 px-6 py-3 text-xs font-semibold uppercase tracking-wide text-neutral-700 hover:border-neutral-900"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="flex-1 bg-neutral-900 px-6 py-3 text-xs font-semibold uppercase tracking-wide text-white hover:bg-neutral-800"
          >
            Apply
          </button>
        </div>
      }
    >
      <FilterGroupsBody
        filters={filters}
        categoryOptions={categoryOptions}
        activeCategoryId={activeCategoryId}
        selectedBrands={draft.brand}
        selectedFacets={draft.facets}
        selectedMinPrice={draft.minPrice}
        selectedMaxPrice={draft.maxPrice}
        onToggleBrand={toggleBrand}
        onToggleFacet={toggleFacet}
        onPriceChange={changePrice}
        onSelectSubcategory={selectSubcategory}
      />
    </BottomSheet>
  );
}
