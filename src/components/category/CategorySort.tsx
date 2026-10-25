"use client";

import type { CatalogSort } from "@/lib/catalog-query";

// "Sort by" — 3 joined buttons (03_pagina_categoria.md §4), replaces the old
// catalog's dropdown (CollectionControls.tsx) for this page only.
export default function CategorySort({ sort, onChange }: { sort: CatalogSort; onChange: (sort: CatalogSort) => void }) {
  const isPriceActive = sort === "price_asc" || sort === "price_desc";

  return (
    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide">
      <span className="text-neutral-400">Sort by:</span>
      <div className="flex border border-neutral-300">
        <SortButton active={sort === "relevance"} onClick={() => onChange("relevance")}>
          Best Match
        </SortButton>
        <SortButton active={sort === "best_selling"} onClick={() => onChange("best_selling")}>
          Orders
        </SortButton>
        <SortButton
          active={isPriceActive}
          onClick={() => onChange(sort === "price_asc" ? "price_desc" : "price_asc")}
        >
          Price {sort === "price_desc" ? "↓" : "↑"}
        </SortButton>
      </div>
    </div>
  );
}

function SortButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`border-r border-neutral-300 px-3 py-2 last:border-r-0 ${active ? "bg-black text-white" : "hover:bg-neutral-100"}`}
    >
      {children}
    </button>
  );
}
