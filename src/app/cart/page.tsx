import { redirect } from "next/navigation";
import CartPageBody from "@/components/cart/CartPageBody";
import { getSiteConfig } from "@/lib/api/site-config";

// Cart switched off in the admin → /cart goes back to the home
// (GUIA_FRONTEND_LOJA_BANNERS_E_CONFIG_SITE.md §2.6).
export default async function CartPage() {
  const config = await getSiteConfig();
  if (!config.header.features.cart.enabled) redirect("/");
  return <CartPageBody />;
}
