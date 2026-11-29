import Image from "next/image";
import { ArrowRight, MessageCircle } from "lucide-react";
import { Container } from "@/components/delivery/ui/Container";
import { ButtonLink } from "@/components/delivery/ui/Button";
import { Reveal } from "@/components/delivery/ui/Reveal";
import { contact, routes } from "@/content/delivery";

/** Secção 08 (parte B): CTA final sobre amarelo, com o Memorial de Luanda num cartão de aresta diagonal. */
export function FinalCta() {
  return (
    <section aria-labelledby="cta-titulo" className="relative overflow-hidden bg-brand">
      {/* Faixa diagonal preta decorativa */}
      <div aria-hidden className="pointer-events-none absolute -top-10 right-[30%] hidden h-[140%] w-10 rotate-[28deg] bg-ink/10 lg:block" />
      <div aria-hidden className="pointer-events-none absolute -top-10 right-[26%] hidden h-[140%] w-2 rotate-[28deg] bg-ink/15 lg:block" />

      <Container className="relative grid items-center gap-10 py-16 lg:grid-cols-2 lg:py-20">
        <Reveal>
          <p className="font-display text-sm font-extrabold tracking-[0.16em] text-ink uppercase">Banzylo Delivery</p>
          <h2
            id="cta-titulo"
            className="mt-3 font-display text-[36px] leading-[1.02] font-black tracking-tight text-ink italic sm:text-5xl lg:text-[56px]"
          >
            Sempre ao seu lado, em toda a Angola!
          </h2>
          <p className="mt-5 max-w-md text-lg text-ink/80">
            Peça agora e deixe a recolha, o transporte e a entrega connosco.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={routes.request} variant="dark" size="lg">
              Solicitar Entrega
              <ArrowRight aria-hidden className="text-brand" />
            </ButtonLink>
            <ButtonLink href={contact.whatsappHref} target="_blank" rel="noopener noreferrer" variant="outline-dark" size="lg">
              <MessageCircle aria-hidden />
              Falar no WhatsApp
            </ButtonLink>
          </div>
        </Reveal>

        <Reveal delay={150} className="relative mx-auto w-full max-w-[460px] lg:ml-auto">
          <div className="relative aspect-[3/2] overflow-hidden rounded-[28px] shadow-float [clip-path:polygon(14%_0,100%_0,100%_100%,0_100%)]">
            <Image
              src="/delivery/places/monumento-luanda.webp"
              alt="Memorial Dr. António Agostinho Neto, em Luanda"
              fill
              sizes="(min-width: 1024px) 460px, 100vw"
              className="object-cover"
            />
          </div>
          <div className="absolute -bottom-4 left-8 rounded-2xl bg-ink px-5 py-3 text-white shadow-float">
            <p className="text-[12px] text-white/60">De Luanda para</p>
            <p className="font-display text-lg font-extrabold text-brand">toda a Angola</p>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
