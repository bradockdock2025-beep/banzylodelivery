import type { TopBarConfigApi } from "@/types/api/topbar";

// Fallback only — used when GET /site/config fails (lib/api/site-config.ts).
// Copy taken from the Home Redesign V2 template
// (HOME-REDESIGN-V2/01_ENTENDIMENTO-TOPBAR-HERO.md §3). The phone number is
// the template's placeholder, not the real one.
export const TOP_BAR_PLACEHOLDER: TopBarConfigApi = {
  location: "Angola",
  messages: [
    "Entrega em todo o território nacional",
    "Pagamento na entrega disponível",
    "Suporte ao cliente",
  ],
  contact: {
    phoneDisplay: "+244 923 456 789",
    whatsappNumber: "244923456789",
  },
  links: [
    { label: "Rastrear Pedido", href: "/account" },
    { label: "Ajuda", href: "/contact" },
  ],
};
