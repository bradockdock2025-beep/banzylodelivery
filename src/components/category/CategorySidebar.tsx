"use client";

import { useState } from "react";
import FilterGroup from "@/components/collection/FilterGroup";
import type { CatalogV2FacetApi, CatalogV2FiltersResponseApi } from "@/types/api/catalog-v2";

const SCROLL_LIST =
  "max-h-64 overflow-y-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

// A value is shown past the first 10 only once "Ver mais" is tapped
// (03_pagina_categoria.md §3 "Listas longas").
const VISIBLE_CAP = 10;

export interface CategoryFilterState {
  categoryId: string;
  /** At most one "key:value"/"key:@range" token per facet key — this page's
   * facets are single-choice (deliberate front decision, see 03 §3: the
   * backend accepts OR/multi too, but the sidebar renders radios). */
  facets: string[];
  /** Brand stays multi-select — unlike facets this was never scoped down to
   * single-choice, and the API's `brand=a&brand=b` repeat-param support
   * (02_GUIA §2) matches the old catalog's existing multi-brand UX. */
  brand: string[];
  minPrice?: number;
  maxPrice?: number;
  belowRetail: boolean;
}

export default function CategorySidebar({
  filters,
  state,
  onChange,
}: {
  filters: CatalogV2FiltersResponseApi;
  state: CategoryFilterState;
  onChange: (next: CategoryFilterState) => void;
}) {
  const selectedBrandSet = new Set(state.brand);
  const facetMap = new Map(state.facets.map((token) => [token.split(":")[0], token.split(":").slice(1).join(":")]));

  function setFacetValue(key: string, rawValue: string | null) {
    const withoutKey = state.facets.filter((token) => !token.startsWith(`${key}:`));
    const next = rawValue === null ? withoutKey : [...withoutKey, `${key}:${rawValue}`];
    onChange({ ...state, facets: next });
  }

  return (
    <div>
      {filters.onSale.count > 0 && (
        <FilterGroup label="Deals & discounts" defaultOpen>
          <label className="flex items-center gap-2 text-sm text-neutral-700">
            <input
              type="checkbox"
              checked={state.belowRetail}
              onChange={(e) => onChange({ ...state, belowRetail: e.target.checked })}
            />
            Em promoção ({filters.onSale.count})
          </label>
        </FilterGroup>
      )}

      {filters.categories.length >= 2 && (
        <FilterGroup label="Categoria" defaultOpen>
          <ul className={`${SCROLL_LIST} space-y-2 text-sm text-neutral-700`}>
            <RadioRow
              label="All"
              checked={!state.categoryId}
              onClick={() => onChange({ ...state, categoryId: "" })}
            />
            {filters.categories.map((c) => (
              <RadioRow
                key={c.id}
                label={c.name}
                count={c.count}
                checked={state.categoryId === c.id}
                onClick={() => onChange({ ...state, categoryId: c.id })}
              />
            ))}
          </ul>
        </FilterGroup>
      )}

      {filters.facets.map((facet) => (
        <FilterGroup key={facet.key} label={facet.name} defaultOpen={facet.defaultExpanded}>
          <FacetBody facet={facet} selectedValue={facetMap.get(facet.key) ?? null} onSelect={(v) => setFacetValue(facet.key, v)} />
        </FilterGroup>
      ))}

      {filters.brands.length > 0 && (
        <FilterGroup label="Marca" defaultOpen={state.brand.length > 0}>
          <ul className={`${SCROLL_LIST} space-y-2 text-sm text-neutral-700`}>
            {filters.brands.map((b) => (
              <li key={b.value}>
                <label className="flex w-full items-center justify-between gap-2 text-left hover:text-black">
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedBrandSet.has(b.value)}
                      onChange={() => {
                        const has = selectedBrandSet.has(b.value);
                        const brand = has ? state.brand.filter((v) => v !== b.value) : [...state.brand, b.value];
                        onChange({ ...state, brand });
                      }}
                    />
                    {b.label}
                  </span>
                  <span className="text-neutral-400">{b.count}</span>
                </label>
              </li>
            ))}
          </ul>
        </FilterGroup>
      )}

      <FilterGroup label="Preço">
        {/* Keyed on the applied range so the typed text resets whenever the
         * range changes from outside (a chip removed, "Limpar filtros"). */}
        <PriceFields
          key={`${state.minPrice ?? ""}-${state.maxPrice ?? ""}`}
          minPrice={state.minPrice}
          maxPrice={state.maxPrice}
          onApply={(minPrice, maxPrice) => onChange({ ...state, minPrice, maxPrice })}
        />
      </FilterGroup>
    </div>
  );
}

