"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Starfield } from "@/components/ui/starfield";

import type { DemoMap } from "./types";

function StarfieldDemo() {
  return (
    <div className="relative isolate flex h-[30rem] w-full flex-col items-center justify-center overflow-hidden px-6 text-center">
      <Starfield density={5} />
      <p className="text-muted-foreground text-sm">Launching 14 March</p>
      <h3 className="mt-4 max-w-2xl text-balance font-display font-semibold text-4xl tracking-tight @lg:text-6xl">
        Room to think, at last
      </h3>
    </div>
  );
}

function StarfieldWarpDemo() {
  const [fast, setFast] = React.useState(false);
  return (
    <div className="relative isolate flex h-80 w-full items-end justify-center overflow-hidden rounded-xl border bg-background pb-6">
      <Starfield mode="warp" density={4} speed={fast ? 6 : 1} />
      <Button variant="secondary" onClick={() => setFast((value) => !value)}>
        {fast ? "Drop to cruising speed" : "Engage"}
      </Button>
    </div>
  );
}

function StarfieldCardDemo() {
  return (
    <div className="relative isolate flex h-56 w-full max-w-md flex-col justify-between overflow-hidden rounded-xl border bg-card p-6">
      <Starfield color="var(--primary)" density={5} parallax={8} speed={0.6} />
      <p className="font-medium text-sm">Night shift</p>
      <p className="max-w-60 text-muted-foreground text-sm">
        Scheduled jobs run between 02:00 and 05:00, when the cluster is quiet.
      </p>
    </div>
  );
}

const demos: DemoMap = {
  starfield: StarfieldDemo,
  "starfield-warp": StarfieldWarpDemo,
  "starfield-card": StarfieldCardDemo,
};

export default demos;
