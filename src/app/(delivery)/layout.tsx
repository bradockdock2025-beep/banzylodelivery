import type { ReactNode } from "react";
import { TopBar } from "@/components/delivery/layout/TopBar";
import { Header } from "@/components/delivery/layout/Header";
import { Footer } from "@/components/delivery/layout/Footer";
import { WhatsAppFab } from "@/components/delivery/layout/WhatsAppFab";

// Shell do Banzylo Delivery: só UI, sem chamadas à API.
export default function DeliveryLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-ink">
      <a
        href="#conteudo"
        className="sr-only z-[70] rounded-lg bg-brand px-4 py-2 font-semibold text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Saltar para o conteúdo
      </a>
      <TopBar />
      <Header />
      <main id="conteudo" className="flex-1">
        {children}
      </main>
      <Footer />
      <WhatsAppFab />
    </div>
  );
}
