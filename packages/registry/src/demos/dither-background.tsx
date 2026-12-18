"use client";

import { DitherBackground } from "@/components/ui/dither-background";

import type { DemoMap } from "./types";

function DitherBackgroundDemo() {
  return (
    <div className="relative isolate h-[30rem] w-full overflow-hidden px-6 pt-16 text-center">
      <DitherBackground level={0.2} />
      <h3 className="mx-auto max-w-2xl text-balance font-display font-semibold text-4xl tracking-tight @lg:text-6xl">
        One bit at a time
      </h3>
      <p className="mx-auto mt-4 max-w-md text-muted-foreground">
        Every tone you see is made of pixels that are either on or off.
      </p>
    </div>
  );
}

function DitherBackgroundCellsDemo() {
  return (
    <div className="grid w-full max-w-3xl gap-4 @lg:grid-cols-3">
      {[2, 4, 8].map((cell) => (
        <figure key={cell}>
          <div className="relative isolate h-56 overflow-hidden rounded-xl border bg-background">
            <DitherBackground cell={cell} level={0.45} offset={cell * 9} />
          </div>
          <figcaption className="mt-3 font-mono text-muted-foreground text-xs">
            cell {cell}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

function DitherBackgroundCardDemo() {
  return (
    <div className="relative isolate flex h-72 w-full max-w-sm flex-col justify-between overflow-hidden rounded-xl border bg-card p-6">
      <DitherBackground
        colors={["var(--foreground)", "var(--foreground)"]}
        strength={0.5}
        level={0.22}
        cell={2}
      />
      <div>
        <p className="font-mono text-muted-foreground text-xs">Release 0.6</p>
        <h3 className="mt-3 font-display font-semibold text-3xl tracking-tight">Terminal mode</h3>
      </div>
    </div>
  );
}

const demos: DemoMap = {
  "dither-background": DitherBackgroundDemo,
  "dither-background-cells": DitherBackgroundCellsDemo,
  "dither-background-card": DitherBackgroundCardDemo,
};

export default demos;
