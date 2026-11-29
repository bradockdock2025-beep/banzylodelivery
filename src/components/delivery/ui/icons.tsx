import {
  Bike,
  Building2,
  Headset,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  Store,
  UserRound,
  Zap,
  type LucideIcon,
} from "lucide-react";

// Nomes usados em content/delivery.ts → ícones lucide (vetoriais, substituem os PNG do template).
export const icons: Record<string, LucideIcon> = {
  package: Package,
  bike: Bike,
  store: Store,
  "map-pin": MapPin,
  zap: Zap,
  shield: ShieldCheck,
  headset: Headset,
  user: UserRound,
  "shopping-bag": ShoppingBag,
  building: Building2,
};
