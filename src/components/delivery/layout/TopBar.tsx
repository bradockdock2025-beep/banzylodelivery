import Link from "next/link";
import { Mail, MapPin, PackageSearch, Phone } from "lucide-react";
import { Container } from "@/components/delivery/ui/Container";
import { contact, routes } from "@/content/delivery";

/** Secção 01 do template: contactos à esquerda, rastreio à direita. Oculta no mobile (o rastreio passa para o menu). */
export function TopBar() {
  const item = "inline-flex items-center gap-2 transition-colors hover:text-brand";
  return (
    <div className="hidden bg-ink-950 text-[13px] font-medium text-white/90 md:block">
      <Container className="flex h-10 items-center justify-between gap-6">
        <ul className="flex items-center divide-x divide-white/20 [&>li]:px-4 [&>li:first-child]:pl-0">
          <li className="inline-flex items-center gap-2">
            <MapPin aria-hidden className="size-4 text-brand" />
            {contact.city}
          </li>
          <li>
            <a href={contact.phoneHref} className={item}>
              <Phone aria-hidden className="size-4 text-brand" />
              {contact.phoneDisplay}
            </a>
          </li>
          <li className="hidden lg:list-item">
            <a href={`mailto:${contact.email}`} className={item}>
              <Mail aria-hidden className="size-4 text-brand" />
              {contact.email}
            </a>
          </li>
        </ul>
        <Link href={routes.track} className={item}>
          <PackageSearch aria-hidden className="size-[18px] text-brand" />
          Acompanhe a sua encomenda
        </Link>
      </Container>
    </div>
  );
}
