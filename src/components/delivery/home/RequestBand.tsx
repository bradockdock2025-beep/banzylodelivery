import Image from "next/image";
import { ArrowDown } from "lucide-react";
import { Container } from "@/components/delivery/ui/Container";
import { ButtonLink } from "@/components/delivery/ui/Button";
import { Logo } from "@/components/delivery/ui/Logo";
import { Reveal } from "@/components/delivery/ui/Reveal";

const fadeLeft = { maskImage: "linear-gradient(to right, transparent 0%, #000 40%)" } as const;

/** Secção 05: texto à esquerda; cliente com telemóvel + balão + estafeta e carrinha à direita. */
export function RequestBand() {
  return (
    <section aria-labelledby="solicitar-titulo" className="relative overflow-hidden bg-ink-950">
      {/* Skyline espelhado (variação do hero), só como fundo */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-full lg:w-[72%]" style={fadeLeft}>
        <div className="absolute inset-0 -scale-x-100">
          <Image
            src="/delivery/places/skyline-luanda.webp"
            alt=""
            fill
            sizes="72vw"
            className="object-cover object-top opacity-50 lg:opacity-90"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-950/10 to-ink-950/40" />
      </div>

      <Container className="relative z-10 grid items-end gap-4 pt-14 lg:grid-cols-12 lg:gap-8 lg:pt-0">
        <Reveal className="lg:col-span-5 lg:self-center lg:py-20">
          <Logo tone="dark" size="lg" slogan={false} href={null} />
          <h2 id="solicitar-titulo" className="mt-6 font-display text-[26px] font-extrabold tracking-tight text-white sm:text-[32px]">
            Solicite. Acompanhe. Receba.
          </h2>
          <p className="mt-3 font-display text-xl leading-snug font-bold text-white sm:text-[26px]">
            Uma solução completa <span className="block text-brand">e integrada, ao seu alcance!</span>
          </p>
          <p className="mt-3 text-base text-white/75 sm:text-lg">Para particulares, comerciantes e empresas.</p>
          <ButtonLink href="#como-funciona" size="lg" className="mt-7">
            Como Solicitar o Serviço?
            <ArrowDown aria-hidden />
          </ButtonLink>
        </Reveal>

        <div aria-hidden className="relative h-[340px] sm:h-[440px] lg:col-span-7 lg:h-[540px]">
          <Image
            src="/delivery/people/carrinha-2.webp"
            alt=""
            width={756}
            height={336}
            sizes="(min-width: 1024px) 420px, 60vw"
            className="absolute right-[-10%] bottom-0 hidden w-[62%] sm:block"
          />
          <Image
            src="/delivery/people/estafeta-2-caixa.webp"
            alt=""
            width={448}
            height={527}
            sizes="(min-width: 1024px) 280px, 35vw"
            className="absolute right-[10%] bottom-0 z-10 hidden w-[36%] sm:block"
          />
          <Image
            src="/delivery/people/cliente-telemovel.webp"
            alt=""
            width={591}
            height={542}
            sizes="(min-width: 1024px) 400px, 75vw"
            className="absolute bottom-0 left-[-4%] z-20 w-[78%] sm:w-[58%] lg:w-[54%]"
          />
          <SpeechBubble className="absolute top-[4%] right-0 z-30 sm:top-[6%] sm:right-auto sm:left-[44%] lg:left-[40%]" />
        </div>
      </Container>
    </section>
  );
}

function SpeechBubble({ className }: { className?: string }) {
  return (
    <div className={className}>
      <div className="animate-float">
        <div className="relative max-w-[210px] -rotate-6 rounded-[26px] bg-brand px-5 py-4 shadow-cta sm:max-w-[270px] sm:px-6 sm:py-5">
          <p className="font-display text-lg leading-[1.15] font-extrabold text-ink sm:text-2xl">
            Faça o seu pedido de forma simples e rápida!
          </p>
          <span className="absolute -bottom-2.5 left-8 size-6 rotate-45 rounded-[4px] bg-brand" />
        </div>
      </div>
    </div>
  );
}
