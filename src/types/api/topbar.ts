// `header.topBar` of GET /site/config (same as GET /homepage/top-bar). The account link
// ("Entrar / Registar" vs "A minha conta") is NOT part of this payload: it
// depends on the customer's session, so TopBar derives it from auth state.
export interface TopBarLinkApi {
  label: string;
  href: string;
}

export interface TopBarContactApi {
  // As shown on screen, e.g. "+244 923 456 789".
  phoneDisplay: string;
  // Digits only, international format, used for the wa.me link.
  whatsappNumber: string;
}

export interface TopBarConfigApi {
  // null = no pin/location block.
  location: string | null;
  messages: string[];
  contact: TopBarContactApi | null;
  links: TopBarLinkApi[];
}