function FacetBody({
  facet,
  selectedValue,
  onSelect,
}: {
  facet: CatalogV2FacetApi;
  selectedValue: string | null;
  onSelect: (value: string | null) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  if (facet.dataType === "number" && facet.ranges) {
    const visible = expanded ? facet.ranges : facet.ranges.slice(0, VISIBLE_CAP);
    return (
      <ul className={`${SCROLL_LIST} space-y-2 text-sm text-neutral-700`}>
        <RadioRow label="All" checked={selectedValue === null} onClick={() => onSelect(null)} />
        {visible.map((r) => (
          <RadioRow
            key={r.key}
            label={facet.unit ? `${r.label}` : r.label}
            count={r.count}
            checked={selectedValue === `@${r.key}`}
            disabled={r.count === 0 && selectedValue !== `@${r.key}`}
            onClick={() => onSelect(`@${r.key}`)}
          />
        ))}
        {!expanded && facet.ranges.length > VISIBLE_CAP && (
          <li>
            <button type="button" onClick={() => setExpanded(true)} className="text-xs font-semibold underline">
              Ver mais
            </button>
          </li>
        )}
      </ul>
    );
  }

  const values = facet.values ?? [];
  const visible = expanded ? values : values.slice(0, VISIBLE_CAP);

  return (
    <ul className={`${SCROLL_LIST} space-y-2 text-sm text-neutral-700`}>
      <RadioRow label="All" checked={selectedValue === null} onClick={() => onSelect(null)} />
      {visible.map((v) => (
        <RadioRow
          key={v.value}
          label={v.label}
          count={v.count}
          checked={selectedValue === v.value}
          disabled={v.count === 0 && selectedValue !== v.value}
          swatchHex={facet.display === "swatch" ? v.extra?.hex : undefined}
          onClick={() => onSelect(v.value)}
        />
      ))}
      {!expanded && values.length > VISIBLE_CAP && (
        <li>
          <button type="button" onClick={() => setExpanded(true)} className="text-xs font-semibold underline">
            Ver mais
          </button>
        </li>
      )}
    </ul>
  );
}

function RadioRow({
  label,
  count,
  checked,
  disabled = false,
  swatchHex,
  onClick,
}: {
  label: string;
  count?: number;
  checked: boolean;
  disabled?: boolean;
  swatchHex?: string;
  onClick: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        aria-pressed={checked}
        className={`flex w-full items-center justify-between gap-2 text-left ${
          disabled ? "text-neutral-300" : "hover:text-black"
        }`}
      >
        <span className="flex items-center gap-2">
          <span
            aria-hidden
            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
              checked ? "border-black" : "border-neutral-300"
            }`}
          >
            {checked && <span className="h-2 w-2 rounded-full bg-black" />}
          </span>
          {swatchHex && <span aria-hidden className="h-3.5 w-3.5 rounded-full border border-neutral-300" style={{ background: swatchHex }} />}
          {label}
        </span>
        {count !== undefined && <span className="text-neutral-400">{count}</span>}
      </button>
    </li>
  );
}

function PriceFields({
  minPrice,
  maxPrice,
  onApply,
}: {
  minPrice?: number;
  maxPrice?: number;
  onApply: (min: number | undefined, max: number | undefined) => void;
}) {
  const [minText, setMinText] = useState(minPrice !== undefined ? String(minPrice) : "");
  const [maxText, setMaxText] = useState(maxPrice !== undefined ? String(maxPrice) : "");

  function apply() {
    const min = minText.trim() === "" ? undefined : Number(minText);
    const max = maxText.trim() === "" ? undefined : Number(maxText);
    onApply(Number.isFinite(min as number) ? min : undefined, Number.isFinite(max as number) ? max : undefined);
  }

  return (
    <div className="flex items-center gap-2 text-sm text-neutral-700">
      <input
        type="text"
        inputMode="numeric"
        placeholder="Min"
        value={minText}
        onChange={(e) => setMinText(e.target.value.replace(/[^0-9]/g, ""))}
        className="w-full min-w-0 border border-neutral-300 px-3 py-2 text-center outline-none"
      />
      <span className="text-neutral-400">–</span>
      <input
        type="text"
        inputMode="numeric"
        placeholder="Max"
        value={maxText}
        onChange={(e) => setMaxText(e.target.value.replace(/[^0-9]/g, ""))}
        className="w-full min-w-0 border border-neutral-300 px-3 py-2 text-center outline-none"
      />
      <button type="button" onClick={apply} className="shrink-0 border border-black px-3 py-2 text-xs font-semibold uppercase">
        OK
      </button>
    </div>
  );
}
