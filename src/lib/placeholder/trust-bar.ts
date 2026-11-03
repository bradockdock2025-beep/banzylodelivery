import type { TrustBarItemApi } from "@/types/api/trust-bar";

// Fallback only — used when GET /site/config fails (lib/api/site-config.ts).
// Copy from the Home Redesign V2 template
// (HOME-REDESIGN-V2/01_ENTENDIMENTO-TOPBAR-HERO.md §7).
export const TRUST_BAR_PLACEHOLDER: TrustBarItemApi[] = [
  { icon: "truck", title: "Entrega em todo o país", subtitle: "Rápida e segura" },
  { icon: "shield-check", title: "Pagamento na entrega", subtitle: "Mais segurança para você" },
  { icon: "headset", title: "Atendimento ao cliente", subtitle: "Estamos sempre prontos" },
  { icon: "shield-lock", title: "Compra segura", subtitle: "Seus dados protegidos" },
];
