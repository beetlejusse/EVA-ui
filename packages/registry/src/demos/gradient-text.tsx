"use client";

import { PauseIcon, PlayIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { GradientText } from "@/components/ui/gradient-text";

import type { DemoMap } from "./types";

function GradientTextDemo() {
  return (
    <h3 className="text-center font-bold font-display text-5xl leading-none tracking-tight @lg:text-8xl">
      Golden hour,
      <br />
      <GradientText>every hour</GradientText>
    </h3>
  );
}

const palettes = [
  {
    name: "Tidewater",
    note: "Cold-pressed, six weeks",
    colors: ["oklch(0.66 0.13 235)", "oklch(0.7 0.13 185)", "oklch(0.68 0.14 160)"],
  },
  {
    name: "Ember",
    note: "Smoked over beech",
    colors: ["oklch(0.63 0.22 25)", "oklch(0.7 0.18 50)", "oklch(0.66 0.2 10)"],
  },
  {
    name: "Orchard",
    note: "Windfall apples, no sugar",
    colors: ["oklch(0.62 0.16 145)", "oklch(0.7 0.16 115)"],
  },
];

function GradientTextColorsDemo() {
  const [paused, setPaused] = React.useState(false);
  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-8">
      <ul className="w-full divide-y border-y">
        {palettes.map(({ name, note, colors }) => (
          <li key={name} className="flex items-baseline justify-between gap-6 py-4">
            <GradientText
              colors={colors}
              duration={8}
              paused={paused}
              className="font-display font-semibold text-4xl tracking-tight @lg:text-5xl"
            >
              {name}
            </GradientText>
            <span className="text-end text-muted-foreground text-sm">{note}</span>
          </li>
        ))}
      </ul>
      <Button variant="outline" size="sm" onClick={() => setPaused((value) => !value)}>
        <HugeiconsIcon icon={paused ? PlayIcon : PauseIcon} strokeWidth={2} />
        {paused ? "Resume drift" : "Pause drift"}
      </Button>
    </div>
  );
}

function GradientTextStaticDemo() {
  return (
    <div className="text-center">
      <GradientText
        as="p"
        animate={false}
        angle={180}
        colors={[
          "var(--foreground)",
          "color-mix(in oklab, var(--foreground) 40%, var(--background))",
        ]}
        className="font-bold font-display text-8xl leading-none tracking-tight @lg:text-9xl"
      >
        3.0
      </GradientText>
      <p className="mt-4 text-muted-foreground">The release notes are shorter than ever.</p>
    </div>
  );
}

const demos: DemoMap = {
  "gradient-text": GradientTextDemo,
  "gradient-text-colors": GradientTextColorsDemo,
  "gradient-text-static": GradientTextStaticDemo,
};

export default demos;
