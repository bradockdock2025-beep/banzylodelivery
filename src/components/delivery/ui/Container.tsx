import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Largura de leitura do site (1280px) com margens laterais responsivas. */
export const CONTAINER = "mx-auto w-full max-w-[1280px] px-5 sm:px-6 lg:px-8";

export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn(CONTAINER, className)} {...props} />;
}
