// "Mais vendidos" cards round the sales count (GUIA_FRONTEND_LOJA_HOME_LAYOUT.md
// §2): from 1 000 on, whole thousands with a "+" ("+10mil vendidos" for
// 10 234); below that, the exact number.
export function formatSoldCountRounded(count: number): string {
  if (count >= 1000) return `+${Math.floor(count / 1000)}mil vendidos`;
  return `${count} ${count === 1 ? "vendido" : "vendidos"}`;
}
