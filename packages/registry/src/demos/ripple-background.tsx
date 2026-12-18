"use client";

import { CallIcon, Location01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { RippleBackground } from "@/components/ui/ripple-background";

import type { DemoMap } from "./types";

function RippleBackgroundDemo() {
  return (
    <div className="relative isolate grid h-[30rem] w-full place-items-center overflow-hidden">
      <RippleBackground rings={7} size={112} step={84} pulses={3} duration={5} />
      <span className="grid size-16 place-items-center rounded-full bg-primary text-primary-foreground shadow-[0_0_0_6px_color-mix(in_oklab,var(--primary)_18%,transparent),0_10px_30px_-6px_color-mix(in_oklab,var(--primary)_60%,transparent)]">
        <HugeiconsIcon icon={CallIcon} strokeWidth={2} className="size-6" />
      </span>
      <div className="absolute inset-x-0 bottom-8 text-center">
        <p className="font-medium">Calling Grace Hopper</p>
        <p className="text-muted-foreground text-sm tabular-nums">00:07</p>
      </div>
    </div>
  );
}

function RippleBackgroundBottomDemo() {
  return (
    <div className="relative isolate flex h-80 w-full flex-col items-center overflow-hidden rounded-xl border bg-card px-6 pt-14 text-center">
      <RippleBackground origin="bottom" size={220} step={150} pulses={2} duration={8} />
      <h3 className="text-balance font-display font-semibold text-3xl tracking-tight">
        On air in forty cities
      </h3>
      <p className="mt-2 max-w-sm text-muted-foreground text-sm">
        One broadcast, mixed locally for every listener.
      </p>
    </div>
  );
}

function RippleBackgroundPinDemo() {
  return (
    <div className="flex w-full max-w-sm items-center gap-4 rounded-xl border bg-card p-4">
      <span className="relative isolate grid size-20 shrink-0 place-items-center overflow-hidden rounded-lg bg-muted">
        <RippleBackground
          rings={3}
          size={26}
          step={22}
          pulses={2}
          duration={2.6}
          color="oklch(0.7 0.16 155)"
        />
        <HugeiconsIcon
          icon={Location01Icon}
          strokeWidth={2}
          className="size-5 text-emerald-600 dark:text-emerald-400"
        />
      </span>
      <div className="text-sm">
        <p className="font-medium">Courier is two stops away</p>
        <p className="text-muted-foreground">Arriving 14:20 to 14:35</p>
      </div>
    </div>
  );
}

const demos: DemoMap = {
  "ripple-background": RippleBackgroundDemo,
  "ripple-background-bottom": RippleBackgroundBottomDemo,
  "ripple-background-pin": RippleBackgroundPinDemo,
};

export default demos;
