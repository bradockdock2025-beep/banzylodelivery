import { Hero } from "@/components/delivery/home/Hero";
import { ServicesPanel } from "@/components/delivery/home/ServicesPanel";
import { RequestBand } from "@/components/delivery/home/RequestBand";
import { HowItWorks } from "@/components/delivery/home/HowItWorks";
import { FlowStrip } from "@/components/delivery/home/FlowStrip";
import { Audience } from "@/components/delivery/home/Audience";
import { Faq } from "@/components/delivery/home/Faq";
import { FinalCta } from "@/components/delivery/home/FinalCta";

// Ordem das secções: ESPEC-HOME-BANZYLO-DELIVERY.md (opção b).
export default function HomePage() {
  return (
    <>
      <Hero />
      <ServicesPanel />
      <RequestBand />
      <HowItWorks />
      <FlowStrip />
      <Audience />
      <Faq />
      <FinalCta />
    </>
  );
}
