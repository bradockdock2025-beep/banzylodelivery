// Expected shape of the future GET /homepage/trust-bar (no endpoint yet —
// data currently comes from src/lib/placeholder/trust-bar.ts). The icon is a
// fixed key, not a free-form icon name, so the frontend controls which
// glyphs can appear; an unknown key simply renders the item without an icon.
export type TrustBarIconKey = "truck" | "shield-check" | "headset" | "shield-lock";

export interface TrustBarItemApi {
  icon: TrustBarIconKey;
  title: string;
  subtitle: string;
}
