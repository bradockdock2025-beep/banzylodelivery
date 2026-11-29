import type { Metadata } from "next";
import Image from "next/image";
import { Eye, HeartHandshake, ShieldCheck, Target, Timer, Users } from "lucide-react";
import { PageHero } from "@/components/delivery/ui/PageHero";
import { Container } from "@/components/delivery/ui/Container";
import { SectionHeading } from "@/components/delivery/ui/SectionHeading";
import { Reveal } from "@/components/delivery/ui/Reveal";
import { Audience } from "@/components/delivery/home/Audience";
import { FinalCta } from "@/components/delivery/home/FinalCta";

export const metadata: Metadata = {
  title: "Sobre Nós",
  description: "Conheça a Banzylo Delivery: conectamos pessoas e negócios, com entregas que fazem a diferença.",
};

// TODO(conteúdo): texto institucional provisório — substituir pela história real da empresa.
const values = [
  { icon: Timer, title: "Rapidez", text: "Cada minuto conta. Planeamos percursos para entregar no menor tempo possível." },
  { icon: ShieldCheck, title: "Segurança", text: "A sua encomenda é tratada com cuidado da recolha até às mãos de quem a recebe." },
  { icon: HeartHandshake, title: "Proximidade", text: "Mais perto de si, sempre: atendimento humano e disponível quando precisa." },
  { icon: Users, title: "Transparência", text: "Preço estimado antes de confirmar e estado da entrega em tempo real." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        crumb="Sobre Nós"
        eyebrow="Sobre a Banzylo Delivery"
        title="Conectamos pessoas e negócios, com entregas que fazem a diferença"
        description="Nascemos para tornar as entregas em Angola simples, rápidas e seguras para particulares, comerciantes e empresas."
      />

      <section className="py-16 lg:py-24">
        <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal className="relative mx-auto w-full max-w-[460px]">
            <div aria-hidden className="absolute inset-x-6 top-10 bottom-0 rounded-[32px] bg-brand" />
            <div aria-hidden className="absolute inset-x-6 top-10 bottom-0 rounded-[32px] bg-[repeating-linear-gradient(-55deg,rgb(11_15_20/0.06)_0_14px,transparent_14px_46px)]" />
            <Image
              src="/delivery/people/estafeta-caixa.webp"
              alt="Estafeta da Banzylo Delivery com uma encomenda"
              width={657}
              height={775}
              sizes="(min-width: 1024px) 460px, 90vw"
              className="relative mx-auto w-[92%]"
            />
          </Reveal>

          <Reveal delay={100}>
            <SectionHeading eyebrow="Quem somos" title="Recolhemos. Transportamos. Entregamos." />
            <div className="mt-6 space-y-4 text-base leading-relaxed text-muted-fg sm:text-lg">
              <p>
                A Banzylo Delivery é o serviço de entregas da família Banzylo. Tratamos da recolha, do transporte e da entrega
                das suas encomendas, para que se possa concentrar no que importa.
              </p>
              <p>
                Trabalhamos com estafetas de mota para entregas urgentes e com carrinhas para volumes maiores e entregas
                comerciais, sempre com acompanhamento do pedido do início ao fim.
              </p>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-surface-muted p-5">
                <Target aria-hidden className="size-6 text-brand-strong" />
                <h3 className="mt-3 font-display text-lg font-bold text-ink">Missão</h3>
                <p className="mt-1 text-[15px] text-muted-fg">Levar cada encomenda ao seu destino com rapidez, segurança e confiança.</p>
              </div>
              <div className="rounded-2xl bg-surface-muted p-5">
                <Eye aria-hidden className="size-6 text-brand-strong" />
                <h3 className="mt-3 font-display text-lg font-bold text-ink">Visão</h3>
                <p className="mt-1 text-[15px] text-muted-fg">Ser a referência em entregas em Angola, mais perto de cada cliente.</p>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="bg-ink-950 py-16 lg:py-24">
        <Container>
          <SectionHeading eyebrow="Os nossos valores" title="O que nos move em cada entrega" tone="dark" align="center" />
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {values.map(({ icon: Icon, ...v }, i) => (
              <li key={v.title}>
                <Reveal delay={i * 80} className="h-full rounded-2xl bg-ink-800 p-6 ring-1 ring-white/10 transition-colors hover:ring-brand">
                  <span className="grid size-12 place-items-center rounded-xl bg-brand text-ink">
                    <Icon aria-hidden className="size-6" />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-bold text-white">{v.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-white/70">{v.text}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <Audience />
      <FinalCta />
    </>
  );
}
