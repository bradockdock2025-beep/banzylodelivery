import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

type Props = {
  tone?: "light" | "dark";
  slogan?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
  sloganClassName?: string;
  href?: string | null;
};

// O símbolo é horizontal (720×324): a altura manda, a largura acompanha.
const sizes = {
  sm: { mark: "h-8", name: "text-[17px]", slogan: "text-[10px]" },
  md: { mark: "h-9 lg:h-10 2xl:h-11", name: "text-[19px] lg:text-[21px] 2xl:text-[22px]", slogan: "text-[10.5px] lg:text-[11.5px]" },
  lg: { mark: "h-12 lg:h-16", name: "text-[26px] lg:text-[32px]", slogan: "text-[12px] lg:text-[14px]" },
};

/**
 * Logo: símbolo "Bê Entrega em Movimento" (imagem) + nome escrito em HTML.
 * O nome em texto fica nítido em qualquer tamanho; os PNG dos recortes não.
 * `tone="dark"` = sobre fundo escuro ("BANZYLO" branco).
 */
export function Logo({ tone = "light", slogan = true, size = "md", className, sloganClassName, href = "/" }: Props) {
  const s = sizes[size];
  const content = (
    <span className={cn("inline-flex shrink-0 items-center gap-2.5", className)}>
      <Image
        src="/delivery/brand/logo-be.webp"
        alt=""
        width={720}
        height={324}
        className={cn(s.mark, "w-auto shrink-0 object-contain")}
      />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display font-black tracking-[-0.01em] uppercase",
            s.name,
            tone === "dark" ? "text-white" : "text-ink",
          )}
        >
          Banzylo
        </span>
        <span className={cn("font-display font-black tracking-[-0.01em] uppercase", s.name, tone === "dark" ? "text-brand" : "text-ink")}>
          Delivery
        </span>
        {slogan && (
          <span
            className={cn(
              "mt-1 font-display font-semibold whitespace-nowrap italic",
              s.slogan,
              sloganClassName,
              tone === "dark" ? "text-white/80" : "text-ink/75",
            )}
          >
            Mais perto de si, sempre!
          </span>
        )}
      </span>
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} aria-label="Banzylo Delivery — página inicial" className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand">
      {content}
    </Link>
  );
}
