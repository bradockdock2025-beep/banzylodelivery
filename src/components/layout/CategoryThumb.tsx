// Plain <img>, not next/image — matches the deliberate choice already made in
// ProductCard.tsx/HomeProductCard.tsx (not Next's optimizer) and, unlike
// next/image, lets MegaMenu.tsx manually preload a hovered category's images
// ahead of the panel switch (new Image().src = url) without fighting Next's
// own lazy-loading heuristics.
//
// No existing "image with initial-letter fallback" component in the
// codebase (checked ProductCard/HomeProductCard/BrandSection) — built fresh
// here. 52/93 menu entries have no image yet (00_VISAO_GERAL.md §4), so this
// is the common case, not an edge case — same footprint as the real image so
// nothing in the grid reflows once photos are filled in.
export default function CategoryThumb({
  src,
  alt,
  size = 115,
  shape = "square",
}: {
  src: string | null;
  alt: string;
  size?: number;
  /** "round" for brand logos (AliExpress shows them in a circle-ish square
   * with their own background), "square" for category/subcategory images. */
  shape?: "square" | "round";
}) {
  const radius = shape === "round" ? "rounded-full" : "rounded-md";

  if (!src) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`flex shrink-0 items-center justify-center ${radius} bg-neutral-100 text-lg font-semibold text-neutral-400`}
        aria-hidden
      >
        {alt.charAt(0).toUpperCase()}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      loading="lazy"
      style={{ width: size, height: size }}
      className={`shrink-0 ${radius} bg-white object-contain`}
    />
  );
}
