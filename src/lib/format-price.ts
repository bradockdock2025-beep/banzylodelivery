// Single place prices are formatted for display, so the currency
// presentation only ever changes here. Kwanza as written in Angola:
// "." for thousands, "," for decimals, "Kz" after the value — e.g.
// 64045.13 → "64.045,13 Kz" (pt-BR grouping matches that; pt-PT/pt-AO
// group with a narrow space instead).
const KZ = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function formatPrice(value: number): string {
  return `${KZ.format(value)} Kz`;
}
