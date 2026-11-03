import type { ComponentType } from "react";
import { Clock, CreditCard, Gift, MapPin, Package, RefreshCcw, ShieldCheck, Star, Wallet } from "lucide-react";
import type { TrustBarIconKey, TrustBarItemApi } from "@/types/api/trust-bar";
import { SITE_CONTAINER } from "@/components/layout/site-container";

type IconProps = { className?: string };

// Heavy outline glyphs as drawn in the template. Truck, headset and shield-
// lock are custom (lucide's versions differ visibly: no speed lines, no solid
// ear cups/mic, padlock in the corner); lucide's ShieldCheck already matches.
const STROKE = 1.9;

const ICONS: Record<TrustBarIconKey, ComponentType<IconProps>> = {
  truck: TruckIcon,
  "shield-check": (props) => <ShieldCheck strokeWidth={STROKE} {...props} />,
  headset: HeadsetIcon,
  "shield-lock": ShieldLockIcon,
  // The other keys the admin can pick — plain lucide glyphs, same weight.
  "credit-card": (props) => <CreditCard strokeWidth={STROKE} {...props} />,
  wallet: (props) => <Wallet strokeWidth={STROKE} {...props} />,
  package: (props) => <Package strokeWidth={STROKE} {...props} />,
  "refresh-ccw": (props) => <RefreshCcw strokeWidth={STROKE} {...props} />,
  "map-pin": (props) => <MapPin strokeWidth={STROKE} {...props} />,
  clock: (props) => <Clock strokeWidth={STROKE} {...props} />,
  gift: (props) => <Gift strokeWidth={STROKE} {...props} />,
  star: (props) => <Star strokeWidth={STROKE} {...props} />,
};

// Guarantees strip right under the hero (Home Redesign V2 template §7),
// measured at 1774px: ~124px tall on #FAFAFB; four equal columns split by
// thin grey rules (~68px tall); ~52px heavy black icon, 28px gap, 16px title
// over a 14px grey subtitle. Items sit left-aligned in their column — ~44px
// in from the edge in the first one, ~76px in the others — not centred.
// Template sizes apply from 3xl; lg scales them down so four fit; below lg
// (not in the template) it becomes a 2×2 grid without the rules.
export default function TrustBar({ items }: { items: TrustBarItemApi[] }) {
  if (items.length === 0) return null;

  return (
    <section aria-label="Garantias" className="bg-[#fafafb]">
      <ul className={`${SITE_CONTAINER} grid grid-cols-2 gap-x-4 gap-y-6 py-7 lg:h-[124px] lg:grid-cols-4 lg:gap-0 lg:py-0`}>
        {items.map((item, i) => {
          const Icon = ICONS[item.icon];
          return (
            <li
              key={item.title}
              className="relative flex items-center gap-3 lg:gap-4 lg:pl-[6%] lg:first:pl-[3%] 3xl:gap-7 3xl:pl-[76px] 3xl:first:pl-[44px]"
            >
              {i > 0 && (
                <span aria-hidden className="absolute left-0 top-1/2 hidden h-[68px] w-px -translate-y-1/2 bg-neutral-300 lg:block" />
              )}
              {Icon && <Icon className="h-9 w-9 shrink-0 text-ink lg:h-10 lg:w-10 3xl:h-[52px] 3xl:w-[52px]" />}
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink lg:text-[15px] 3xl:text-base">{item.title}</p>
                <p className="mt-1 text-xs text-[#86868d] lg:text-[13px] 3xl:mt-1.5 3xl:text-sm">{item.subtitle}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function TruckIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {/* speed lines */}
      <path d="M1.5 9h2.5M1 12.5h3M2 16h2" />
      {/* cargo box */}
      <path d="M6.5 17.5H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h8.5a1 1 0 0 1 1 1v11.5H10.5" />
      {/* cab */}
      <path d="M15.5 9h3.3a1 1 0 0 1 .8.4l2.7 3.5a1 1 0 0 1 .2.6v3a1 1 0 0 1-1 1h-.5" />
      <path d="M15.5 12.5h6.5" />
      <circle cx="8.5" cy="18" r="2" />
      <circle cx="19" cy="18" r="2" />
    </svg>
  );
}

function HeadsetIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M4.5 13v-1.5a7.5 7.5 0 0 1 15 0V13" />
      <rect x="2.5" y="11.5" width="4.5" height="7" rx="2" fill="currentColor" />
      <rect x="17" y="11.5" width="4.5" height="7" rx="2" fill="currentColor" />
      <path d="M19.5 18.5a3.5 3.5 0 0 1-3.5 3h-2.5" />
      <rect x="9.5" y="20.25" width="4.5" height="2.5" rx="1.25" fill="currentColor" stroke="none" />
    </svg>
  );
}

function ShieldLockIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
      <path d="M10.25 11.5V10a1.75 1.75 0 0 1 3.5 0v1.5" strokeWidth={1.6} />
      <rect x="8.75" y="11.25" width="6.5" height="5.25" rx="1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="13.6" r="0.85" fill="#fafafb" stroke="none" />
    </svg>
  );
}
