import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/delivery/ui/Container";
import { icons } from "@/components/delivery/ui/icons";
import { routes, services } from "@/content/delivery";

/** Secção 04: painel branco que sobe sobre o fim do hero, com a onda amarela por trás. */
export function ServicesPanel() {
  return (
    <section aria-labelledby="servicos-titulo" className="relative bg-ink-950 pb-14 lg:pb-20">
      {/* Onda amarela do template (canto inferior esquerdo) */}
      <div aria-hidden className="pointer-events-none absolute bottom-0 left-0 h-20 w-[48%] lg:h-24">
        <div className="absolute inset-0 origin-bottom-left -skew-y-2 rounded-tr-[999px] bg-brand" />
      </div>

      <Container className="relative z-20 -mt-20 lg:-mt-24">
        <div className="grid gap-6 rounded-[28px] bg-white p-5 shadow-float sm:p-7 lg:grid-cols-[minmax(0,250px)_1fr] lg:items-center lg:gap-8 lg:p-8">
          <div>
            <h2 id="servicos-titulo" className="font-display text-[30px] leading-[1.05] font-extrabold tracking-tight text-ink lg:text-[40px]">
              Os Nossos <span className="relative inline-block">
                Serviços
                <span aria-hidden className="absolute -bottom-1 left-0 h-1.5 w-[70%] rounded-full bg-brand" />
              </span>
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted-fg lg:text-[17px]">
              Uma solução completa de logística, para todas as suas necessidades.
            </p>
            <Link
              href={routes.services}
              className="mt-4 inline-flex items-center gap-1.5 text-[15px] font-semibold text-ink underline decoration-brand decoration-2 underline-offset-4 hover:decoration-ink"
            >
              Ver todos os serviços
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>

          <ul className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            {services.map((s) => {
              const Icon = icons[s.icon];
              return (
                <li key={s.slug}>
                  <Link
                    href={`${routes.services}#${s.slug}`}
                    className="group flex h-full flex-col items-center rounded-2xl border border-line bg-white px-3 py-5 text-center shadow-card transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-brand hover:shadow-float focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:px-5 sm:py-6"
                  >
                    <span className="grid size-14 place-items-center rounded-2xl bg-brand text-ink shadow-cta transition-transform duration-300 group-hover:-rotate-6 sm:size-16">
                      <Icon aria-hidden className="size-7 sm:size-8" strokeWidth={2} />
                    </span>
                    <span className="mt-4 font-display text-[15px] leading-tight font-bold text-ink sm:text-lg">{s.title}</span>
                    <span className="mt-1.5 text-[13px] leading-snug text-muted-fg sm:text-[15px]">{s.text}</span>
                    <span className="mt-auto inline-flex items-center gap-1 pt-3 text-[13px] font-semibold text-ink/60 transition-colors group-hover:text-ink">
                      Saber mais
                      <ArrowRight aria-hidden className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </Container>
    </section>
  );
}
