import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone, type LucideIcon } from "lucide-react";
import { PageHero } from "@/components/delivery/ui/PageHero";
import { Container } from "@/components/delivery/ui/Container";
import { ContactForm } from "@/components/delivery/forms/ContactForm";
import { contact } from "@/content/delivery";

export const metadata: Metadata = {
  title: "Contactos",
  description: "Fale com a Banzylo Delivery por telefone, WhatsApp ou email.",
};

const channels: { icon: LucideIcon; label: string; value: string; href?: string; external?: boolean; accent?: boolean }[] = [
  { icon: MessageCircle, label: "WhatsApp", value: "Resposta mais rápida", href: contact.whatsappHref, external: true, accent: true },
  { icon: Phone, label: "Telefone", value: contact.phoneDisplay, href: contact.phoneHref },
  { icon: Mail, label: "Email", value: contact.email, href: `mailto:${contact.email}` },
  { icon: MapPin, label: "Morada", value: contact.city },
  { icon: Clock, label: "Horário", value: contact.hours },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        crumb="Contactos"
        eyebrow="Fale connosco"
        title="Estamos aqui para ajudar"
        description="Escolha o canal que preferir. Para pedidos urgentes, o WhatsApp é a forma mais rápida."
      />

      <section className="bg-surface-muted py-16 lg:py-24">
        <Container className="grid gap-8 lg:grid-cols-[minmax(0,400px)_1fr] lg:gap-12">
          <ul className="grid content-start gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {channels.map(({ icon: Icon, ...c }) => {
              const body = (
                <>
                  <span className={c.accent ? "grid size-12 shrink-0 place-items-center rounded-xl bg-whatsapp text-ink" : "grid size-12 shrink-0 place-items-center rounded-xl bg-brand text-ink"}>
                    <Icon aria-hidden className="size-6" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-muted-fg">{c.label}</span>
                    <span className="block font-display text-lg font-bold text-ink">{c.value}</span>
                  </span>
                </>
              );
              const cls = "flex items-center gap-4 rounded-2xl bg-white p-5 shadow-card ring-1 ring-line";
              return (
                <li key={c.label}>
                  {c.href ? (
                    <a
                      href={c.href}
                      {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className={`${cls} transition-[box-shadow,transform] hover:-translate-y-0.5 hover:shadow-float hover:ring-brand`}
                    >
                      {body}
                    </a>
                  ) : (
                    <div className={cls}>{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
          <ContactForm />
        </Container>
      </section>
    </>
  );
}
