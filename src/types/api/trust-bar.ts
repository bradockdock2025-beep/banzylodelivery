// `home.trustBar` of GET /site/config (same as GET /homepage/trust-bar). The icon is a
// fixed key, not a free-form icon name, so the frontend controls which
// glyphs can appear; an unknown key simply renders the item without an icon.
export type TrustBarIconKey =
  | "truck"
  | "shield-check"
  | "headset"
  | "shield-lock"
  | "credit-card"
  | "wallet"
  | "package"
  | "refresh-ccw"
  | "map-pin"
  | "clock"
  | "gift"
  | "star";

export interface TrustBarItemApi {
  icon: TrustBarIconKey;
  title: string;
  subtitle: string;
}
