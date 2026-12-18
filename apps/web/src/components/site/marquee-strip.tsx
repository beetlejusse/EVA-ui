import { Star } from "@/components/icons";
import { PauseOffscreen } from "@/components/motion/pause-offscreen";
import { Marquee } from "@evaui/registry/ui/marquee";

const principles = [
  "Copy, don't install",
  "Yours to edit",
  "Accessible by default",
  "Themeable to the token",
  "Motion-native",
  "Zero lock-in",
  "Radix under the hood",
  "Tailwind v4",
  "MIT licensed",
];

const star = <Star className="size-4 shrink-0 fill-brand text-brand" />;

/**
 * A dual-row marquee band of evaui's principles, built from the library's own
 * `Marquee`: two opposing rows at different speeds, edge-faded so they dissolve
 * into the page rather than hard-cutting.
 */
export function MarqueeStrip() {
  const items = principles.map((label) => <span key={label}>{label}</span>);

  return (
    <section className="relative w-full overflow-hidden border-y border-border py-10">
      <div className="pointer-events-none absolute inset-0 bg-grid mask-fade-radial" />
      <PauseOffscreen className="relative space-y-4 font-display text-2xl font-semibold tracking-tight text-foreground/80 sm:text-3xl">
        <Marquee separator={star}>{items}</Marquee>
        <Marquee reverse duration={65} separator={star}>
          {items}
        </Marquee>
      </PauseOffscreen>
    </section>
  );
}
