"use client";

import {
  Calendar03Icon,
  ChartLineData01Icon,
  CloudIcon,
  CreditCardIcon,
  DatabaseIcon,
  File01Icon,
  GitBranchIcon,
  Mail01Icon,
  Message01Icon,
  PauseIcon,
  PlayIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Orbit, OrbitItem, OrbitRing } from "@/components/ui/orbit";

import type { DemoMap } from "./types";

const inner = [
  { icon: Mail01Icon, label: "Mail" },
  { icon: Calendar03Icon, label: "Calendar" },
  { icon: Message01Icon, label: "Chat" },
];

const outer = [
  { icon: DatabaseIcon, label: "Database" },
  { icon: GitBranchIcon, label: "Repositories" },
  { icon: CreditCardIcon, label: "Payments" },
  { icon: CloudIcon, label: "Storage" },
  { icon: File01Icon, label: "Documents" },
  { icon: ChartLineData01Icon, label: "Analytics" },
];

const tile = "grid place-items-center rounded-xl border bg-card text-foreground shadow-sm";

function OrbitDemo() {
  return (
    <div className="grid w-full max-w-3xl items-center gap-10 @2xl:grid-cols-2">
      <div>
        <h3 className="max-w-sm text-balance font-display font-semibold text-4xl leading-[1.05] tracking-tight">
          Everything you already use, in one place
        </h3>
        <p className="mt-4 max-w-sm text-muted-foreground">
          Nine connections are ready to switch on. The rest take an API key and a minute.
        </p>
      </div>
      <Orbit pauseOnHover className="@container w-full py-6">
        <span className="grid size-16 place-items-center rounded-2xl bg-primary font-bold font-display text-primary-foreground text-xl tracking-tight shadow-lg">
          Eva
        </span>
        <OrbitRing radius="min(5.75rem, 25cqi)" duration={26}>
          {inner.map((item) => (
            <OrbitItem key={item.label} className={`${tile} size-11`}>
              <HugeiconsIcon icon={item.icon} strokeWidth={1.8} className="size-5" />
              <span className="sr-only">{item.label}</span>
            </OrbitItem>
          ))}
        </OrbitRing>
        <OrbitRing radius="min(10rem, 43cqi)" duration={44} reverse angle={18}>
          {outer.map((item) => (
            <OrbitItem key={item.label} className={`${tile} size-11`}>
              <HugeiconsIcon icon={item.icon} strokeWidth={1.8} className="size-5" />
              <span className="sr-only">{item.label}</span>
            </OrbitItem>
          ))}
        </OrbitRing>
      </Orbit>
    </div>
  );
}

const reviewers = ["AL", "GH", "HL", "KJ", "DV", "MH", "MJ"];

function OrbitPausedDemo() {
  const [paused, setPaused] = React.useState(false);
  return (
    <div className="flex flex-col items-center gap-6">
      <Orbit paused={paused} className="p-6">
        <p className="text-center">
          <span className="block font-display font-semibold text-4xl tracking-tight">7</span>
          <span className="text-muted-foreground text-sm">reading now</span>
        </p>
        <OrbitRing radius={104} duration={36} path={false}>
          {reviewers.map((name, index) => (
            <OrbitItem
              key={name}
              className="grid size-10 place-items-center rounded-full font-medium text-xs ring-4 ring-background"
              style={{
                color: `var(--chart-${(index % 5) + 1})`,
                backgroundColor: `color-mix(in oklab, var(--chart-${(index % 5) + 1}) 18%, var(--card))`,
              }}
            >
              {name}
            </OrbitItem>
          ))}
        </OrbitRing>
      </Orbit>
      <Button variant="outline" size="sm" onClick={() => setPaused((value) => !value)}>
        <HugeiconsIcon icon={paused ? PlayIcon : PauseIcon} strokeWidth={2} />
        {paused ? "Play" : "Pause"}
      </Button>
    </div>
  );
}

const rings = [
  { radius: 70, moons: 2 },
  { radius: 120, moons: 3 },
  { radius: 170, moons: 5 },
  { radius: 220, moons: 6 },
];

function OrbitHorizonDemo() {
  return (
    <div
      aria-hidden="true"
      className="relative h-60 w-full max-w-xl overflow-hidden border-foreground/20 border-b"
    >
      {/* The center sits on the lower edge, so only the upper half shows. */}
      <Orbit className="-translate-x-1/2 absolute top-5 left-1/2">
        <span className="size-16 rounded-full bg-primary" />
        {rings.map((ring, index) => (
          <OrbitRing
            key={ring.radius}
            radius={ring.radius}
            duration={24 + index * 12}
            reverse={index % 2 === 1}
            angle={index * 25}
          >
            {Array.from({ length: ring.moons }, (_, moon) => (
              <OrbitItem
                // biome-ignore lint/suspicious/noArrayIndexKey: identical dots
                key={moon}
                className={
                  moon === 0
                    ? "size-3 rounded-full bg-primary"
                    : "size-2 rounded-full bg-muted-foreground"
                }
              />
            ))}
          </OrbitRing>
        ))}
      </Orbit>
    </div>
  );
}

const demos: DemoMap = {
  orbit: OrbitDemo,
  "orbit-paused": OrbitPausedDemo,
  "orbit-horizon": OrbitHorizonDemo,
};

export default demos;
