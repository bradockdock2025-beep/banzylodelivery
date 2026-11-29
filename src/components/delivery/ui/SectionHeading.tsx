import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  tone?: "light" | "dark";
  align?: "left" | "center";
  as?: "h1" | "h2";
  className?: string;
};

/** Título de secção com o traço amarelo do template ("Os Nossos Serviços"). */
export function SectionHeading({
  eyebrow,
  title,
  description,
  tone = "light",
  align = "left",
  as: Tag = "h2",
  className,
}: Props) {
  const dark = tone === "dark";
  return (
    <div className={cn(align === "center" && "mx-auto text-center", "max-w-2xl", className)}>
      {eyebrow && (
        <p
          className={cn(
            "mb-3 inline-flex items-center gap-2 text-[13px] font-bold tracking-[0.14em] uppercase",
            dark ? "text-brand" : "text-ink",
          )}
        >
          <span aria-hidden className="h-0.5 w-6 rounded-full bg-brand" />
          {eyebrow}
        </p>
      )}
      <Tag
        className={cn(
          "font-display text-[28px] leading-[1.1] font-extrabold tracking-tight text-balance sm:text-4xl lg:text-[44px]",
          dark ? "text-white" : "text-ink",
        )}
      >
        {title}
      </Tag>
      <span
        aria-hidden
        className={cn("mt-4 block h-1.5 w-16 rounded-full bg-brand", align === "center" && "mx-auto")}
      />
      {description && (
        <p className={cn("mt-5 text-base leading-relaxed sm:text-lg", dark ? "text-white/75" : "text-muted-fg")}>
          {description}
        </p>
      )}
    </div>
  );
}
