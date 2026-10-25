import Link from "next/link";
import type { NavigationNodeResponseApi } from "@/types/api/navigation";

// Title/breadcrumb/count block for /c/[slug] (02_GUIA-PAGINA-CATEGORIA.md §1).
// Sibling to CollectionHeader.tsx (old catalog), not a reuse — the data
// shape (breadcrumb[], banner, scope.productCount) is v2-specific.
export default function CategoryHeader({ node }: { node: NavigationNodeResponseApi }) {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
      <h1 className="font-serif text-4xl uppercase tracking-wide text-neutral-900">{node.banner.title}</h1>
      {node.banner.description && <p className="mt-2 max-w-2xl text-sm text-neutral-600">{node.banner.description}</p>}

      <p className="mt-2 text-xs uppercase tracking-wide text-neutral-400">
        <Link href="/" className="hover:text-neutral-600">
          Home
        </Link>
        {node.breadcrumb.map((crumb) => (
          <span key={crumb.slug}>
            {" / "}
            <Link href={`/c/${crumb.slug}`} className="hover:text-neutral-600">
              {crumb.name}
            </Link>
          </span>
        ))}
        {" / "}
        {node.name}
      </p>

      <p className="mt-3 text-xs text-neutral-500">{node.scope.productCount} produtos</p>
    </div>
  );
}
