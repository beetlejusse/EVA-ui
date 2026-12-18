import { Star } from "@/components/icons";
import { Marquee } from "@evaui/registry/ui/marquee";

/*
 * Marquee demos. A marquee's intrinsic width is its whole (very long) track,
 * so each demo pins itself to the stage with `w-full min-w-0` instead of
 * letting the centered flex stage size it from that content.
 */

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

const features = [
  { title: "Copy, don't install", body: "The source lands in your repo, not in node_modules." },
  { title: "Yours to edit", body: "Change a class, a prop, or the whole component." },
  { title: "Themeable to the token", body: "Colors and radii read from your CSS variables." },
  { title: "Zero lock-in", body: "No package to upgrade and nothing to migrate off." },
  { title: "MIT licensed", body: "Use it in personal and commercial projects." },
];

const star = <Star className="size-4 shrink-0 fill-primary text-primary" />;

function FeatureCard({
  title,
  body,
  className,
}: (typeof features)[number] & { className: string }) {
  return (
    <article className={`rounded-xl border border-border bg-card p-4 text-left ${className}`}>
      <h3 className="font-medium text-sm">{title}</h3>
      <p className="mt-1 text-muted-foreground text-sm leading-relaxed">{body}</p>
    </article>
  );
}

export function MarqueeRowsDemo() {
  const items = principles.map((label) => <span key={label}>{label}</span>);

  return (
    <div className="w-full min-w-0 space-y-4 font-display font-semibold text-2xl text-foreground/80 tracking-tight">
      <Marquee separator={star}>{items}</Marquee>
      <Marquee reverse duration={65} separator={star}>
        {items}
      </Marquee>
    </div>
  );
}

export function MarqueeCardsDemo() {
  return (
    <Marquee pauseOnHover duration={30} gap="1rem" className="w-full min-w-0">
      {features.map((feature) => (
        <FeatureCard key={feature.title} {...feature} className="w-64" />
      ))}
    </Marquee>
  );
}

export function MarqueeVerticalDemo() {
  const cards = features.map((feature) => (
    <FeatureCard key={feature.title} {...feature} className="w-56" />
  ));

  return (
    <div className="flex justify-center gap-4">
      <Marquee vertical duration={30} gap="1rem" className="h-72">
        {cards}
      </Marquee>
      <Marquee vertical reverse duration={30} gap="1rem" className="hidden h-72 @lg:flex">
        {cards}
      </Marquee>
    </div>
  );
}
