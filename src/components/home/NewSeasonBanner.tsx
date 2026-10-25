import Link from "next/link";

// UI/UX-only pass per user direction — static local banner (public/home/bannernewseson.png,
// confirmed ~3:1 wide crop), no backend integration. "Explore Now" has no
// dedicated "new season" destination in the backend yet, so it points at the
// closest real thing (the Apparel collection) rather than a dead/fake link.
const EXPLORE_HREF = "/collections/apparel";

export default function NewSeasonBanner() {
  return (
    <section className="relative w-full overflow-hidden bg-black">
      <div className="relative h-56 w-full sm:h-72 lg:h-80">
        {/* Plain <img>, not next/image — see HeroCarousel.tsx for why. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/home/bannernewseson.png"
          alt="New Season — Same Attitude. More Style."
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 flex items-center">
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
            <div className="max-w-xs text-white sm:max-w-md">
              <h2 className="text-2xl font-bold uppercase leading-tight sm:text-4xl">New Season</h2>
              <p className="mt-2 text-xs font-semibold uppercase tracking-wide sm:text-sm">
                Same attitude. More style.
              </p>
              <Link
                href={EXPLORE_HREF}
                className="mt-5 inline-block bg-white px-6 py-3 text-xs font-semibold uppercase tracking-wide text-black hover:bg-neutral-100"
              >
                Explore Now
              </Link>
            </div>
          </div>
        </div>

        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-right text-white sm:right-8 lg:right-16">
          <p className="text-[11px] font-bold uppercase leading-relaxed tracking-wide sm:text-sm">
            Style
            <br />
            Lives
            <br />
            Everywhere
          </p>
          <div className="ml-auto mt-2 h-px w-10 bg-white" />
        </div>
      </div>
    </section>
  );
}
