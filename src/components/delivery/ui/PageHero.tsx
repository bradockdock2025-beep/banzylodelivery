import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { Container } from "@/components/delivery/ui/Container";

type Props = {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  crumb: string;
  children?: ReactNode;
};

const fadeLeft = { maskImage: "linear-gradient(to right, transparent 0%, #000 55%)" } as const;

/** Cabeçalho das páginas internas: mesma linguagem do hero (preto + skyline + faixa amarela). */
export function PageHero({ eyebrow, title, description, crumb, children }: Props) {
  return (
    <section className="relative -mt-19 overflow-hidden bg-ink-950 pt-19 lg:-mt-24 lg:pt-24">
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-full opacity-40 md:w-[60%] md:opacity-70" style={fadeLeft}>
        <Image src="/delivery/places/skyline-luanda.webp" alt="" fill sizes="60vw" className="object-cover object-top" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/40 to-transparent" />
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-1.5 bg-brand" />

      <Container className="relative py-14 lg:py-20">
        <nav aria-label="Caminho" className="mb-6">
          <ol className="flex items-center gap-1.5 text-[13px] font-medium text-white/60">
            <li>
              <Link href="/" className="transition-colors hover:text-brand">
                Início
              </Link>
            </li>
            <li aria-hidden>
              <ChevronRight className="size-3.5" />
            </li>
            <li aria-current="page" className="text-white">
              {crumb}
            </li>
          </ol>
        </nav>
        {eyebrow && (
          <p className="mb-3 inline-flex items-center gap-2 text-[13px] font-bold tracking-[0.14em] text-brand uppercase">
            <span aria-hidden className="h-0.5 w-6 rounded-full bg-brand" />
            {eyebrow}
          </p>
        )}
        <h1 className="max-w-3xl font-display text-[34px] leading-[1.05] font-black tracking-tight text-balance text-white sm:text-5xl lg:text-[60px]">
          {title}
        </h1>
        {description && <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">{description}</p>}
        {children && <div className="mt-8">{children}</div>}
      </Container>
    </section>
  );
}
