"use client";

import { ProximityText } from "@/components/ui/proximity-text";

import type { DemoMap } from "./types";

function ProximityTextDemo() {
  return (
    <div className="text-center">
      <ProximityText
        as="h3"
        from={250}
        to={800}
        radius={180}
        className="cursor-default font-display text-6xl leading-none tracking-tight @lg:text-8xl"
      >
        Come a little closer
      </ProximityText>
      <p className="mt-6 text-muted-foreground text-sm">Move your pointer over the words.</p>
    </div>
  );
}

function ProximityTextColorDemo() {
  return (
    <ProximityText
      as="p"
      effect="color"
      color="var(--foreground)"
      radius={170}
      className="max-w-2xl cursor-default text-pretty font-display font-medium text-3xl text-muted-foreground/75 leading-[1.15] tracking-tight @lg:text-4xl"
    >
      Carry the light to the part you want to read. Nothing else on the page needs to change while
      you do.
    </ProximityText>
  );
}

const links = ["Index", "Writing", "Studio", "Contact"];

function ProximityTextLiftDemo() {
  return (
    <nav aria-label="Example" className="w-full max-w-2xl">
      <ul className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        {links.map((link) => (
          <li key={link}>
            <a
              href={`#proximity-text-demo-${link.toLowerCase()}`}
              onClick={(event) => event.preventDefault()}
              className="rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <ProximityText
                effect="lift"
                radius={80}
                className="font-display font-semibold text-3xl tracking-tight"
              >
                {link}
              </ProximityText>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

const demos: DemoMap = {
  "proximity-text": ProximityTextDemo,
  "proximity-text-color": ProximityTextColorDemo,
  "proximity-text-lift": ProximityTextLiftDemo,
};

export default demos;
