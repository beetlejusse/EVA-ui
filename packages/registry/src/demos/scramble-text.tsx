"use client";

import { ArrowUpRight01Icon, RefreshIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { ScrambleText } from "@/components/ui/scramble-text";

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

function ScrambleTextDemo() {
  return (
    <Replay>
      <ScrambleText
        as="h3"
        duration={1.4}
        className="max-w-3xl text-balance text-center font-display font-semibold text-5xl leading-none tracking-tight @lg:text-7xl"
      >
        Nothing here is left to chance
      </ScrambleText>
    </Replay>
  );
}

const projects = [
  { title: "Harbor booking", year: "2026" },
  { title: "Night train timetable", year: "2025" },
  { title: "Field recorder", year: "2025" },
  { title: "Seed catalogue", year: "2024" },
];

function ScrambleTextHoverDemo() {
  return (
    <ul className="w-full max-w-lg border-t">
      {projects.map(({ title, year }) => (
        <li key={title} className="border-b">
          <a
            href={`#${title.toLowerCase().replaceAll(" ", "-")}`}
            onClick={(event) => event.preventDefault()}
            className="group flex items-center gap-4 rounded-sm py-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <span className="font-mono text-muted-foreground text-xs">{year}</span>
            <ScrambleText
              trigger="hover"
              duration={0.6}
              className="font-display font-medium text-xl tracking-tight"
            >
              {title}
            </ScrambleText>
            <HugeiconsIcon
              icon={ArrowUpRight01Icon}
              strokeWidth={2}
              className="ms-auto size-4 text-muted-foreground transition-[color,transform] duration-200 group-hover:text-primary motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
            />
          </a>
        </li>
      ))}
    </ul>
  );
}

const steps = ["Finding a relay", "Exchanging keys", "Secure channel open"];

function ScrambleTextStatusDemo() {
  const [step, setStep] = React.useState(0);
  return (
    <div className="flex w-full max-w-md items-center gap-4 rounded-xl border bg-card p-4">
      <span
        className={`size-2 shrink-0 rounded-full transition-colors duration-500 ${step === steps.length - 1 ? "bg-emerald-500" : "bg-amber-500"}`}
      />
      <p role="status" className="min-w-0 flex-1 font-mono text-sm">
        <ScrambleText trigger="mount" duration={0.7} characters="01">
          {steps[step] ?? ""}
        </ScrambleText>
      </p>
      <Button
        size="sm"
        variant="secondary"
        onClick={() => setStep((value) => (value + 1) % steps.length)}
      >
        {step === steps.length - 1 ? "Reconnect" : "Next step"}
      </Button>
    </div>
  );
}

const orders = ["start", "end", "center", "random"] as const;

function ScrambleTextOrderDemo() {
  return (
    <Replay>
      <div className="grid w-full max-w-2xl gap-x-10 gap-y-8 @lg:grid-cols-2">
        {orders.map((from) => (
          <div key={from} className="border-border border-s ps-5">
            <p className="font-mono text-muted-foreground text-xs">{from}</p>
            <ScrambleText
              as="p"
              from={from}
              duration={1.6}
              className="mt-2 font-display font-medium text-3xl tracking-tight"
            >
              Order out of noise
            </ScrambleText>
          </div>
        ))}
      </div>
    </Replay>
  );
}

const demos: DemoMap = {
  "scramble-text": ScrambleTextDemo,
  "scramble-text-hover": ScrambleTextHoverDemo,
  "scramble-text-status": ScrambleTextStatusDemo,
  "scramble-text-order": ScrambleTextOrderDemo,
};

export default demos;
