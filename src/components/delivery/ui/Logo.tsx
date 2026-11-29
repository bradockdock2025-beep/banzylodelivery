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

const sizes = {
  sm: { mark: "size-10", name: "text-[17px]", slogan: "text-[10px]" },
  md: { mark: "size-12 lg:size-14", name: "text-[19px] lg:text-[22px]", slogan: "text-[10.5px] lg:text-[11.5px]" },
  lg: { mark: "size-16 lg:size-20", name: "text-[26px] lg:text-[32px]", slogan: "text-[12px] lg:text-[14px]" },
};

/**
 * Logo do template: saco amarelo com "B" (imagem) + nome escrito em HTML.
 * O nome em texto fica nítido em qualquer tamanho; os PNG dos recortes não.
 * `tone="dark"` = sobre fundo escuro ("BANZYLO" branco).
 */
export function Logo({ tone = "light", slogan = true, size = "md", className, sloganClassName, href = "/" }: Props) {
  const s = sizes[size];
  const content = (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Image
        src="/delivery/brand/logo-mark.png"
        alt=""
        width={256}
        height={256}
        className={cn(s.mark, "shrink-0 object-contain drop-shadow-[0_4px_10px_rgb(252_188_21/0.35)]")}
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
