import { getPublicEntries } from "@evaui/registry/registry";

import { FaqSection } from "@/components/site/faq-section";
import { Hero } from "@/components/site/hero";
import { HowItWorksSection } from "@/components/site/how-it-works-section";
import { MarqueeStrip } from "@/components/site/marquee-strip";
import { PrinciplesSection } from "@/components/site/principles-section";

const componentCount = getPublicEntries().length;

export default function HomePage() {
  return (
    <div className="space-y-3 pb-3 sm:space-y-4 sm:pb-4">
      <Hero componentCount={componentCount} />
      <MarqueeStrip />
      <PrinciplesSection />
      <HowItWorksSection />
      <FaqSection />
    </div>
  );
}
