"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Heart, Menu, ShoppingCart } from "lucide-react";
import TopBar from "./TopBar";
import CategoryBar from "./CategoryBar";
import MegaMenu from "./MegaMenu";
import MegaMenuMobile from "./MegaMenuMobile";
import SearchBar from "./SearchBar";
import { SITE_CONTAINER } from "./site-container";
import type { NavigationMenuResponseApi } from "@/types/api/navigation";
import type { TopBarConfigApi } from "@/types/api/topbar";
import type { MainNavConfigApi } from "@/types/api/main-nav";
import type { SiteLogoApi } from "@/types/api/site-config";
import type { Locale } from "@/lib/locale";
import { useCart } from "@/components/providers/CartProvider";
import { useCustomerAuth } from "@/components/providers/CustomerAuthProvider";
import { useSiteFeatures } from "@/components/providers/SiteFeaturesProvider";
import { prefetchSearchIndex } from "@/lib/search-index";
import { FAVORITES_HREF, useFavoritesCount } from "@/lib/placeholder/favorites";

// Hover-open/close delays from the AliExpress reference
// (02_mega_menu_all_categories.md §1) — long enough that the mouse passing
// over the button on its way elsewhere doesn't flash the menu open, short
// enough to feel responsive once the user actually stops on it.
const OPEN_DELAY_MS = 150;
const CLOSE_DELAY_MS = 300;
// A click this soon after a hover-open confirms the menu instead of closing
// it: people often rest on the button (menu opens at 150ms) and then click
// out of habit — toggling shut at that moment felt broken.
const HOVER_CLICK_GRACE_MS = 500;

