import Image from "next/image";
import { ArrowRight, Package, Play } from "lucide-react";
import { Container } from "@/components/delivery/ui/Container";
import { ButtonLink } from "@/components/delivery/ui/Button";
import { icons } from "@/components/delivery/ui/icons";
import { TrackingForm } from "@/components/delivery/home/TrackingForm";
import { heroBenefits, routes } from "@/content/delivery";

const fadeLeft = { maskImage: "linear-gradient(to right, transparent 0%, #000 42%)" } as const;
const fadeTop = { maskImage: "linear-gradient(to bottom, transparent 0%, #000 35%)" } as const;

/**
 * Secção 03 do template.
 * Camadas (≥1280px): preto → skyline de Luanda com máscara → estafeta + carrinha.
 * O recorte da carrinha tapa a zona da fotografia que tinha artefactos (relatório §5.2).
 * Abaixo de 1280px usa-se o estafeta com a caixa, que é mais vertical.
 * O hero sobe por baixo do cabeçalho (-mt) e deixa espaço em baixo (pb) para o painel de serviços.
 */
export function Hero() {
  return (
    <section className="relative -mt-19 overflow-hidden bg-ink-950 pt-19 pb-28 lg:-mt-24 lg:pt-24 lg:pb-32">
      {/* Fotografia (desktop largo) */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 hidden w-[68%] xl:block">
        <Image
          src="/delivery/places/skyline-luanda.webp"
          alt=""
          fill
          preload
          sizes="68vw"
          className="object-cover object-left-top"
          style={fadeLeft}
        />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink-950 via-ink-950/70 to-transparent" />
      </div>
      <Image
        src="/delivery/people/hero-estafeta-carrinha.webp"
        alt="Estafeta da Banzylo Delivery com uma caixa, em frente à carrinha da marca"
        width={1047}
        height={775}
        preload
        sizes="(min-width: 1280px) 820px, 0px"
        className="pointer-events-none absolute right-[-3%] bottom-28 z-10 hidden w-[min(58vw,860px)] lg:bottom-32 xl:block"
      />

      <Container className="relative z-20 grid items-end gap-6 lg:grid-cols-12">
        <div className="pt-8 sm:pt-12 lg:col-span-7 lg:pt-14 xl:col-span-6 xl:max-w-[600px] xl:pt-16">
          <h1 className="font-display leading-[0.92] font-black tracking-[-0.025em] uppercase italic">
            <span className="block pl-[0.04em] text-[clamp(2.6rem,7.6vw,5.4rem)] text-white">Banzylo</span>
            <span className="block text-[clamp(3.2rem,9.4vw,6.8rem)] text-brand drop-shadow-[0_6px_24px_rgb(252_188_21/0.25)]">
              Delivery
            </span>
          </h1>
          <p className="mt-5 font-display text-xl font-bold tracking-tight text-white sm:text-2xl lg:text-[28px]">
            Recolhemos. Transportamos. Entregamos.
          </p>
          <p className="mt-3 max-w-[30rem] text-base leading-relaxed text-white/80 sm:text-lg">
            A sua solução de entrega rápida e segura, para particulares, comerciantes e empresas.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={routes.request} size="lg">
              <Package aria-hidden />
              Solicitar uma Entrega
              <ArrowRight aria-hidden />
            </ButtonLink>
            <ButtonLink href="#como-funciona" variant="outline-light" size="lg">
              <Play aria-hidden className="fill-current" />
              Ver Apresentação
            </ButtonLink>
          </div>

          <TrackingForm className="mt-5" />

          <ul className="mt-8 grid max-w-[560px] grid-cols-3 divide-x divide-white/20 lg:mt-10">
            {heroBenefits.map((b) => {
              const Icon = icons[b.icon];
              return (
                <li key={b.title} className="flex flex-col items-center px-2 text-center">
                  <Icon aria-hidden className="size-7 text-brand sm:size-8" strokeWidth={2.2} />
                  <span className="mt-2 text-[13px] leading-tight font-bold text-white sm:text-base">{b.title}</span>
                  <span className="mt-0.5 text-[12px] leading-snug text-white/65 sm:text-sm">{b.text}</span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Fotografia (mobile e tablet) */}
        <div className="relative mx-auto w-full max-w-[460px] lg:col-span-5 xl:hidden">
          <div aria-hidden className="absolute inset-x-[-12%] top-[14%] bottom-0">
            <Image
              src="/delivery/places/skyline-luanda.webp"
              alt=""
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover object-[35%_center]"
              style={fadeTop}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent to-transparent" />
          </div>
          <Image
            src="/delivery/people/estafeta-caixa.webp"
            alt="Estafeta da Banzylo Delivery com uma caixa"
            width={657}
            height={775}
            sizes="(min-width: 1024px) 40vw, 460px"
            className="relative mx-auto w-[88%]"
          />
        </div>
      </Container>
    </section>
  );
}
