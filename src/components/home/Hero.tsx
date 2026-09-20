import Link from "next/link";
import type { HeroApi } from "@/types/api/hero";
import { resolveHeroCtaHref } from "@/lib/api/resolve-href";

// A 200 response body of `null` from GET /homepage/hero is valid (hero
// disabled) — fall back to the original local asset/copy rather than break.
export default function Hero({ hero }: { hero: HeroApi | null }) {
  const image = hero?.desktopImage ?? "/hero/BZ-HERO.png";
  const eyebrow = hero?.eyebrow ?? "HŸP MIAMI";
  const title = hero?.title ?? "The Curated Standard";
  const ctaLabel = hero?.ctaLabel ?? "Find Your Style";
  const ctaHref = resolveHeroCtaHref(hero?.ctaHref, "/collections/sneakers");

  return (
    <section className="relative hidden h-[55vh] min-h-[420px] max-h-[600px] items-end overflow-hidden bg-black sm:flex">
      {/* Plain <img>, not next/image: this src can be a remote Supabase URL
          from the API, and next/image's dev-mode config resolution has a
          confirmed cold-start race that can wrongly reject a valid remote
          host on the very first render after a server restart. A plain
          <img> never goes through that validation, so it can't fail.
          `loading="lazy"` also means mobile (section hidden below `sm:`)
          never actually downloads this image — a display:none ancestor
          keeps it out of the browser's lazy-load trigger entirely, unlike a
          plain eager <img> which would fetch regardless of CSS visibility. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image}
        alt="Banzylo lifestyle"
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(180deg, rgba(54,54,54,0.2), rgba(4,4,4,0.65) 100%)",
        }}
      />
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-12 text-white sm:px-6">
        <p className="text-xs font-medium uppercase tracking-[0.25em] text-white/80">{eyebrow}</p>
        <h1 className="mt-3 max-w-xl text-3xl font-light tracking-tight sm:text-5xl">{title}</h1>
        {ctaLabel && (
          <Link
            href={ctaHref}
            className="mt-6 inline-block border border-white px-6 py-2.5 text-xs font-medium uppercase tracking-[0.15em] text-white transition hover:bg-white hover:text-black"
          >
            {ctaLabel}
          </Link>
        )}
      </div>
    </section>
  );
}
