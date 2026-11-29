import Link from "next/link";
import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// Dois formatos, como no template: `pill` para CTAs de conteúdo e
// `rounded` (raio 12px) para os botões do cabeçalho.
export const buttonStyles = cva(
  "inline-flex shrink-0 items-center justify-center gap-2.5 font-semibold whitespace-nowrap transition-[background-color,color,box-shadow,transform] duration-200 select-none focus-visible:outline-2 focus-visible:outline-offset-2 active:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-brand text-ink shadow-cta hover:bg-brand-strong focus-visible:outline-brand",
        dark: "bg-ink text-white hover:bg-ink-700 focus-visible:outline-ink",
        light:
          "bg-white text-ink shadow-card ring-1 ring-line hover:bg-surface-muted focus-visible:outline-ink",
        "outline-light":
          "border-2 border-white/90 bg-black/30 text-white backdrop-blur-sm hover:bg-white hover:text-ink focus-visible:outline-white",
        "outline-dark":
          "border-2 border-ink text-ink hover:bg-ink hover:text-white focus-visible:outline-ink",
      },
      size: {
        sm: "h-10 px-4 text-sm [&_svg]:size-4",
        md: "h-12 px-5 text-[15px] [&_svg]:size-[18px]",
        lg: "h-14 px-7 text-base [&_svg]:size-5 lg:h-16 lg:px-8 lg:text-[17px]",
      },
      shape: {
        pill: "rounded-full",
        rounded: "rounded-xl",
      },
    },
    defaultVariants: { variant: "primary", size: "md", shape: "pill" },
  },
);

type StyleProps = VariantProps<typeof buttonStyles>;

export function ButtonLink({
  className,
  variant,
  size,
  shape,
  ...props
}: ComponentProps<typeof Link> & StyleProps) {
  return <Link className={cn(buttonStyles({ variant, size, shape }), className)} {...props} />;
}

export function Button({
  className,
  variant,
  size,
  shape,
  type = "button",
  ...props
}: ComponentProps<"button"> & StyleProps) {
  return <button type={type} className={cn(buttonStyles({ variant, size, shape }), className)} {...props} />;
}
