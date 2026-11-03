"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, Clock, Zap } from "lucide-react";
import type { SuperOfertasCampaignApi } from "@/types/api/super-ofertas";

// The SuperOfertas band (GUIA_FRONTEND_SUPER_OFERTAS.md §2.1/§7): title,
// description, "Até -N%" and a countdown to endsAt. On the Home the whole
// band links to /ofertas (`href`); on /ofertas itself it is just a header.
// Drawn in the site identity (ink + brand yellow), not the guide's red —
// a red block was the one element off-palette on the Home.
export default function SuperOfertasBand({
  campaign,
  href,
}: {
  campaign: SuperOfertasCampaignApi;
  href?: string;
}) {
  const content = (
    <>
      {/* Brand-yellow energy on the right: a soft glow plus faint diagonal
       * stripes — decoration only, never behind the text. */}
      <span
        aria-hidden
        className="pointer-events-none absolute -right-16 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full bg-brand/25 blur-3xl"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 opacity-[0.09] [background-image:repeating-linear-gradient(135deg,var(--color-brand)_0_12px,transparent_12px_28px)] [mask-image:linear-gradient(to_right,transparent,black_70%)] sm:block"
      />

      <div className="relative flex flex-wrap items-center gap-x-5 gap-y-3 px-4 py-4 sm:px-6 lg:py-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand lg:h-11 lg:w-11">
            <Zap className="h-5 w-5 fill-ink text-ink" strokeWidth={2} aria-hidden />
          </span>
          <div className="min-w-0">
            <h2 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl 3xl:text-[28px]">
              {campaign.banner.title}
            </h2>
            {campaign.banner.description && (
              <p className="text-xs text-white/70 sm:text-sm">{campaign.banner.description}</p>
            )}
          </div>
        </div>

        {campaign.maxDiscountPercent > 0 && (
          <span className="rounded-full bg-brand px-3 py-1 text-sm font-extrabold text-ink sm:text-base">
            Até -{campaign.maxDiscountPercent}%
          </span>
        )}
        <Countdown endsAt={campaign.endsAt} />

        {href && (
          <span className="ml-auto flex items-center gap-1 rounded-full bg-brand px-4 py-2 text-sm font-bold text-ink transition-colors group-hover:bg-white">
            Ver todas
            <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" strokeWidth={2.5} />
          </span>
        )}
      </div>
    </>
  );

  const className = "relative block overflow-hidden rounded-[3px] bg-ink";
  return href ? (
    <Link href={href} className={`group ${className}`}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}

// "Termina em 6d 23h" / "Termina em 5h 12m", refreshed every 30s. Rendered
// only after mount (time is client-only — avoids a server/client mismatch).
function Countdown({ endsAt }: { endsAt: string | null }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    if (!endsAt) return;
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 30_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, [endsAt]);

  if (!endsAt || now === null) return null;
  const ms = new Date(endsAt).getTime() - now;
  if (ms <= 0) return null;

  const totalMinutes = Math.floor(ms / 60_000);
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;
  const label = days > 0 ? `${days}d ${hours}h` : `${hours}h ${minutes}m`;

  return (
    <span className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-white sm:text-sm">
      <Clock className="h-3.5 w-3.5 text-brand" strokeWidth={2} aria-hidden />
      Termina em {label}
    </span>
  );
}
