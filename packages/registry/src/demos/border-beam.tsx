"use client";

import { ArrowUp01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { BorderBeam } from "@/components/ui/border-beam";
import { Button } from "@/components/ui/button";

import type { DemoMap } from "./types";

function BorderBeamDemo() {
  return (
    <div className="relative w-full max-w-sm rounded-lg border bg-card p-6">
      <p className="font-mono text-muted-foreground text-xs">Deployment 4f2c9e</p>
      <h3 className="mt-3 font-display font-semibold text-2xl tracking-tight">
        Building for production
      </h3>
      <p className="mt-2 text-muted-foreground text-sm">
        The light keeps running until the build does not.
      </p>
      <div className="mt-6 flex gap-2">
        <Button size="sm">View logs</Button>
        <Button size="sm" variant="ghost">
          Cancel
        </Button>
      </div>
      <BorderBeam />
    </div>
  );
}

function BorderBeamPairDemo() {
  return (
    <div className="relative grid h-44 w-full max-w-md place-items-center rounded-lg border bg-card">
      <p className="font-medium text-sm">Two lights, half a lap apart</p>
      <BorderBeam beams={2} duration={10} length={200} thickness={1.5} />
    </div>
  );
}

function BorderBeamInputDemo() {
  return (
    <form
      className="relative flex w-full max-w-md items-center gap-2 rounded-full border bg-card py-1.5 pr-1.5 pl-5"
      onSubmit={(event) => event.preventDefault()}
    >
      <input
        aria-label="Ask about your data"
        placeholder="Ask about your data"
        className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
      />
      <Button size="icon" type="submit" aria-label="Send" className="size-8 rounded-full">
        <HugeiconsIcon icon={ArrowUp01Icon} strokeWidth={2.5} />
      </Button>
      <BorderBeam radius="999px" duration={5} length={90} color="oklch(0.75 0.15 200)" />
    </form>
  );
}

const demos: DemoMap = {
  "border-beam": BorderBeamDemo,
  "border-beam-pair": BorderBeamPairDemo,
  "border-beam-input": BorderBeamInputDemo,
};

export default demos;
