// Banner fontFamily from the admin (GUIA-FRONTEND-LOJA-BANNER-CUSTOMIZACAO-VISUAL)
// is a free CSS font-family string, e.g. "Playfair Display, serif". Naming a
// family only renders it if the font is loaded, so the first family is
// fetched from Google Fonts — unless it's a generic or a font every device
// already has. A name Google doesn't know just falls back to the next family.
const NOT_FROM_GOOGLE = new Set([
  "serif",
  "sans-serif",
  "monospace",
  "cursive",
  "fantasy",
  "system-ui",
  "ui-serif",
  "ui-sans-serif",
  "inherit",
  "arial",
  "helvetica",
  "georgia",
  "times new roman",
  "times",
  "verdana",
  "tahoma",
  "trebuchet ms",
  "courier new",
]);

export function googleFontHref(fontFamily: string | null | undefined): string | null {
  const first = fontFamily?.split(",")[0]?.trim().replace(/^["']|["']$/g, "");
  if (!first || NOT_FROM_GOOGLE.has(first.toLowerCase())) return null;
  // Google Fonts family names are letters, digits and spaces only.
  if (!/^[A-Za-z0-9 ]{1,60}$/.test(first)) return null;
  return `https://fonts.googleapis.com/css2?family=${first.replace(/ /g, "+")}&display=swap`;
}
