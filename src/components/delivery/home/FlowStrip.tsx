import type { CSSProperties } from "react";
import Image from "next/image";
import { Container } from "@/components/delivery/ui/Container";
import { SectionHeading } from "@/components/delivery/ui/SectionHeading";
import { Reveal } from "@/components/delivery/ui/Reveal";
import { flow } from "@/content/delivery";
import { cn } from "@/lib/utils";

// Arestas inclinadas do template (só ≥1024px). O primeiro e o último ficam retos por fora.
const SLANT = 28;
function clipFor(i: number, last: number) {
  const left = i === 0 ? "0 0" : `${SLANT}px 0`;
  const right = i === last ? "100% 100%" : `calc(100% - ${SLANT}px) 100%`;
  return `polygon(${left}, 100% 0, ${right}, 0 100%)`;
}

/** Secção 07: do pedido à entrega, em 5 fotografias com etiqueta. */
export function FlowStrip() {
  const last = flow.length - 1;
  return (
    <section aria-labelledby="fluxo-titulo" className="relative bg-ink-950 pt-16 lg:pt-24">
      <Container>
        <SectionHeading
          eyebrow="Do pedido à entrega"
          title={<span id="fluxo-titulo">Simples, rápido e seguro do início ao fim</span>}
          tone="dark"
          align="center"
        />
      </Container>

      <Reveal className="mt-10 lg:mt-14">
        <ol className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-6 [scrollbar-width:none] sm:px-6 lg:gap-0 lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden">
          {flow.map((step, i) => (
            <li
              key={step.title}
              style={{ "--clip": clipFor(i, last) } as CSSProperties}
              className={cn(
                "group relative h-[300px] w-[78%] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-[44%] lg:h-[360px] lg:w-auto lg:flex-1 lg:rounded-none lg:[clip-path:var(--clip)] xl:h-[400px]",
                i > 0 && "lg:-ml-[22px]",
              )}
            >
              <Image
                src={step.image}
                alt={step.alt}
                fill
                sizes="(min-width: 1024px) 22vw, (min-width: 640px) 44vw, 78vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-ink-950/50 via-transparent to-transparent" />
              <div
                className={cn(
                  "absolute top-4 right-4 left-4 flex items-start gap-3 rounded-xl bg-ink-950/80 p-3 backdrop-blur-sm transition-transform duration-300 group-hover:-translate-y-0.5",
                  i > 0 && "lg:left-[40px]",
                )}
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand font-display text-base font-black text-ink">
                  {i + 1}
                </span>
                <span className="pt-0.5 font-display text-[15px] leading-tight font-bold text-white">{step.title}</span>
              </div>
            </li>
          ))}
        </ol>
      </Reveal>
      <div aria-hidden className="h-1.5 bg-brand" />
    </section>
  );
}
