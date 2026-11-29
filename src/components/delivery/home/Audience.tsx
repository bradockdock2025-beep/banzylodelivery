import { Check } from "lucide-react";
import { Container } from "@/components/delivery/ui/Container";
import { Logo } from "@/components/delivery/ui/Logo";
import { Reveal } from "@/components/delivery/ui/Reveal";
import { icons } from "@/components/delivery/ui/icons";
import { audiences, trustBadges } from "@/content/delivery";

// Riscas diagonais discretas sobre o amarelo (o "movimento" do template).
const stripes = {
  backgroundImage:
    "repeating-linear-gradient(-55deg, rgb(11 15 20 / 0.05) 0 14px, transparent 14px 46px)",
} as const;

/** Secção 08 (parte A): painel preto com a marca + "Para quem é o serviço?". */
export function Audience() {
  return (
    <section aria-labelledby="publico-titulo" className="relative bg-brand py-16 lg:py-20" style={stripes}>
      <Container>
        <Reveal className="grid gap-5 lg:grid-cols-[minmax(0,360px)_1fr] lg:gap-6">
          <div className="relative flex flex-col justify-between overflow-hidden rounded-[28px] bg-ink-950 p-7 text-white shadow-float sm:p-9">
            <div aria-hidden className="absolute -right-16 -bottom-16 size-56 rounded-full border-[28px] border-brand/15" />
            <Logo tone="dark" size="lg" href={null} />
            <p className="relative mt-8 text-[17px] leading-relaxed text-white/80">
              Uma solução de logística completa para quem envia e para quem recebe, em toda a Angola.
            </p>
            <ul className="relative mt-6 space-y-3 border-t border-white/10 pt-6">
              {trustBadges.map((b) => {
                const Icon = icons[b.icon];
                return (
                  <li key={b.label} className="flex items-center gap-3 text-[15px] font-medium">
                    <span className="grid size-9 place-items-center rounded-lg bg-white/10">
                      <Icon aria-hidden className="size-[18px] text-brand" />
                    </span>
                    {b.label}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rounded-[28px] bg-white p-6 shadow-float sm:p-9">
            <h2 id="publico-titulo" className="font-display text-[26px] font-extrabold tracking-tight text-ink sm:text-[32px]">
              Para quem é o serviço?
            </h2>
            <ul className="mt-7 grid gap-6 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-line">
              {audiences.map((a) => {
                const Icon = icons[a.icon];
                return (
                  <li key={a.title} className="flex gap-4 sm:flex-col sm:gap-0 sm:px-6 sm:first:pl-0 sm:last:pr-0">
                    <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand text-ink shadow-cta">
                      <Icon aria-hidden className="size-7" />
                    </span>
                    <div className="sm:mt-5">
                      <h3 className="font-display text-xl font-bold text-ink">{a.title}</h3>
                      <p className="mt-1 text-[15px] text-muted-fg">{a.text}</p>
                      <ul className="mt-4 space-y-2">
                        {a.points.map((p) => (
                          <li key={p} className="flex items-start gap-2 text-[14px] font-medium text-ink">
                            <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-strong" strokeWidth={3} />
                            {p}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
