"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowRight, Mail, PackageSearch, Phone, UserRound, X } from "lucide-react";
import { ButtonLink } from "@/components/delivery/ui/Button";
import { Logo } from "@/components/delivery/ui/Logo";
import { contact, mainNav, routes } from "@/content/delivery";
import { isActive } from "@/components/delivery/layout/nav";
import { useBodyScrollLock } from "@/lib/use-body-scroll-lock";
import { cn } from "@/lib/utils";

type Props = { open: boolean; onClose: () => void; pathname: string };

/** Gaveta lateral (< 1280px): menu, rastreio, Entrar, CTA e contactos. */
export function MobileNav({ open, onClose, pathname }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  useBodyScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    panel?.querySelector<HTMLElement>("button, a")?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (e.key !== "Tab" || !panel) return;
      // Mantém o foco dentro da gaveta.
      const items = panel.querySelectorAll<HTMLElement>("a, button");
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div className={cn("fixed inset-0 z-[60] xl:hidden", !open && "pointer-events-none")} aria-hidden={!open}>
      <div
        onClick={onClose}
        className={cn("absolute inset-0 bg-ink-950/60 backdrop-blur-sm transition-opacity duration-300", open ? "opacity-100" : "opacity-0")}
      />
      <div
        id="menu-mobile"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        inert={!open}
        className={cn(
          "absolute inset-y-0 right-0 flex w-[min(380px,88vw)] flex-col bg-white shadow-float transition-transform duration-300 ease-out",
          open ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <Logo size="sm" slogan={false} href={null} />
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar menu"
            className="grid size-11 place-items-center rounded-xl bg-surface-muted text-ink transition-colors hover:bg-line focus-visible:outline-2 focus-visible:outline-brand"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>

        <nav aria-label="Menu móvel" className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-1">
            {mainNav.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onClose}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-12 items-center justify-between rounded-xl px-4 text-base font-semibold transition-colors",
                      active ? "bg-brand text-ink" : "text-ink hover:bg-surface-muted",
                    )}
                  >
                    {item.label}
                    <ArrowRight aria-hidden className={cn("size-4", active ? "text-ink" : "text-ink/30")} />
                  </Link>
                </li>
              );
            })}
          </ul>

          <Link
            href={routes.track}
            onClick={onClose}
            className="mt-4 flex items-center gap-3 rounded-2xl bg-ink px-4 py-4 text-white transition-colors hover:bg-ink-700"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-brand text-ink">
              <PackageSearch aria-hidden className="size-5" />
            </span>
            <span>
              <span className="block text-[15px] font-semibold">Acompanhe a sua encomenda</span>
              <span className="block text-[13px] text-white/65">Introduza o código de rastreio</span>
            </span>
          </Link>
        </nav>

        <div className="space-y-3 border-t border-line p-5">
          <div className="grid grid-cols-2 gap-2">
            <ButtonLink href={routes.login} onClick={onClose} variant="light" shape="rounded" className="w-full">
              <UserRound aria-hidden />
              Entrar
            </ButtonLink>
            <ButtonLink href={routes.request} onClick={onClose} shape="rounded" className="w-full shadow-none">
              Solicitar
              <ArrowRight aria-hidden />
            </ButtonLink>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-sm text-muted-fg">
            <a href={contact.phoneHref} className="inline-flex items-center gap-2 hover:text-ink">
              <Phone aria-hidden className="size-4 text-brand-strong" />
              {contact.phoneDisplay}
            </a>
            <a href={`mailto:${contact.email}`} className="inline-flex items-center gap-2 hover:text-ink">
              <Mail aria-hidden className="size-4 text-brand-strong" />
              {contact.email}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
