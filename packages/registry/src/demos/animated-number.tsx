"use client";

import { MinusSignIcon, PlusSignIcon, RefreshIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { AnimatedNumber } from "@/components/ui/animated-number";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

import type { DemoMap } from "./types";

const dollars = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const;

function AnimatedNumberDemo() {
  const [yearly, setYearly] = React.useState(false);
  return (
    <div className="w-full max-w-md rounded-2xl border bg-card p-6 shadow-sm @lg:p-8">
      <div className="flex items-center justify-between gap-4">
        <h3 className="font-medium">Studio plan</h3>
        <div className="flex items-center gap-2">
          <Label
            htmlFor="animated-number-demo-yearly"
            className="font-normal text-muted-foreground"
          >
            Pay yearly
          </Label>
          <Switch id="animated-number-demo-yearly" checked={yearly} onCheckedChange={setYearly} />
        </div>
      </div>
      <p className="mt-8 flex items-baseline gap-2" aria-live="polite">
        <AnimatedNumber
          value={yearly ? 1180 : 118}
          format={dollars}
          className="font-display font-semibold text-5xl tracking-tight @lg:text-7xl"
        />
        <span className="whitespace-nowrap text-muted-foreground">
          {yearly ? "a year" : "a month"}
        </span>
      </p>
      <p className="mt-4 text-muted-foreground text-sm">
        {yearly ? "Two months free, billed once." : "Billed monthly. Cancel whenever you like."}
      </p>
      <Button className="mt-8 w-full">Start a trial</Button>
    </div>
  );
}

function AnimatedNumberCounterDemo() {
  const [seats, setSeats] = React.useState(9);
  return (
    <div className="flex w-full max-w-md flex-wrap items-center justify-between gap-x-6 gap-y-4 rounded-xl border bg-card p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <Button
          size="icon"
          variant="outline"
          aria-label="Remove a seat"
          disabled={seats <= 1}
          onClick={() => setSeats((value) => value - 1)}
        >
          <HugeiconsIcon icon={MinusSignIcon} strokeWidth={2} />
        </Button>
        <AnimatedNumber
          value={seats}
          duration={0.5}
          aria-live="polite"
          className="min-w-16 justify-center font-display font-semibold text-4xl tracking-tight"
        />
        <Button
          size="icon"
          variant="outline"
          aria-label="Add a seat"
          onClick={() => setSeats((value) => value + 1)}
        >
          <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} />
        </Button>
      </div>
      <div className="@lg:text-end">
        <p className="text-muted-foreground text-sm">Total</p>
        <AnimatedNumber
          value={seats * 12.5}
          format={{ style: "currency", currency: "USD" }}
          duration={0.7}
          className="font-medium text-xl"
        />
      </div>
    </div>
  );
}

const stats: { label: string; value: number; format: Intl.NumberFormatOptions }[] = [
  {
    label: "Installs this year",
    value: 1_840_000,
    format: { notation: "compact", maximumFractionDigits: 2 },
  },
  {
    label: "Requests served in time",
    value: 0.9998,
    format: { style: "percent", minimumFractionDigits: 2 },
  },
  {
    label: "Change in bundle size",
    value: -42.5,
    format: { style: "unit", unit: "kilobyte", signDisplay: "exceptZero" },
  },
];

function AnimatedNumberFormatsDemo() {
  const [run, setRun] = React.useState(0);
  return (
    <div className="flex w-full flex-col items-center gap-10">
      <dl key={run} className="grid w-full max-w-3xl gap-8 @lg:grid-cols-3">
        {stats.map(({ label, value, format }) => (
          <div key={label} className="flex flex-col-reverse gap-2 border-border border-s ps-5">
            <dt className="text-muted-foreground text-sm">{label}</dt>
            <dd>
              <AnimatedNumber
                value={value}
                from={0}
                format={format}
                duration={1.4}
                stagger={0.08}
                className="font-display font-semibold text-4xl tracking-tight"
              />
            </dd>
          </div>
        ))}
      </dl>
      <Button variant="outline" size="sm" onClick={() => setRun((value) => value + 1)}>
        <HugeiconsIcon icon={RefreshIcon} strokeWidth={2} />
        Replay
      </Button>
    </div>
  );
}

const demos: DemoMap = {
  "animated-number": AnimatedNumberDemo,
  "animated-number-counter": AnimatedNumberCounterDemo,
  "animated-number-formats": AnimatedNumberFormatsDemo,
};

export default demos;
