import { MessageCircle } from "lucide-react";
import { contact } from "@/content/delivery";

/** Botão flutuante do WhatsApp (canal principal de contacto em Angola). */
export function WhatsAppFab() {
  return (
    <a
      href={contact.whatsappHref}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Fale connosco no WhatsApp"
      className="group fixed right-4 bottom-4 z-40 flex items-center gap-2 rounded-full bg-whatsapp p-3.5 text-ink shadow-float transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-whatsapp sm:right-6 sm:bottom-6"
    >
      <MessageCircle aria-hidden className="size-6" />
      <span className="hidden pr-1 text-sm font-semibold lg:inline">WhatsApp</span>
      <span aria-hidden className="absolute -top-0.5 -right-0.5 size-3 rounded-full bg-brand ring-2 ring-white" />
    </a>
  );
}
