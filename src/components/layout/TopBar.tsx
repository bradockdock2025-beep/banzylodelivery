"use client";

import Link from "next/link";
import { MapPin } from "lucide-react";
import type { TopBarConfigApi } from "@/types/api/topbar";
import { useCustomerAuth } from "@/components/providers/CustomerAuthProvider";
import { SITE_CONTAINER } from "./site-container";

// Black info strip above the logo row (Home Redesign V2 §3). Pure
// presentation: everything except the account link comes from `config`.
// Narrow screens drop items progressively — messages below xl (they only fit
// from there), phone and secondary links below md — so mobile keeps just
// location + account. Template sizes/spacing kick in at 1700px, close to the
// 1774px width the template is drawn at.
export default function TopBar({ config }: { config: TopBarConfigApi }) {
  return (
    <div className="bg-ink text-white">
      <div className={`${SITE_CONTAINER} flex h-11 items-center justify-between gap-6 text-xs font-medium 3xl:text-[13.5px]`}>
        <div className="flex min-w-0 items-center gap-6 overflow-hidden 3xl:gap-[92px]">
          {config.location && (
            <span className="flex shrink-0 items-center gap-2 font-semibold 3xl:text-[15px]">
              <MapPin className="h-[18px] w-[18px] fill-white stroke-ink" strokeWidth={2.25} aria-hidden />
              {config.location}
            </span>
          )}
          {config.messages.length > 0 && (
            <ul className="hidden items-center xl:flex">
              {config.messages.map((message, index) => (
                <li key={message} className="flex items-center">
                  {index > 0 && <Divider compact />}
                  <span className="whitespace-nowrap">{message}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <ul className="flex shrink-0 items-center">
          {config.contact && (
            <li className="hidden items-center md:flex">
              <a
                href={`https://wa.me/${config.contact.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 whitespace-nowrap hover:text-brand"
              >
                <WhatsAppIcon />
                {config.contact.phoneDisplay}
              </a>
              <Divider />
            </li>
          )}
          {config.links.map((link) => (
            <li key={link.label} className="hidden items-center md:flex">
              <Link href={link.href} className="whitespace-nowrap hover:text-brand">
                {link.label}
              </Link>
              <Divider />
            </li>
          ))}
          <li>
            <AccountLink />
          </li>
        </ul>
      </div>
    </div>
  );
}

// Logged in -> /account, otherwise /login. While the initial session check
// runs (`isLoading`) it keeps the visitor label, same rule as Header's
// AccountLink, so a returning customer never sees /account flash to /login.
function AccountLink() {
  const { customer, isLoading } = useCustomerAuth();
  const isLoggedIn = !isLoading && !!customer;
  return (
    <Link href={isLoggedIn ? "/account" : "/login"} className="whitespace-nowrap hover:text-brand">
      {isLoggedIn ? "A minha conta" : "Entrar / Registrar"}
    </Link>
  );
}

// Template spacing: ~22px either side between the messages, ~33px between
// the right-hand links.
function Divider({ compact = false }: { compact?: boolean }) {
  return (
    <span
      aria-hidden
      className={`mx-3.5 h-3.5 w-px bg-white/60 ${compact ? "3xl:mx-[22px]" : "3xl:mx-8"}`}
    />
  );
}

// lucide-react no longer ships brand icons, so the WhatsApp glyph is inline.
function WhatsAppIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M20.5 11.7a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.4-4.3a8.5 8.5 0 1 1 15.6-4.5Z" strokeLinejoin="round" />
      <path
        d="M9 8.3c.2-.4.5-.4.8-.4h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.7l-.5.6c.6 1.1 1.5 2 2.6 2.6l.6-.5c.2-.2.5-.2.7-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3 0 .6-.4.8-.5.3-1.2.5-1.9.3-2.6-.7-4.9-3-5.6-5.6-.2-.7 0-1.4.1-2.1Z"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}
