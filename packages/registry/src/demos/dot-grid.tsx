"use client";

import { DotGrid } from "@/components/ui/dot-grid";

import type { DemoMap } from "./types";

function DotGridDemo() {
  return (
    <div className="relative isolate flex h-[30rem] w-full flex-col items-center justify-center overflow-hidden px-6 text-center">
      <DotGrid />
      <h3 className="max-w-2xl text-balance font-display font-semibold text-4xl tracking-tight @lg:text-6xl">
        Press anywhere
      </h3>
      <p className="mt-4 max-w-sm text-muted-foreground">
        The dots light up under the pointer, and a press sends a ring through them.
      </p>
    </div>
  );
}

function DotGridFineDemo() {
  return (
    <div className="relative isolate flex h-72 w-full max-w-2xl flex-col justify-end overflow-hidden rounded-xl border bg-card p-6">
      <DotGrid gap={14} size={1.5} radius={110} push={5} />
      <p className="font-medium text-sm">Audio workspace</p>
      <p className="text-muted-foreground text-sm">A finer grid with a shorter reach.</p>
    </div>
  );
}

function DotGridStillDemo() {
  return (
    <div className="relative isolate h-72 w-full overflow-hidden rounded-xl border bg-background">
      <DotGrid
        gap={32}
        size={4}
        radius={220}
        push={0}
        ripple={false}
        activeColor="oklch(0.78 0.16 70)"
      />
    </div>
  );
}

const demos: DemoMap = {
  "dot-grid": DotGridDemo,
  "dot-grid-fine": DotGridFineDemo,
  "dot-grid-still": DotGridStillDemo,
};

export default demos;
