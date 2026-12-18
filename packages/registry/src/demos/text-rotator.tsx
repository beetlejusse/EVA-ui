"use client";

import { PauseIcon, PlayIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { TextRotator } from "@/components/ui/text-rotator";

import type { DemoMap } from "./types";

function TextRotatorDemo() {
  return (
    <h3 className="text-center font-display font-semibold text-4xl leading-[1.05] tracking-tight @lg:text-7xl">
      Make{" "}
      <TextRotator
        words={["checkout", "settings", "onboarding", "search"]}
        className="text-primary"
      />{" "}
      feel
      <br />
      effortless
    </h3>
  );
}

const effects = ["roll", "flip", "blur", "slide"] as const;

function TextRotatorEffectsDemo() {
  return (
    <div className="grid w-full max-w-2xl gap-x-10 gap-y-8 @lg:grid-cols-2">
      {effects.map((effect) => (
        <div key={effect} className="border-border border-s ps-5">
          <p className="font-mono text-muted-foreground text-xs">{effect}</p>
          <p className="mt-2 font-display font-medium text-3xl tracking-tight">
            Live in{" "}
            <TextRotator
              effect={effect}
              words={["minutes", "one command", "an afternoon"]}
              className="text-primary"
            />
          </p>
        </div>
      ))}
    </div>
  );
}

const offices = [
  { city: "Lisbon", name: "Ada Lovelace", initials: "AL", until: "Until 18:00" },
  { city: "São Paulo", name: "Katherine Johnson", initials: "KJ", until: "Until 23:00" },
  { city: "Oslo", name: "Grace Hopper", initials: "GH", until: "Until 07:00" },
];

function TextRotatorSyncedDemo() {
  const [index, setIndex] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const office = offices[index];
  return (
    <div className="w-full max-w-sm rounded-xl border bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <h3 className="font-semibold text-xl leading-8 tracking-tight">
          On call in{" "}
          <TextRotator
            words={offices.map((item) => item.city)}
            label="Lisbon, São Paulo or Oslo"
            interval={3}
            paused={paused}
            pauseOnHover
            onChange={setIndex}
            className="rounded-md bg-primary/10 px-2 text-primary"
          />
        </h3>
        <Button
          size="icon"
          variant="ghost"
          className="-me-2 -mt-1 size-8 text-muted-foreground"
          aria-label={paused ? "Resume" : "Pause"}
          onClick={() => setPaused((value) => !value)}
        >
          <HugeiconsIcon icon={paused ? PlayIcon : PauseIcon} strokeWidth={2} />
        </Button>
      </div>
      <div key={index} className="fade-in-0 mt-5 flex animate-in items-center gap-3 duration-500">
        <span className="grid size-9 place-items-center rounded-full bg-secondary font-medium text-secondary-foreground text-xs">
          {office?.initials}
        </span>
        <div className="text-sm leading-5">
          <p className="font-medium">{office?.name}</p>
          <p className="text-muted-foreground">{office?.until}</p>
        </div>
      </div>
    </div>
  );
}

const demos: DemoMap = {
  "text-rotator": TextRotatorDemo,
  "text-rotator-effects": TextRotatorEffectsDemo,
  "text-rotator-synced": TextRotatorSyncedDemo,
};

export default demos;
