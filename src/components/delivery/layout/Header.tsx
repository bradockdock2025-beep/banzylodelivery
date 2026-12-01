"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, ChevronDown, Menu, UserRound } from "lucide-react";
import { CONTAINER } from "@/components/delivery/ui/Container";
import { ButtonLink } from "@/components/delivery/ui/Button";
import { Logo } from "@/components/delivery/ui/Logo";
import { icons } from "@/components/delivery/ui/icons";
import { MobileNav } from "@/components/delivery/layout/MobileNav";
import { isActive } from "@/components/delivery/layout/nav";
import { mainNav, routes, services } from "@/content/delivery";
import { cn } from "@/lib/utils";

/**
 * Secção 02 do template: cartão branco flutuante, fixo no topo.
 * A altura do invólucro (h-19 / lg:h-24) é a mesma que o hero da Home puxa
 * para cima (-mt-19 / lg:-mt-24) para o cartão ficar sobre a fotografia.
 */
export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeMobile = useCallback(() => setMobileOpen(false), []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-50 h-19 lg:h-24">
      <div className={cn(CONTAINER, "pt-2 lg:pt-3")}>
        <div
          className={cn(
            "flex h-16 items-center gap-3 rounded-2xl bg-white/95 pr-2 pl-3 ring-1 ring-black/5 backdrop-blur-md transition-shadow duration-300 sm:pr-3 sm:pl-4 lg:h-[76px] lg:pl-5",
            scrolled ? "shadow-float" : "shadow-card",
          )}
        >
          <Logo size="md" sloganClassName="max-sm:hidden" />

          <nav aria-label="Principal" className="ml-auto hidden pl-4 xl:block">
            <ul className="flex items-center gap-0.5">
              {mainNav.map((item) =>
                item.href === routes.services ? (
                  <li key={item.href}>
                    <ServicesMenu active={isActive(pathname, item.href)} />
                  </li>
                ) : (
                  <li key={item.href}>
                    <NavLink href={item.href} active={isActive(pathname, item.href)}>
                      {item.label}
                    </NavLink>
                  </li>
                ),
              )}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-2 xl:ml-4">
            <ButtonLink href={routes.login} variant="light" shape="rounded" size="sm" className="hidden h-11 sm:inline-flex">
              <UserRound aria-hidden />
              Entrar
            </ButtonLink>
            <ButtonLink href={routes.request} shape="rounded" size="sm" className="hidden h-11 shadow-none md:inline-flex">
              Solicitar Entrega
              <ArrowRight aria-hidden />
            </ButtonLink>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Abrir menu"
              aria-expanded={mobileOpen}
              aria-controls="menu-mobile"
              className="grid size-11 place-items-center rounded-xl bg-ink text-white transition-colors hover:bg-ink-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand xl:hidden"
            >
              <Menu aria-hidden className="size-5" />
            </button>
          </div>
        </div>
      </div>

      <MobileNav open={mobileOpen} onClose={closeMobile} pathname={pathname} />
    </header>
  );
}

const navItem =
  "inline-flex h-11 items-center gap-1 rounded-xl px-2 text-[15px] whitespace-nowrap font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand 2xl:px-3";

function NavLink({ href, active, children }: { href: string; active: boolean; children: ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(navItem, active ? "bg-brand font-semibold text-ink" : "text-ink/85 hover:bg-ink/5 hover:text-ink")}
    >
      {children}
    </Link>
  );
}

/** "Serviços ▾": abre com hover ou clique; fecha com Esc, clique fora ou ao sair. */
function ServicesMenu({ active }: { active: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  const show = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const hide = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 120);
  };

  return (
    <div ref={ref} className="relative" onMouseEnter={show} onMouseLeave={hide}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="menu-servicos"
        onClick={() => setOpen((v) => !v)}
        className={cn(navItem, active ? "bg-brand font-semibold text-ink" : "text-ink/85 hover:bg-ink/5 hover:text-ink")}
      >
        Serviços
        <ChevronDown aria-hidden className={cn("size-4 transition-transform", open && "rotate-180")} />
      </button>

      <div
        id="menu-servicos"
        hidden={!open}
        className="absolute top-full left-1/2 w-[560px] -translate-x-1/2 pt-3"
      >
        <div className="grid grid-cols-2 gap-1 rounded-2xl bg-white p-2 shadow-float ring-1 ring-line">
          {services.map((s) => {
            const Icon = icons[s.icon];
            return (
              <Link
                key={s.slug}
                href={`${routes.services}#${s.slug}`}
                onClick={() => setOpen(false)}
                className="flex gap-3 rounded-xl p-3 transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-brand"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand text-ink">
                  <Icon aria-hidden className="size-5" />
                </span>
                <span>
                  <span className="block text-[15px] font-semibold text-ink">{s.title}</span>
                  <span className="block text-[13px] leading-snug text-muted-fg">{s.text}</span>
                </span>
              </Link>
            );
          })}
          <Link
            href={routes.services}
            onClick={() => setOpen(false)}
            className="col-span-2 mt-1 flex items-center justify-between rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-ink-700"
          >
            Ver todos os serviços
            <ArrowRight aria-hidden className="size-4 text-brand" />
          </Link>
        </div>
      </div>
    </div>
  );
}
