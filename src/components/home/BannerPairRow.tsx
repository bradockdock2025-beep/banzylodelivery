import Link from "next/link";
import { SITE_CONTAINER } from "@/components/layout/site-container";
import { resolveAdminHref } from "@/lib/api/resolve-href";
import { googleFontHref } from "@/lib/banner-font";
import type { PairBannerApi } from "@/types/api/home-layout";

// "bannerPair" block of GET /home/layout (GUIA_FRONTEND_LOJA_HOME_LAYOUT.md
// §3): always exactly two cards, side by side on wide screens and stacked on
// phones. Each card is text on white (left half) + image (right half).
// The CTA uses the store's ink/yellow instead of the reference's blue —
// promo UI stays in the site identity (same call as SuperOfertas).
export default function BannerPairRow({
  id,
  leftWidthPercent,
  banners,
}: {
  id: string;
  /** Left column share on wide screens (20–80); phones always stack. */
  leftWidthPercent: number;
  banners: [PairBannerApi, PairBannerApi];
}) {
  // fr units keep the admin's proportion while leaving room for the gap
  // (plain % + gap would overflow the row). Applied from lg via the CSS var.
  const columns = { "--pair-columns": `${leftWidthPercent}fr ${100 - leftWidthPercent}fr` } as React.CSSProperties;
  return (
    <section aria-labelledby={`home-block-${id}`} className="bg-white">
      <h2 id={`home-block-${id}`} className="sr-only">
        {banners[0].title} · {banners[1].title}
      </h2>
      <ul
        className={`${SITE_CONTAINER} grid grid-cols-1 gap-4 pb-8 lg:grid-cols-[var(--pair-columns)] lg:gap-5 lg:pb-10`}
        style={columns}
      >
        {banners.map((banner) => (
          <li key={banner.id}>
            <PairCard banner={banner} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function PairCard({ banner }: { banner: PairBannerApi }) {
  const ctaHref = resolveAdminHref(banner.ctaLink);
  // Whole card → href, else the CTA's link; neither → no link.
  const cardHref = resolveAdminHref(banner.href) ?? ctaHref;
  const showCta = Boolean(banner.ctaText && ctaHref);
  const mobileImage = banner.mobileImageUrl ?? banner.imageUrl;
  // Admin styling — each field falls back to the default look when null.
  const fontHref = googleFontHref(banner.fontFamily);
  const textFont = banner.fontFamily ? { fontFamily: banner.fontFamily } : undefined;
  const hasCustomButton = Boolean(banner.buttonBackgroundColor || banner.buttonTextColor);

  return (
    // Wide screens: one fixed card height for the whole row — the height a
    // 50/50 row always had (square image = half a card) — so custom widths
    // don't make one card much taller than the other. Phones keep the
    // square image's natural height.
    <div className="group relative flex h-full overflow-hidden rounded-[3px] border border-neutral-200 bg-white lg:h-[calc((min(100vw,1774px)-4.25rem)/4)] xl:h-[calc((min(100vw,1774px)-8.25rem)/4)]">
      {/* Full-card link sits under the content, so the CTA can be its own
       * link without nesting one <a> inside another. */}
      {cardHref && (
        <Link
          href={cardHref}
          aria-label={banner.title}
          className="absolute inset-0 z-0 rounded-[3px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        />
      )}

      {/* React 19 hoists this stylesheet into <head> and loads it once. */}
      {fontHref && <link rel="stylesheet" href={fontHref} precedence="default" />}

      <div
        className="pointer-events-none relative z-10 flex w-1/2 flex-col justify-center gap-2 p-5 sm:p-7 lg:p-8"
        style={banner.backgroundColor ? { backgroundColor: banner.backgroundColor } : undefined}
      >
        {banner.eyebrow && (
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-500 sm:text-xs" style={textFont}>
            {banner.eyebrow}
          </p>
        )}
        <h3 className="line-clamp-2 text-lg font-extrabold uppercase leading-tight text-ink sm:text-xl lg:text-2xl" style={textFont}>
          {banner.title}
        </h3>
        {showCta && (
          <Link
            href={ctaHref!}
            // Custom colors replace the ink/yellow hover swap with a soft dim.
            className={`pointer-events-auto mt-2 w-fit rounded-md px-4 py-2 text-sm font-semibold transition-colors ${
              hasCustomButton ? "bg-ink text-white hover:opacity-85" : "bg-ink text-white hover:bg-brand hover:text-ink"
            }`}
            style={
              hasCustomButton
                ? {
                    ...(banner.buttonBackgroundColor && { backgroundColor: banner.buttonBackgroundColor }),
                    ...(banner.buttonTextColor && { color: banner.buttonTextColor }),
                  }
                : undefined
            }
          >
            {banner.ctaText}
          </Link>
        )}
      </div>

      <div className="relative z-10 w-1/2 pointer-events-none">
        <picture>
          {mobileImage !== banner.imageUrl && <source media="(max-width: 1023px)" srcSet={mobileImage} />}
          <img
            src={banner.imageUrl}
            alt={banner.altText ?? banner.title}
            width={banner.imageWidth ?? undefined}
            height={banner.imageHeight ?? undefined}
            loading="lazy"
            className="aspect-square h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] lg:aspect-auto"
          />
        </picture>
      </div>
    </div>
  );
}
