"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { PackageSearch } from "lucide-react";
import { routes } from "@/content/delivery";
import { cn } from "@/lib/utils";

/** Campo de rastreio (melhoria UX sobre o template). Só UI: leva a /rastrear?codigo=… */
export function TrackingForm({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  const router = useRouter();
  const id = useId();
  const [code, setCode] = useState("");
  const dark = tone === "dark";

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const value = code.trim();
        router.push(value ? `${routes.track}?codigo=${encodeURIComponent(value)}` : routes.track);
      }}
      className={cn(
        "flex w-full max-w-[520px] items-center gap-2 rounded-2xl p-1.5 pl-4 ring-1",
        dark ? "bg-white/[0.07] ring-white/15 backdrop-blur-sm" : "bg-white ring-line shadow-card",
        className,
      )}
    >
      <PackageSearch aria-hidden className={cn("size-5 shrink-0", dark ? "text-brand" : "text-ink")} />
      <label htmlFor={id} className="sr-only">
        Código de rastreio
      </label>
      <input
        id={id}
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="Código de rastreio"
        autoComplete="off"
        className={cn(
          "h-11 min-w-0 flex-1 bg-transparent text-[15px] outline-none",
          dark ? "text-white placeholder:text-white/50" : "text-ink placeholder:text-muted-fg",
        )}
      />
      <button
        type="submit"
        className="h-11 shrink-0 rounded-xl bg-brand px-4 text-sm font-semibold text-ink transition-colors hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:px-5"
      >
        Rastrear
      </button>
    </form>
  );
}
