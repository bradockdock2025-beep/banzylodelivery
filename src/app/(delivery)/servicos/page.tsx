import type { Metadata } from "next";
import { ArrowRight, Check } from "lucide-react";
import { PageHero } from "@/components/delivery/ui/PageHero";
import { Container } from "@/components/delivery/ui/Container";
import { ButtonLink } from "@/components/delivery/ui/Button";
import { Reveal } from "@/components/delivery/ui/Reveal";
import { icons } from "@/components/delivery/ui/icons";
import { FlowStrip } from "@/components/delivery/home/FlowStrip";
import { FinalCta } from "@/components/delivery/home/FinalCta";
import { routes, services } from "@/content/delivery";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Serviços",
  description: "Recolha de produtos, entrega rápida, entrega comercial e entregas personalizadas em toda a Angola.",
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        crumb="Serviços"
        eyebrow="Os nossos serviços"
        title="Uma solução completa de logística, para todas as suas necessidades"
        description="Da recolha à entrega, escolha o serviço que melhor se adapta a si ou ao seu negócio."
      >
        <ButtonLink href={routes.request} size="lg">
          Solicitar Entrega
          <ArrowRight aria-hidden />
        </ButtonLink>
      </PageHero>

      <section className="py-16 lg:py-24">
        <Container className="space-y-6 lg:space-y-8">
          {services.map((s, i) => {
            const Icon = icons[s.icon];
            const dark = i % 2 === 1;
            return (
              <Reveal key={s.slug}>
                <article
                  id={s.slug}
                  className={cn(
                    "grid gap-8 rounded-[28px] p-7 sm:p-10 lg:grid-cols-[auto_1fr_auto] lg:items-center lg:gap-12",
                    dark ? "bg-ink-950 text-white" : "bg-surface-muted text-ink",
                  )}
                >
                  <span className="grid size-20 place-items-center rounded-3xl bg-brand text-ink shadow-cta lg:size-24">
                    <Icon aria-hidden className="size-10 lg:size-12" strokeWidth={1.8} />
                  </span>
                  <div>
                    <p className={cn("text-[13px] font-bold tracking-[0.14em] uppercase", dark ? "text-brand" : "text-muted-fg")}>
                      Serviço {String(i + 1).padStart(2, "0")}
                    </p>
                    <h2 className="mt-2 font-display text-[26px] font-extrabold tracking-tight sm:text-[32px]">{s.title}</h2>
                    <p className={cn("mt-3 max-w-xl text-base leading-relaxed sm:text-lg", dark ? "text-white/75" : "text-muted-fg")}>
                      {s.long}
                    </p>
                    <ul className="mt-5 flex flex-wrap gap-2">
                      {s.points.map((p) => (
                        <li
                          key={p}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium",
                            dark ? "bg-white/10" : "bg-white ring-1 ring-line",
                          )}
                        >
                          <Check aria-hidden className="size-4 text-brand-strong" strokeWidth={3} />
                          {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <ButtonLink href={`${routes.request}?servico=${s.slug}`} variant={dark ? "primary" : "dark"} className="justify-self-start">
                    Pedir este serviço
                    <ArrowRight aria-hidden />
                  </ButtonLink>
                </article>
              </Reveal>
            );
          })}
        </Container>
      </section>

      <FlowStrip />
      <FinalCta />
    </>
  );
}
