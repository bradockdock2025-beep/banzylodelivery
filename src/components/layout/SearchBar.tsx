"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { getSearchSuggestions } from "@/lib/api/search";
import type { SearchSuggestionItemApi } from "@/types/api/search-suggestions";

const DEBOUNCE_MS = 200;

// Wide rounded search field with a typeahead dropdown
// (04_top_navbar.md §1.2) — the navbar's own thing, separate from the
// /search results page's existing local-first full-catalog filtering
// (lib/search-index.ts, SearchResultsBody.tsx), which this does not touch.
// Image search and "Download the app" are explicitly out of scope (§1.2/1.3
// — no backend support / no app).
export default function SearchBar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Prefill with the current query only on the results page itself — the
  // doc's other prefill case (a category page showing that category's name)
  // would need the page's display name threaded down into this globally-
  // mounted component (prop drilling through every route type just for a
  // cosmetic default), so it's deliberately not implemented here.
  const initialQuery = pathname === "/search" ? (searchParams.get("q") ?? "") : "";
  const [query, setQuery] = useState(initialQuery);
  const [suggestions, setSuggestions] = useState<SearchSuggestionItemApi[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<number | null>(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    const requestId = ++requestIdRef.current;
    // getSearchSuggestions short-circuits to [] for a blank query without a
    // network call — always debouncing through it (rather than an early
    // synchronous setSuggestions([]) here) keeps every state update inside
    // the .then() callback, never in the effect body itself.
    debounceRef.current = window.setTimeout(() => {
      getSearchSuggestions(query).then((items) => {
        if (requestIdRef.current !== requestId) return; // stale — a newer keystroke already superseded it
        setSuggestions(items);
      });
    }, DEBOUNCE_MS);
    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, [query]);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setIsOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function submit() {
    const trimmed = query.trim();
    if (!trimmed) return;
    setIsOpen(false);
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    // Home Redesign V2 template: 48px white pill with a hairline border and
    // soft shadow, yellow 60px submit block flush on the right. Width is
    // decided by the parent (Header) — no max-width here.
    <div ref={containerRef} className="relative w-full">
      <div className="flex h-12 items-stretch overflow-hidden rounded-full border border-neutral-200 bg-white shadow-[0_2px_10px_rgba(0,0,0,0.06)]">
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="O que você está procurando?"
          aria-label="Pesquisar"
          className="w-full min-w-0 flex-1 bg-transparent pl-[22px] pr-3 text-sm text-neutral-900 outline-none placeholder:text-neutral-500"
        />
        <button
          type="button"
          onClick={submit}
          aria-label="Pesquisar"
          className="flex w-[60px] shrink-0 items-center justify-center rounded-r-full bg-brand text-black transition hover:brightness-95"
        >
          <Search className="h-[22px] w-[22px]" strokeWidth={2.75} />
        </button>
      </div>

      {isOpen && suggestions.length > 0 && (
        <ul className="absolute left-0 right-0 top-full z-50 mt-2 max-h-96 overflow-y-auto rounded-lg border border-neutral-200 bg-white py-2 shadow-xl">
          {suggestions.map((item) => (
            <li key={item.id}>
              <Link
                href={`/products/${item.slug}`}
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-4 py-2 hover:bg-neutral-50"
              >
                {item.image ? (
                  <Image src={item.image.url} alt={item.image.alt} width={40} height={40} className="h-10 w-10 shrink-0 rounded object-cover" />
                ) : (
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-neutral-100 text-xs text-neutral-400">
                    {item.name.charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="min-w-0 flex-1 truncate text-sm text-neutral-800">{item.name}</span>
                <span className="shrink-0 text-xs text-neutral-500">${item.price}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
