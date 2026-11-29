import type { ReactNode } from "react";
import Link from "next/link";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Container } from "@/components/delivery/ui/Container";
import { Logo } from "@/components/delivery/ui/Logo";
import { icons } from "@/components/delivery/ui/icons";
import { brand, contact, routes, services, trustBadges } from "@/content/delivery";

const company = [
  { label: "Sobre Nós", href: routes.about },
  { label: "Para Empresas", href: routes.business },
  { label: "Perguntas Frequentes", href: routes.faq },
  { label: "Contactos", href: routes.contact },
  { label: "Acompanhar encomenda", href: routes.track },
];

/**
 * Secção 09 do template (faixa de selos) + rodapé completo por cima
 * (o template só tinha uma linha; ver relatório §7).
 */
export function Footer() {
  const link = "text-[15px] text-white/70 transition-colors hover:text-brand";
  return (
    <footer className="relative bg-ink-950 text-white">
      <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-brand" />

      <Container className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:gap-12 lg:py-16">
        <div className="max-w-sm">
          <Logo tone="dark" size="md" />
          <p className="mt-5 text-[15px] leading-relaxed text-white/70">{brand.tagline}</p>
          <a
            href={contact.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-whatsapp px-5 py-2.5 text-sm font-semibold text-ink transition-opacity hover:opacity-90"
          >
            <MessageCircle aria-hidden className="size-4" />
            Fale connosco no WhatsApp
          </a>
        </div>

        <FooterColumn title="Serviços">
          {services.map((s) => (
            <li key={s.slug}>
              <Link href={`${routes.services}#${s.slug}`} className={link}>
                {s.title}
              </Link>
            </li>
          ))}
        </FooterColumn>

        <FooterColumn title="Empresa">
          {company.map((c) => (
            <li key={c.href}>
              <Link href={c.href} className={link}>
                {c.label}
              </Link>
            </li>
          ))}
        </FooterColumn>

        <FooterColumn title="Contactos">
          <li className="flex gap-3 text-[15px] text-white/70">
            <MapPin aria-hidden className="mt-0.5 size-[18px] shrink-0 text-brand" />
            {contact.city}
          </li>
          <li>
            <a href={contact.phoneHref} className={`${link} flex gap-3`}>
              <Phone aria-hidden className="mt-0.5 size-[18px] shrink-0 text-brand" />
              {contact.phoneDisplay}
            </a>
          </li>
          <li>
            <a href={`mailto:${contact.email}`} className={`${link} flex gap-3`}>
              <Mail aria-hidden className="mt-0.5 size-[18px] shrink-0 text-brand" />
              {contact.email}
            </a>
          </li>
          <li className="flex gap-3 text-[15px] text-white/70">
            <Clock aria-hidden className="mt-0.5 size-[18px] shrink-0 text-brand" />
            {contact.hours}
          </li>
        </FooterColumn>
      </Container>

      {/* Faixa de selos — a linha do template. */}
      <div className="border-y border-white/10">
        <Container>
          <ul className="grid divide-white/10 sm:grid-cols-3 sm:divide-x">
            {trustBadges.map((b) => {
              const Icon = icons[b.icon];
              return (
                <li key={b.label} className="flex items-center justify-center gap-3 py-5 text-[15px] font-medium sm:py-6">
                  <Icon aria-hidden className="size-6 text-brand" />
                  {b.label}
                </li>
              );
            })}
          </ul>
        </Container>
      </div>

      <Container className="py-6 text-center text-[13px] text-white/50 sm:text-left">
        <p>© {new Date().getFullYear()} Banzylo Delivery. Todos os direitos reservados.</p>
      </Container>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="font-display text-sm font-bold tracking-[0.12em] text-brand uppercase">{title}</h2>
      <ul className="mt-5 space-y-3">{children}</ul>
    </div>
  );
}
