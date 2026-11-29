import type { Metadata } from "next";
import { PageHero } from "@/components/delivery/ui/PageHero";
import { Faq } from "@/components/delivery/home/Faq";
import { FinalCta } from "@/components/delivery/home/FinalCta";

export const metadata: Metadata = {
  title: "Perguntas Frequentes",
  description: "Respostas sobre pedidos, preços, prazos, pagamentos e acompanhamento das entregas Banzylo Delivery.",
};

export default function FaqPage() {
  return (
    <>
      <PageHero
        crumb="Perguntas Frequentes"
        eyebrow="Ajuda"
        title="Perguntas Frequentes"
        description="Tudo o que precisa de saber para pedir, pagar e acompanhar as suas entregas."
      />
      <Faq />
      <FinalCta />
    </>
  );
}
