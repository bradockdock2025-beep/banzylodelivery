import type { Metadata } from "next";
import Image from "next/image";
import { ArrowDown, BarChart3, CalendarClock, FileText, Headset, PackageCheck, Truck } from "lucide-react";
import { PageHero } from "@/components/delivery/ui/PageHero";
import { Container } from "@/components/delivery/ui/Container";
import { SectionHeading } from "@/components/delivery/ui/SectionHeading";
import { ButtonLink } from "@/components/delivery/ui/Button";
import { Reveal } from "@/components/delivery/ui/Reveal";
import { ContactForm } from "@/components/delivery/forms/ContactForm";

export const metadata: Metadata = {
  title: "Para Empresas",
  description: "Entregas regulares para lojas, restaurantes, vendedores online e empresas, com recolhas agendadas e faturação mensal.",
};

// TODO(conteúdo): condições comerciais provisórias — validar com a equipa comercial.
const benefits = [
  { icon: CalendarClock, title: "Recolhas agendadas", text: "Passamos na sua loja ou armazém nos dias e horas combinados." },
  { icon: Truck, title: "Mota e carrinha", text: "O veículo certo para cada volume, de documentos a mercadoria." },
  { icon: FileText, title: "Faturação mensal", text: "Uma fatura por mês com o detalhe de todas as entregas." },
  { icon: BarChart3, title: "Relatórios", text: "Acompanhe volumes, prazos e estados de entrega da sua conta." },
  { icon: Headset, title: "Gestor de conta", text: "Um contacto dedicado para resolver tudo rapidamente." },
  { icon: PackageCheck, title: "Prova de entrega", text: "Confirmação de cada entrega para si e para o seu cliente." },
];

const steps = [
  { title: "Fale connosco", text: "Conte-nos o seu volume e as zonas de entrega." },
  { title: "Receba a proposta", text: "Preparamos condições à medida do seu negócio." },
  { title: "Comece a enviar", text: "Agendamos as recolhas e tratamos das entregas." },
];

export default function BusinessPage() {
  return (
    <>
      <PageHero
        crumb="Para Empresas"
        eyebrow="Banzylo para negócios"
        title="A parceria de entregas ideal para o seu negócio"
        description="Lojas, restaurantes, vendedores online e empresas: deixe a logística connosco e concentre-se em vender."
      >
        <ButtonLink href="#proposta" size="lg">
          Pedir proposta
          <ArrowDown aria-hidden />
        </ButtonLink>
      </PageHero>

      <section className="py-16 lg:py-24">
        <Container>
          <SectionHeading eyebrow="Vantagens" title="Tudo o que o seu negócio precisa para entregar mais" align="center" />
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {benefits.map(({ icon: Icon, ...b }, i) => (
              <li key={b.title}>
                <Reveal delay={(i % 3) * 80} className="h-full rounded-2xl bg-white p-6 shadow-card ring-1 ring-line transition-[box-shadow,transform] hover:-translate-y-1 hover:shadow-float hover:ring-brand">
                  <span className="grid size-12 place-items-center rounded-xl bg-brand text-ink">
                    <Icon aria-hidden className="size-6" />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-bold text-ink">{b.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted-fg">{b.text}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="relative overflow-hidden bg-ink-950 py-16 lg:py-24">
        <Container className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Como começar" title="Em três passos, o seu negócio está a entregar" tone="dark" />
            <ol className="mt-10 space-y-4">
              {steps.map((s, i) => (
                <li key={s.title} className="flex gap-4 rounded-2xl bg-ink-800 p-5 ring-1 ring-white/10">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand font-display text-lg font-black text-ink">{i + 1}</span>
                  <span>
                    <span className="block font-display text-lg font-bold text-white">{s.title}</span>
                    <span className="mt-0.5 block text-[15px] text-white/70">{s.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="relative mx-auto w-full max-w-[520px]">
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-2/3 rounded-[32px] bg-brand" />
            <Image
              src="/delivery/people/hero-estafeta-carrinha.webp"
              alt="Estafeta e carrinha da Banzylo Delivery"
              width={1047}
              height={775}
              sizes="(min-width: 1024px) 520px, 90vw"
              className="relative"
            />
          </div>
        </Container>
      </section>

      <section id="proposta" className="bg-surface-muted py-16 lg:py-24">
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,380px)_1fr] lg:gap-16">
          <SectionHeading
            eyebrow="Proposta"
            title="Vamos falar sobre o seu negócio"
            description="Preencha o formulário e a nossa equipa comercial entra em contacto consigo."
          />
          <ContactForm variant="business" />
        </Container>
      </section>
    </>
  );
}
