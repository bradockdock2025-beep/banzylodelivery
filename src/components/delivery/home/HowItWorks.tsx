"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Container } from "@/components/delivery/ui/Container";
import { SectionHeading } from "@/components/delivery/ui/SectionHeading";
import { phoneScreens } from "@/components/delivery/home/PhoneScreens";
import { steps } from "@/content/delivery";
import { cn } from "@/lib/utils";

const STEP_MS = 5000;
const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/**
 * Secção 06 do template, reinterpretada: os 8 cartões passam a uma lista clicável
 * e as mini-UIs aparecem legíveis num telemóvel em HTML. Avança sozinho;
 * pára com o rato/foco em cima e não avança com reduced-motion.
 */
export function HowItWorks() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED).matches,
    () => true, // no servidor não há autoplay
  );

  const autoplay = !paused && !reducedMotion;
  useEffect(() => {
    if (!autoplay) return;
    const t = setTimeout(() => setActive((i) => (i + 1) % steps.length), STEP_MS);
    return () => clearTimeout(t);
  }, [active, autoplay]);

  return (
    <section id="como-funciona" aria-labelledby="como-funciona-titulo" className="relative overflow-hidden bg-surface-muted py-16 lg:py-24">
      <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-brand/20 blur-3xl" />

      <Container className="relative">
        <SectionHeading
          eyebrow="Como funciona"
          title={<span id="como-funciona-titulo">Siga estes passos simples e solicite a sua entrega em poucos minutos</span>}
          align="center"
        />

        <div
          className="mt-12 grid items-center gap-10 lg:mt-16 lg:grid-cols-[1fr_340px] xl:grid-cols-[1fr_380px] xl:gap-16"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setPaused(false)}
        >
          <ol className="order-2 grid gap-3 sm:grid-cols-2 lg:order-1">
            {steps.map((step, i) => {
              const on = i === active;
              return (
                <li key={step.title}>
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    aria-current={on ? "step" : undefined}
                    className={cn(
                      "relative flex h-full w-full items-start gap-4 overflow-hidden rounded-2xl p-4 text-left ring-1 transition-[background-color,box-shadow,color] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:p-5",
                      on ? "bg-ink text-white shadow-float ring-ink" : "bg-white text-ink shadow-card ring-line hover:ring-brand",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-10 shrink-0 place-items-center rounded-full bg-brand font-display text-lg font-black text-ink transition-shadow",
                        on && "ring-4 ring-brand/30",
                      )}
                    >
                      {i + 1}
                    </span>
                    <span>
                      <span className="block font-display text-[16px] leading-tight font-bold">{step.title}</span>
                      <span className={cn("mt-1 block text-[14px] leading-snug", on ? "text-white/70" : "text-muted-fg")}>{step.text}</span>
                    </span>
                    {on && (
                      <span
                        aria-hidden
                        key={`${active}-${autoplay}`}
                        className="absolute inset-x-0 bottom-0 h-1 origin-left bg-brand"
                        style={{
                          animation: autoplay ? `step-progress ${STEP_MS}ms linear forwards` : "none",
                          transform: autoplay ? undefined : "scaleX(1)",
                        }}
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="order-1 lg:order-2">
            <Phone active={active} />
            <p className="mt-5 text-center text-sm font-semibold text-muted-fg">
              Passo {active + 1} de {steps.length} · {steps[active].title}
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}

function Phone({ active }: { active: number }) {
  return (
    <div aria-hidden className="relative mx-auto w-[290px] sm:w-[320px]">
      <div className="absolute inset-x-6 -bottom-6 h-12 rounded-full bg-ink/30 blur-2xl" />
      <div className="relative rounded-[48px] bg-ink p-3 shadow-float ring-1 ring-black">
        <div className="relative h-[580px] overflow-hidden rounded-[38px] bg-white sm:h-[620px]">
          <div className="absolute top-2.5 left-1/2 z-10 h-6 w-24 -translate-x-1/2 rounded-full bg-ink" />
          <div className="flex items-center justify-between px-7 pt-3 text-[11px] font-semibold text-ink">
            <span>9:41</span>
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-4 rounded-[3px] border border-ink" />
            </span>
          </div>
          <div className="flex items-center gap-2 border-b border-line px-5 pt-5 pb-3">
            <Image src="/delivery/brand/logo-be.webp" alt="" width={720} height={324} className="h-6 w-auto" />
            <span className="font-display text-[13px] font-black tracking-tight text-ink uppercase">
              Banzylo <span className="text-brand-strong">Delivery</span>
            </span>
            <span className="ml-auto rounded-full bg-surface-muted px-2 py-0.5 text-[10.5px] font-bold text-muted-fg">
              {active + 1}/{steps.length}
            </span>
          </div>
          <div className="relative h-[calc(100%-96px)]">
            {phoneScreens.map((Screen, i) => (
              <div
                key={i}
                className={cn(
                  "absolute inset-0 px-5 pt-5 pb-6 transition-[opacity,transform,visibility] duration-500",
                  i === active ? "visible translate-x-0 opacity-100" : i < active ? "invisible -translate-x-6 opacity-0" : "invisible translate-x-6 opacity-0",
                )}
              >
                <Screen />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
