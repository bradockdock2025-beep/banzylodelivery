import type { Metadata } from "next";
import { Bike, Check, MapPin, Package, PackageCheck, Phone } from "lucide-react";
import { PageHero } from "@/components/delivery/ui/PageHero";
import { Container } from "@/components/delivery/ui/Container";
import { TrackingForm } from "@/components/delivery/home/TrackingForm";
import { contact } from "@/content/delivery";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Acompanhe a sua encomenda",
  description: "Introduza o código de rastreio e veja o estado da sua entrega em tempo real.",
};

// TODO(integração): estado de exemplo para desenhar a UI; o estado real vem da API.
const timeline = [
  { icon: Package, title: "Pedido confirmado", time: "09:12", done: true },
  { icon: PackageCheck, title: "Encomenda recolhida", time: "10:05", done: true },
  { icon: Bike, title: "A caminho", time: "10:20", done: true, current: true },
  { icon: MapPin, title: "Entregue", time: "—", done: false },
];

export default async function TrackPage({ searchParams }: PageProps<"/rastrear">) {
  const { codigo } = await searchParams;
  const code = typeof codigo === "string" ? codigo.trim().toUpperCase() : "";

  return (
    <>
      <PageHero
        crumb="Rastrear"
        eyebrow="Rastreio"
        title="Acompanhe a sua encomenda"
        description="Introduza o código que recebeu ao confirmar o pedido."
      >
        <TrackingForm key={code} />
      </PageHero>

      <section className="bg-surface-muted py-12 lg:py-16">
        <Container className="max-w-[960px]">
          {code ? (
            <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
              <div className="rounded-[28px] bg-white p-6 shadow-float ring-1 ring-line sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-muted-fg">Código</p>
                    <p className="font-display text-2xl font-black text-ink">{code}</p>
                  </div>
                  <span className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-1.5 text-sm font-bold text-ink">
                    <span className="size-2 animate-pulse rounded-full bg-ink" />
                    A caminho
                  </span>
                </div>

                <ol className="mt-8">
                  {timeline.map(({ icon: Icon, ...t }, i) => (
                    <li key={t.title} className="relative flex gap-4 pb-8 last:pb-0">
                      {i < timeline.length - 1 && (
                        <span aria-hidden className={cn("absolute top-11 bottom-1 left-[21px] w-0.5", t.done && !t.current ? "bg-ink" : "bg-line")} />
                      )}
                      <span
                        className={cn(
                          "relative grid size-11 shrink-0 place-items-center rounded-full",
                          t.current ? "bg-brand text-ink ring-4 ring-brand/30" : t.done ? "bg-ink text-brand" : "bg-white text-muted-fg ring-2 ring-line",
                        )}
                      >
                        {t.done && !t.current ? <Check aria-hidden className="size-5" strokeWidth={3} /> : <Icon aria-hidden className="size-5" />}
                      </span>
                      <div className="pt-2">
                        <p className={cn("font-semibold", t.done ? "text-ink" : "text-muted-fg")}>{t.title}</p>
                        <p className="text-sm text-muted-fg">{t.time}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              <aside className="space-y-4">
                <div className="rounded-[28px] bg-ink-950 p-6 text-white">
                  <p className="text-[13px] font-bold tracking-[0.14em] text-brand uppercase">Estafeta</p>
                  <div className="mt-4 flex items-center gap-3">
                    <span className="grid size-12 place-items-center rounded-full bg-brand text-ink">
                      <Bike aria-hidden className="size-6" />
                    </span>
                    <div>
                      <p className="font-semibold">Entrega de mota</p>
                      <p className="text-sm text-white/60">Chegada prevista em breve</p>
                    </div>
                  </div>
                  <a
                    href={contact.phoneHref}
                    className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-white/10 text-sm font-semibold transition-colors hover:bg-white/20"
                  >
                    <Phone aria-hidden className="size-4 text-brand" />
                    Ligar para o apoio
                  </a>
                </div>
                <p className="rounded-2xl bg-white p-4 text-[13px] text-muted-fg ring-1 ring-line">
                  Pré-visualização: o estado em tempo real fica disponível quando o sistema de pedidos estiver ligado.
                </p>
              </aside>
            </div>
          ) : (
            <div className="rounded-[28px] bg-white p-10 text-center shadow-card ring-1 ring-line">
              <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-brand-soft">
                <Package aria-hidden className="size-8 text-ink" />
              </span>
              <h2 className="mt-5 font-display text-2xl font-extrabold text-ink">Ainda sem código?</h2>
              <p className="mx-auto mt-2 max-w-md text-muted-fg">
                O código de rastreio é enviado quando o seu pedido é confirmado. Começa por «BZ-».
              </p>
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
