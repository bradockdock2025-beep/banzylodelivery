import { MessageCircle, Plus } from "lucide-react";
import { Container } from "@/components/delivery/ui/Container";
import { SectionHeading } from "@/components/delivery/ui/SectionHeading";
import { ButtonLink } from "@/components/delivery/ui/Button";
import { contact, faqs, routes } from "@/content/delivery";

/** Perguntas frequentes em acordeão nativo (<details>): acessível e sem JavaScript. */
export function Faq({ limit, withHeading = true }: { limit?: number; withHeading?: boolean }) {
  const items = limit ? faqs.slice(0, limit) : faqs;
  return (
    <section aria-labelledby={withHeading ? "faq-titulo" : undefined} className="bg-white py-16 lg:py-24">
      <Container className="grid gap-10 lg:grid-cols-[minmax(0,380px)_1fr] lg:gap-16">
        {withHeading && (
          <div>
            <SectionHeading
              eyebrow="Perguntas frequentes"
              title={<span id="faq-titulo">Tem dúvidas? Nós respondemos.</span>}
              description="As respostas às perguntas que mais recebemos sobre pedidos, preços e entregas."
            />
            <div className="mt-8 rounded-2xl bg-surface-muted p-6">
              <p className="font-display text-lg font-bold text-ink">Não encontrou o que procura?</p>
              <p className="mt-1 text-[15px] text-muted-fg">A nossa equipa responde rapidamente.</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <a
                  href={contact.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-whatsapp px-5 text-sm font-semibold text-ink transition-opacity hover:opacity-90"
                >
                  <MessageCircle aria-hidden className="size-4" />
                  WhatsApp
                </a>
                <ButtonLink href={routes.contact} variant="outline-dark" size="sm" className="h-11">
                  Contactos
                </ButtonLink>
              </div>
            </div>
          </div>
        )}

        <div className="divide-y divide-line border-y border-line">
          {items.map((f) => (
            <details key={f.q} className="group py-1">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-lg py-4 text-left font-display text-[17px] font-bold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:text-lg [&::-webkit-details-marker]:hidden">
                {f.q}
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-surface-muted transition-[transform,background-color] duration-300 group-open:rotate-45 group-open:bg-brand">
                  <Plus aria-hidden className="size-4" />
                </span>
              </summary>
              <p className="max-w-2xl pr-12 pb-5 text-[15px] leading-relaxed text-muted-fg sm:text-base">{f.a}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
