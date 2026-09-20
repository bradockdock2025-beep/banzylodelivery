// Modern minimal carousel arrow: a small floating circle, not a squared box
// — matches the rounded, soft-shadow affordance used on comparable sites
// instead of the site's usual sharp-cornered buttons (deliberately
// different register here, this is a carousel control, not a CTA). Shared
// by every home horizontal-scroll section (ShopByCategory, NewArrivals) so
// they all look and behave identically.
export function ScrollArrowButton({
  direction,
  onClick,
}: {
  direction: "left" | "right";
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction === "left" ? "Scroll left" : "Scroll right"}
      className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 shadow-sm transition hover:border-neutral-300 hover:shadow-md sm:flex"
    >
      {direction === "left" ? <ChevronLeftIcon /> : <ChevronRightIcon />}
    </button>
  );
}

function ChevronLeftIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}
