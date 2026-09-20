"use client";

import { BottomSheet } from "@/components/ui/bottom-sheet";
import { SORT_OPTIONS } from "./CollectionControls";
import type { CatalogSort } from "@/lib/catalog-query";

// Single-select list, no Apply/footer — picking an option applies and closes
// immediately, the common pattern for a radio-style sort sheet (unlike the
// Filter sheet, there's nothing to stage across multiple fields).
export default function MobileSortSheet({
  isOpen,
  onClose,
  sort,
  onSortChange,
}: {
  isOpen: boolean;
  onClose: () => void;
  sort: CatalogSort;
  onSortChange: (sort: CatalogSort) => void;
}) {
  function selectSort(value: CatalogSort) {
    onSortChange(value);
    onClose();
  }

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Sort By">
      <ul className="space-y-1">
        {SORT_OPTIONS.map((option) => (
          <li key={option.value}>
            <button
              type="button"
              onClick={() => selectSort(option.value)}
              aria-pressed={option.value === sort}
              className={`block w-full px-2 py-3 text-left text-sm uppercase tracking-wide ${
                option.value === sort ? "font-semibold text-black" : "text-neutral-600"
              }`}
            >
              {option.label}
            </button>
          </li>
        ))}
      </ul>
    </BottomSheet>
  );
}
