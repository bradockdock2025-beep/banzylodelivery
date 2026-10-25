"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { PointerEvent } from "react";
import { ChevronDown, Menu } from "lucide-react";
import type { MainNavConfigApi, MainNavLinkApi } from "@/types/api/main-nav";
import type { Locale } from "@/lib/locale";
import LanguageSelector from "./LanguageSelector";
import { SITE_CONTAINER } from "./site-container";

// Header nav row (Home Redesign V2 template §5), measured at 1774px: 50px
// tall; yellow 289px "Todas as Categorias" tab flush with the row's bottom
// edge, 66px gap, curated links ~46px apart with a yellow underline on the
// active one (14px labels), region selector on the right. Product categories are no
// longer listed here — they live only inside the mega-menu this button
// opens. The button's open state (hover timers included) lives in
// Header.tsx so it can be shared with MegaMenu/MegaMenuMobile.
export default function CategoryBar({
  mainNav,
  locale,
  isMegaMenuOpen,
  onButtonClick,
  onButtonHoverStart,
  onButtonHoverEnd,
}: {
  mainNav: MainNavConfigApi;
  locale: Locale;
  isMegaMenuOpen: boolean;
  onButtonClick: () => void;
  onButtonHoverStart: () => void;
  onButtonHoverEnd: () => void;
}) {
  const pathname = usePathname();

  // Hover-to-open is a mouse affordance only. On touch/pen a tap also fires
  // pointerenter right before click, which used to open the menu and then
  // immediately toggle it shut again.
  const onPointerEnter = (e: PointerEvent) => e.pointerType === "mouse" && onButtonHoverStart();
  const onPointerLeave = (e: PointerEvent) => e.pointerType === "mouse" && onButtonHoverEnd();

  return (
    // relative z-50: MegaMenu.tsx's full-viewport overlay (fixed, z-40) is a
    // DOM sibling rendered right after this bar — without its own stacking
    // context the overlay would sit on top of the button and swallow the
    // click that's meant to close the menu.
    <div className="relative z-50 bg-white">
      <div className={`${SITE_CONTAINER} flex h-[50px] items-stretch`}>
        {/* Hidden below sm: the header's mobile row has its own ☰ opening
         * the same menu — two hamburgers inches apart would be redundant. */}
        <button
          type="button"
          onClick={onButtonClick}
          onPointerEnter={onPointerEnter}
          onPointerLeave={onPointerLeave}
          aria-expanded={isMegaMenuOpen}
          aria-controls="mega-menu-panel"
          aria-haspopup="true"
          className={`hidden shrink-0 items-center justify-between gap-5 rounded-t-md px-[17px] text-[15px] font-semibold text-ink transition-[filter] hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:flex lg:w-[260px] 3xl:w-[289px] ${
            isMegaMenuOpen ? "bg-brand brightness-95" : "bg-brand"
          }`}
        >
          <span className="flex items-center gap-5">
            <Menu className="h-5 w-5" strokeWidth={2.5} aria-hidden />
            Todas as Categorias
          </span>
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-200 ${isMegaMenuOpen ? "rotate-180" : ""}`}
            strokeWidth={2.75}
            aria-hidden
          />
        </button>

        <nav aria-label="Navegação principal" className="min-w-0 flex-1 sm:ml-6 3xl:ml-[66px]">
          <ul className="flex h-full items-stretch gap-6 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] xl:gap-7 3xl:gap-[46px] [&::-webkit-scrollbar]:hidden">
            {mainNav.links.map((link) => (
              <li key={link.href} className="flex shrink-0">
                <MainNavItem link={link} isActive={isActiveLink(link.href, pathname)} />
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden shrink-0 items-center pl-6 pr-2.5 sm:flex">
          <LanguageSelector locale={locale} region={mainNav.region} />
        </div>
      </div>
    </div>
  );
}

function MainNavItem({ link, isActive }: { link: MainNavLinkApi; isActive: boolean }) {
  return (
    <Link
      href={link.href}
      aria-current={isActive ? "page" : undefined}
      className="relative flex items-center whitespace-nowrap text-sm font-medium text-ink hover:text-black/70"
    >
      {link.label}
      {link.badge && (
        <span className="ml-[10px] flex h-[17px] items-center rounded-full bg-[#e5141b] px-[7px] text-[11px] font-semibold leading-none text-white">
          {link.badge}
        </span>
      )}
      {isActive && <span aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] bg-brand" />}
    </Link>
  );
}

// "/" only matches the home page itself; any other link also stays active on
// its sub-routes (e.g. /offers/123 keeps "Ofertas" underlined).
function isActiveLink(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
