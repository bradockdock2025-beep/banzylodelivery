import type { Metadata } from "next";
import { PageHero } from "@/components/delivery/ui/PageHero";
import { Container } from "@/components/delivery/ui/Container";
import { RequestWizard } from "@/components/delivery/request/RequestWizard";

export const metadata: Metadata = {
  title: "Solicitar Entrega",
  description: "Peça uma recolha e entrega em poucos minutos: escolha o serviço, indique os endereços e confirme.",
};

export default async function RequestPage({ searchParams }: PageProps<"/solicitar-entrega">) {
  const { servico } = await searchParams;
  return (
    <>
      <PageHero
        crumb="Solicitar Entrega"
        eyebrow="Novo pedido"
        title="Solicite a sua entrega"
        description="Quatro passos simples. Vê o valor estimado antes de confirmar."
      />
      <section className="bg-surface-muted py-12 lg:py-16">
        <Container>
          <RequestWizard initialService={typeof servico === "string" ? servico : undefined} />
        </Container>
      </section>
    </>
  );
}
