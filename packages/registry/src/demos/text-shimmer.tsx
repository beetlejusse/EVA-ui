"use client";

import { SparklesIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { TextShimmer } from "@/components/ui/text-shimmer";

import type { DemoMap } from "./types";

function TextShimmerDemo() {
  return (
    <TextShimmer className="font-medium text-lg">Reading 14 files in your project…</TextShimmer>
  );
}

function TextShimmerStatusDemo() {
  return (
    <div className="flex w-full max-w-sm items-center gap-3 rounded-xl border bg-card p-4">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
        <HugeiconsIcon icon={SparklesIcon} strokeWidth={2} className="size-4" />
      </span>
      <div role="status" className="min-w-0 text-sm">
        <TextShimmer className="font-medium">Drafting your release notes</TextShimmer>
        <p className="text-muted-foreground">Usually takes about ten seconds.</p>
      </div>
    </div>
  );
}

function TextShimmerHeadingDemo() {
  return (
    <TextShimmer
      as="h3"
      duration={3.5}
      spread="28%"
      highlight="var(--primary)"
      className="text-center font-display font-semibold text-5xl tracking-tight @lg:text-6xl"
    >
      Something is coming
    </TextShimmer>
  );
}

const demos: DemoMap = {
  "text-shimmer": TextShimmerDemo,
  "text-shimmer-status": TextShimmerStatusDemo,
  "text-shimmer-heading": TextShimmerHeadingDemo,
};

export default demos;
