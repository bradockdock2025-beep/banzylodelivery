import { getCategories } from "@/lib/api/categories";
import SellForm from "@/components/sell/SellForm";
import type { CategoryApi } from "@/types/api/category";

// "Vender o seu item" — GUIA-FRONTEND-LOJA-SELLER-SUBMISSIONS-2026-10-11.md.
// Backend endpoint isn't deployed to production yet (guide's own note) —
// pointed at by Header.tsx's "Sell" nav item, which used to go to an
// external site before this existed.

// Flattens the tree into "Parent / Child" labels so a deep category still
// reads clearly in a single-level <select> — the API wants a leaf-or-root
// categoryId either way, no reason to force sellers through the full tree UI.
function buildCategoryOptions(tree: CategoryApi[]): { id: string; label: string }[] {
  const options: { id: string; label: string }[] = [];
  function walk(nodes: CategoryApi[], path: string[]) {
    for (const node of nodes) {
      const label = [...path, node.name].join(" / ");
      options.push({ id: node.id, label });
      walk(node.children, [...path, node.name]);
    }
  }
  walk(tree, []);
  return options;
}

export default async function SellPage() {
  const categories = await getCategories();

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-semibold text-neutral-900">Sell Your Item</h1>
      <p className="mt-2 text-sm text-neutral-500">
        Tell us about your item in two quick steps — we&apos;ll review it and follow up by email.
      </p>
      <SellForm categoryOptions={buildCategoryOptions(categories)} />
    </div>
  );
}
