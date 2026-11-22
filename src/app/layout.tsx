import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { getMenu } from "@/lib/api/navigation";
import { getTopBar } from "@/lib/api/topbar";
import { getMainNav, withMenuShortcuts } from "@/lib/api/main-nav";
import { getSiteConfig } from "@/lib/api/site-config";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale } from "@/lib/locale";
import { CatalogCacheProvider } from "@/components/providers/CatalogCacheProvider";
import { CartProvider } from "@/components/providers/CartProvider";
import { CustomerAuthProvider } from "@/components/providers/CustomerAuthProvider";
import { SiteFeaturesProvider } from "@/components/providers/SiteFeaturesProvider";
import CartDrawer from "@/components/cart/CartDrawer";
import CheckoutModal from "@/components/checkout/CheckoutModal";
import RefLinkCapture from "@/components/coupons/RefLinkCapture";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Banzylo",
  description:
    "Shop sneakers, apparel and accessories from Jordan, Nike, Chrome Hearts, Rhude and more at Banzylo.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // LanguageSelector.tsx writes this cookie then does a full reload — the
  // simplest way to guarantee every already-mounted client component (e.g.
  // CategoryPageBody.tsx, which copies its initial props into local state
  // once and would otherwise ignore a fresh-locale re-render) picks up the
  // new locale, not just the parts of the tree that read props fresh.
  const cookieStore = await cookies();
  const localeCookie = cookieStore.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(localeCookie) ? localeCookie : DEFAULT_LOCALE;

  // The Header applies to every route, not just the home page, so
  // this fetch lives in the root layout rather than app/page.tsx. One
  // GET /navigation/menu feeds both CategoryBar and MegaMenu (same object,
  // never fetched twice) — GUIDE-CATALOGO-V2/01_GUIA-MENU.md. topBar,
  // mainNav and siteConfig all read the same cached GET /site/config.
  const [menu, topBar, mainNav, siteConfig] = await Promise.all([
    getMenu(locale),
    getTopBar(),
    getMainNav(),
    getSiteConfig(),
  ]);
  const { features, logo } = siteConfig.header;

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <SiteFeaturesProvider features={features}>
          <CatalogCacheProvider>
            <CustomerAuthProvider>
              <CartProvider>
                <Header
                  menu={menu}
                  topBar={topBar}
                  mainNav={withMenuShortcuts(mainNav, menu)}
                  logo={logo}
                  locale={locale}
                />
                <main className="flex-1">{children}</main>
                <Footer contact={topBar?.contact ?? null} />
                <RefLinkCapture />
                {features.cart.enabled && (
                  <>
                    <CartDrawer />
                    <CheckoutModal />
                  </>
                )}
              </CartProvider>
            </CustomerAuthProvider>
          </CatalogCacheProvider>
        </SiteFeaturesProvider>
      </body>
    </html>
  );
}
