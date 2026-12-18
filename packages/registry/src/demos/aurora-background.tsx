"use client";

import { PauseIcon, PlayIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { AuroraBackground } from "@/components/ui/aurora-background";
import { Button } from "@/components/ui/button";

import type { DemoMap } from "./types";

function AuroraBackgroundDemo() {
  return (
    <div className="relative isolate flex h-[30rem] w-full flex-col items-center justify-end overflow-hidden px-6 pb-16 text-center">
      <AuroraBackground />
      <h3 className="max-w-xl text-balance font-display font-semibold text-4xl tracking-tight @lg:text-5xl">
        Quiet skies over a loud launch
      </h3>
      <p className="mt-4 max-w-md text-muted-foreground">
        The light follows your primary color. Change the theme and the sky changes with it.
      </p>
    </div>
  );
}

function AuroraBackgroundColorsDemo() {
  return (
    <div className="relative isolate h-80 w-full overflow-hidden rounded-xl border bg-background">
      <AuroraBackground
        colors={["oklch(0.82 0.19 155)", "oklch(0.72 0.14 200)", "oklch(0.55 0.2 290)"]}
      />
      <p className="absolute bottom-6 left-6 font-medium text-sm">Tromsø, 23:40</p>
    </div>
  );
}

function AuroraBackgroundPausedDemo() {
  const [paused, setPaused] = React.useState(false);
  return (
    <div className="relative isolate flex h-72 w-full items-end justify-end overflow-hidden rounded-xl border bg-background p-4">
      <AuroraBackground paused={paused} speed={1.6} strength={0.7} />
      <Button variant="secondary" size="sm" onClick={() => setPaused((value) => !value)}>
        <HugeiconsIcon icon={paused ? PlayIcon : PauseIcon} strokeWidth={2} />
        {paused ? "Play" : "Pause"} animation
      </Button>
    </div>
  );
}

const demos: DemoMap = {
  "aurora-background": AuroraBackgroundDemo,
  "aurora-background-colors": AuroraBackgroundColorsDemo,
  "aurora-background-paused": AuroraBackgroundPausedDemo,
};

export default demos;