export default function Header({
  menu,
  topBar,
  mainNav,
  logo,
  locale,
}: {
  menu: NavigationMenuResponseApi;
  // null = the admin switched the black bar off.
  topBar: TopBarConfigApi | null;
  mainNav: MainNavConfigApi;
  logo: SiteLogoApi;
  locale: Locale;
}) {
  const { favoritesEnabled, cartEnabled } = useSiteFeatures();
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);
  const openTimer = useRef<number | null>(null);
  const closeTimer = useRef<number | null>(null);
  const hoverOpenedAt = useRef(0);

  // Close on any route change, not only when one of the menu's own links is
  // clicked (back/forward, a link elsewhere on the page, a programmatic
  // redirect…). Render-time "adjust state when a value changes" (react.dev),
  // same pattern MegaMenu uses, rather than a useEffect+setState.
  const pathname = usePathname();
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setIsMegaMenuOpen(false);
  }

  const clearTimers = () => {
    if (openTimer.current) window.clearTimeout(openTimer.current);
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  };

  const scheduleOpen = useCallback(() => {
    clearTimers();
    openTimer.current = window.setTimeout(() => {
      hoverOpenedAt.current = Date.now();
      setIsMegaMenuOpen(true);
    }, OPEN_DELAY_MS);
  }, []);

  const scheduleClose = useCallback(() => {
    clearTimers();
    closeTimer.current = window.setTimeout(() => setIsMegaMenuOpen(false), CLOSE_DELAY_MS);
  }, []);

  const toggleMegaMenu = useCallback(() => {
    clearTimers();
    if (!isMegaMenuOpen) {
      hoverOpenedAt.current = 0;
      setIsMegaMenuOpen(true);
      return;
    }
    if (Date.now() - hoverOpenedAt.current < HOVER_CLICK_GRACE_MS) return;
    setIsMegaMenuOpen(false);
  }, [isMegaMenuOpen]);

  const closeMegaMenu = useCallback(() => {
    clearTimers();
    setIsMegaMenuOpen(false);
  }, []);

  useEffect(() => clearTimers, []);

  // Warm the local-first search index (lib/search-index.ts) in the
  // background so /search's catalog is usually already cached by the time
  // someone clicks the icon — same idle-callback/timeout-fallback pattern as
  // CollectionsPrefetch.tsx, just a single request instead of a batch.
  useEffect(() => {
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(() => prefetchSearchIndex(), { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const timeoutId = window.setTimeout(() => prefetchSearchIndex(), 1000);
    return () => window.clearTimeout(timeoutId);
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-white text-black">
      {topBar && <TopBar config={topBar} />}

      {/* Desktop/tablet top row — Home Redesign V2 template, measured at
       * 1774px: 98px tall; logo, 124px gap, 771px search pill, then the
       * Favoritos/Carrinho actions pushed right with a hairline under them.
       * Search and actions grow/shrink from their template widths (771/538)
       * so the proportions hold on narrower screens. Account lives in the
       * TopBar ("Entrar / Registrar") and language moves to the nav row. */}
      <div className={`${SITE_CONTAINER} hidden h-[98px] items-center sm:flex`}>
        <SiteLogo logo={logo} variant="desktop" />

        <div className="ml-6 min-w-0 max-w-[771px] flex-[1_1_771px] lg:ml-10 xl:ml-[114px]">
          <SearchBar />
        </div>

        <div className="relative flex min-w-fit flex-[1_1_538px] items-center justify-end gap-10 self-stretch pl-6 pr-[14px] lg:gap-[57px]">
          {favoritesEnabled && <FavoritesBlock />}
          {cartEnabled && <CartBlock />}
          <span aria-hidden className="absolute bottom-[5px] left-6 right-0 hidden h-px bg-neutral-200/70 lg:block" />
        </div>
      </div>

      {/* Mobile (04_top_navbar.md §3, proposal — not shown in the AliExpress
       * notes): row 1 is ☰ + logo + account icon + cart icon, row 2 is the
       * search field full width. The ☰ here opens the same mega-menu as
       * CategoryBar's own button; CategoryBar hides its own trigger below
       * sm so there's only ever one hamburger on screen. Language lives
       * inside the mega-menu panel itself (MegaMenuMobile.tsx) on mobile. */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:hidden">
        <button
          type="button"
          onClick={toggleMegaMenu}
          aria-expanded={isMegaMenuOpen}
          aria-label="Todas as Categorias"
        >
          <Menu className="h-6 w-6" />
        </button>
        <SiteLogo logo={logo} variant="mobile" />
        <div className="flex items-center gap-4">
          <AccountLink />
          {cartEnabled && <CartButton />}
        </div>
      </div>
      <div className="px-4 pb-3 sm:hidden">
        <SearchBar />
      </div>

      <div className="relative">
        <CategoryBar
          mainNav={mainNav}
          locale={locale}
          isMegaMenuOpen={isMegaMenuOpen}
          onButtonClick={toggleMegaMenu}
          onButtonHoverStart={scheduleOpen}
          onButtonHoverEnd={clearTimers}
        />
        {/* Closing can't rely on this wrapper's onMouseLeave: MegaMenu's own
         * fixed full-viewport overlay is a DOM descendant of this div, so
         * the mouse is always "still inside" it for bubbling purposes no
         * matter where on screen it goes — onMouseLeave here would never
         * fire while the menu is open. Instead MegaMenu schedules the close
         * itself (entering its overlay = outside the real UI) and cancels it
         * on its own panel (onPanelMouseEnter). */}
        <MegaMenu
          menu={menu}
          isOpen={isMegaMenuOpen}
          onClose={closeMegaMenu}
          onPanelMouseEnter={clearTimers}
          onOverlayMouseEnter={scheduleClose}
        />
      </div>
      <MegaMenuMobile menu={menu} isOpen={isMegaMenuOpen} onClose={closeMegaMenu} locale={locale} />
    </header>
  );
}

// header.logo of GET /site/config (GUIA_FRONTEND_LOJA_BANNERS_E_CONFIG_SITE.md
// §2.5): enabled + imageUrl → the API image; enabled without imageUrl → the
// bundled PNG; disabled → the store name as text.
function SiteLogo({ logo, variant }: { logo: SiteLogoApi; variant: "desktop" | "mobile" }) {
  const isDesktop = variant === "desktop";
  if (!logo.enabled) {
    return (
      <Link href="/" className={`shrink-0 font-bold tracking-tight text-ink ${isDesktop ? "text-3xl lg:text-4xl" : "text-2xl"}`}>
        {logo.altText}
      </Link>
    );
  }

  const sizeClass = isDesktop ? "h-[52px] w-auto lg:h-[63px]" : "h-10 w-auto";
  if (logo.imageUrl) {
    const src = isDesktop ? logo.imageUrl : (logo.mobileImageUrl ?? logo.imageUrl);
    return (
      <Link href="/" className="shrink-0">
        <Image src={src} alt={logo.altText} width={logo.width} height={logo.height} className={sizeClass} priority />
      </Link>
    );
  }

  // The bundled PNG has ~10px of white padding left of the mark; on desktop
  // the negative margin lines the visible logo up with the container edge.
  return (
    <Link href="/" className={isDesktop ? "-ml-[10px] shrink-0" : "flex items-center gap-2"}>
      <Image src="/brand/Bbanzylo.png" alt={logo.altText} width={249} height={63} className={sizeClass} priority />
    </Link>
  );
}

// Logged in -> /account, logged out -> /login. `isLoading` (the initial
// silent-refresh check) keeps the pre-login href so a returning logged-in
// visitor never sees a flash of the "/login" link before the session
// restores — landing on /login while already logged in is harmless either
// way, unlike bouncing straight to /account before the check resolves.
function AccountLink() {
  const { customer, isLoading } = useCustomerAuth();
  const href = !isLoading && customer ? "/account" : "/login";
  return (
    <Link href={href} aria-label="Account">
      <AccountIcon />
    </Link>
  );
}

function AccountIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 3.5-7 8-7s8 3 8 7" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M6 6h15l-1.5 9h-12z" />
      <path d="M6 6 5 3H2" />
      <circle cx="9" cy="20" r="1" />
      <circle cx="18" cy="20" r="1" />
    </svg>
  );
}

// Mobile cart trigger — icon + badge only (room is tight next to ☰/logo/account).
function CartButton() {
  const { count, openDrawer } = useCart();
  return (
    <button type="button" onClick={openDrawer} aria-label={`Cart (${count})`} className="relative">
      <CartIcon />
      <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-semibold leading-none text-black">
        {count}
      </span>
    </button>
  );
}

// Desktop Favoritos / Carrinho (Home Redesign V2 template): 28px outline
// icon, 16px label, 19px yellow count badge riding the label's top-right
// corner. The badge always shows, "0" included, as in the template. Below
// lg (not in the template) the label is dropped to give the search room and
// the badge moves onto the icon instead.
function FavoritesBlock() {
  const count = useFavoritesCount();
  return (
    <Link href={FAVORITES_HREF} aria-label={`Favoritos (${count})`} className="flex items-center gap-4 hover:text-black/70">
      <HeaderActionContent icon={<Heart className="h-7 w-7" strokeWidth={2.25} aria-hidden />} label="Favoritos" count={count} />
    </Link>
  );
}

function CartBlock() {
  const { count, openDrawer } = useCart();
  return (
    <button type="button" onClick={openDrawer} aria-label={`Carrinho (${count})`} className="flex items-center gap-4 hover:text-black/70">
      <HeaderActionContent icon={<ShoppingCart className="h-7 w-7" strokeWidth={2.25} aria-hidden />} label="Carrinho" count={count} />
    </button>
  );
}

function HeaderActionContent({ icon, label, count }: { icon: ReactNode; label: string; count: number }) {
  return (
    <>
      <span className="relative">
        {icon}
        <CountBadge count={count} className="-right-2.5 -top-2 lg:hidden" />
      </span>
      <span className="relative hidden text-base text-neutral-900 lg:block">
        {label}
        <CountBadge count={count} className="left-[calc(100%+2px)] -top-[13px]" />
      </span>
    </>
  );
}

function CountBadge({ count, className }: { count: number; className: string }) {
  return (
    <span
      className={`absolute flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-brand px-1 text-[11px] font-semibold leading-none text-black ${className}`}
    >
      {count}
    </span>
  );
}
