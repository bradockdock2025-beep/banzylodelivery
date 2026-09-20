import FilterGroupsBody, { type FilterGroupsBodyProps } from "./FilterGroupsBody";

// Correcao-da-Collection-Page.md: brand/facet/category são todos "filtros"
// no exemplo do próprio guia (§21: "Category: Headwear" + "Color: Blue"
// lado a lado, nenhum dos dois pode derrubar a página) — nenhum deles usa
// <Link href> mais. Todos viram onClick puro que atualiza o state em
// CollectionBody.tsx, que decide se resolve local ou busca em background
// sem nunca desmontar a sidebar/grid.
//
// Desktop-only (lg: and up) — below that, the same accordion content
// (FilterGroupsBody) lives inside MobileFilterSheet.tsx's bottom sheet
// instead, triggered by CollectionControls' "Filter" button. `hidden lg:block`
// keeps both in the DOM without ever showing both at once, no JS media query
// needed. PLANO-MOBILE-FILTRO-SORT-COLLECTION.md.
export default function FilterSidebar(props: FilterGroupsBodyProps) {
  return (
    <aside className="hidden w-full lg:block lg:w-56 lg:shrink-0">
      <FilterGroupsBody {...props} />
    </aside>
  );
}
