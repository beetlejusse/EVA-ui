"use client";

import { RefreshIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { TextHighlight } from "@/components/ui/text-highlight";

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

function TextHighlightDemo() {
  return (
    <Replay>
      <h3 className="max-w-3xl text-balance text-center font-display font-semibold text-4xl leading-[1.15] tracking-tight @lg:text-6xl">
        We read <TextHighlight variant="marker">every support ticket</TextHighlight> before writing{" "}
        <TextHighlight variant="circle" delay={0.7}>
          one line
        </TextHighlight>{" "}
        of code
      </h3>
    </Replay>
  );
}

const variants = ["marker", "underline", "strike", "box", "circle"] as const;

function TextHighlightVariantsDemo() {
  return (
    <Replay>
      <ul className="w-full max-w-xl divide-y border-y">
        {variants.map((variant, index) => (
          <li
            key={variant}
            className="flex flex-col gap-2 py-4 @lg:flex-row @lg:items-baseline @lg:justify-between @lg:gap-6"
          >
            <span className="font-mono text-muted-foreground text-xs">{variant}</span>
            <span className="font-display font-medium text-2xl tracking-tight @lg:text-3xl">
              Ship when{" "}
              <TextHighlight variant={variant} delay={index * 0.2}>
                it feels right
              </TextHighlight>
            </span>
          </li>
        ))}
      </ul>
    </Replay>
  );
}

function TextHighlightProseDemo() {
  return (
    <Replay>
      <div className="max-w-xl text-lg leading-8">
        <p>
          The first version had eleven settings. We watched four people use it, and{" "}
          <TextHighlight color="oklch(0.85 0.17 95)" duration={1.2}>
            not one of them opened the panel, because the defaults were already what they wanted
          </TextHighlight>
          . So the panel is gone.
        </p>
        <p className="mt-5">
          What stays costs{" "}
          <TextHighlight variant="strike" color="var(--destructive)" delay={0.8}>
            $49
          </TextHighlight>{" "}
          <TextHighlight variant="underline" color="oklch(0.7 0.16 160)" delay={1.2}>
            $29 a month
          </TextHighlight>
          , for as long as you keep it.
        </p>
      </div>
    </Replay>
  );
}

const demos: DemoMap = {
  "text-highlight": TextHighlightDemo,
  "text-highlight-variants": TextHighlightVariantsDemo,
  "text-highlight-prose": TextHighlightProseDemo,
};

export default demos;
