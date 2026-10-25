import Link from "next/link";

// Institutional links (Contact, Sell, Inquire) have no backend nav entry and
// no place in the new AliExpress-matched CategoryBar (01_barra_categorias.md
// — that row is strictly "All Categories" + category links + arrows). Kept
// as a thin utility row above the logo/search/account row instead, so the
// rest of the header can match the reference pixel-for-pixel without losing
// access to these pages — decided with the user 2026-10-18
// (PLANO-NAVEGACAO-ALIEXPRESS.md §1.1 follow-up).
const UTILITY_LINKS = [
  { label: "Contact", href: "/contact" },
  { label: "Sell", href: "/sell" },
  { label: "Inquire", href: "/inquire" },
];

export default function UtilityBar() {
  return (
    <div className="border-b border-black/10 bg-neutral-50">
      <div className="mx-auto flex max-w-7xl justify-end gap-4 px-4 py-1.5 text-[10px] font-medium uppercase tracking-wide text-black/60 sm:gap-5 sm:px-6 sm:text-[11px]">
        {UTILITY_LINKS.map((link) => (
          <Link key={link.label} href={link.href} className="hover:text-black">
            {link.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
