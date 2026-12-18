"use client";

import { RefreshIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { TextReveal } from "@/components/ui/text-reveal";

import type { DemoMap } from "./types";

/** Remounts its children, so an entrance can be watched again. */
function Replay({ children }: { children: React.ReactNode }) {
  const [run, setRun] = React.useState(0);
  return (
    <div className="flex w-full flex-col items-center gap-8">
      <React.Fragment key={run}>{children}</React.Fragment>
      <Button variant="outline" size="sm" onClick={() => setRun((value) => value + 1)}>
        <HugeiconsIcon icon={RefreshIcon} strokeWidth={2} />
        Replay
      </Button>
    </div>
  );
}

function TextRevealDemo() {
  return (
    <Replay>
      <TextReveal
        as="h3"
        effect="blur"
        className="max-w-2xl text-balance text-center font-display font-semibold text-4xl leading-[1.05] tracking-tight @lg:text-6xl"
      >
        Interfaces people <span className="text-primary">remember</span> the next morning
      </TextReveal>
    </Replay>
  );
}

const effects = ["rise", "blur", "mask", "fade"] as const;

function TextRevealEffectsDemo() {
  return (
    <Replay>
      <div className="grid w-full max-w-2xl gap-x-10 gap-y-8 @lg:grid-cols-2">
        {effects.map((effect) => (
          <div key={effect} className="border-border border-l pl-5">
            <p className="font-mono text-muted-foreground text-xs">{effect}</p>
            <TextReveal
              effect={effect}
              className="mt-2 font-display font-medium text-2xl tracking-tight"
            >
              Good type does the heavy lifting
            </TextReveal>
          </div>
        ))}
      </div>
    </Replay>
  );
}

function TextRevealLettersDemo() {
  return (
    <Replay>
      <TextReveal
        as="h3"
        by="letter"
        effect="mask"
        duration={0.7}
        className="font-bold font-display text-6xl tracking-tighter @lg:text-8xl"
      >
        Copenhagen
      </TextReveal>
    </Replay>
  );
}

const demos: DemoMap = {
  "text-reveal": TextRevealDemo,
  "text-reveal-effects": TextRevealEffectsDemo,
  "text-reveal-letters": TextRevealLettersDemo,
};

export default demos;
