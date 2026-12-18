"use client";

import { ArrowUp02Icon, PauseIcon, PlayIcon, RefreshIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Typewriter } from "@/components/ui/typewriter";

import type { DemoMap } from "./types";

function TypewriterDemo() {
  return (
    <h3 className="font-bold font-display text-4xl leading-none tracking-tight @lg:text-7xl">
      Copy the code.
      <br />
      Keep the <Typewriter text={["weekend.", "control.", "credit."]} className="text-primary" />
    </h3>
  );
}

const ideas = [
  "Find the customers who went quiet in March, and draft a short note to each of them.",
  "Turn this week's commits into release notes.",
  "Which three pages lose the most visitors? Suggest one fix per page.",
];

function TypewriterPromptDemo() {
  const [paused, setPaused] = React.useState(false);
  return (
    <div className="w-full max-w-lg rounded-2xl border bg-card p-3 shadow-sm">
      <p className="px-2 pt-2 text-muted-foreground leading-6">
        <Typewriter text={ideas} speed={0.04} deleteSpeed={0.012} hold={2.6} paused={paused} />
      </p>
      <div className="mt-6 flex items-center justify-between">
        <Button
          size="sm"
          variant="ghost"
          className="text-muted-foreground"
          onClick={() => setPaused((value) => !value)}
        >
          <HugeiconsIcon icon={paused ? PlayIcon : PauseIcon} strokeWidth={2} />
          {paused ? "Resume ideas" : "Pause ideas"}
        </Button>
        <Button size="icon" className="rounded-full" aria-label="Use this idea">
          <HugeiconsIcon icon={ArrowUp02Icon} strokeWidth={2} />
        </Button>
      </div>
    </div>
  );
}

const output = [
  "Checked the registry",
  "Installed no packages",
  "Created components/ui/typewriter.tsx",
];

function Terminal() {
  const [typed, setTyped] = React.useState(false);
  return (
    <div className="w-full max-w-xl overflow-hidden rounded-xl border bg-card text-left font-mono text-[0.8125rem] leading-6 shadow-sm">
      <p className="border-b px-4 py-2 text-muted-foreground text-xs">~/projects/atlas</p>
      <div className="p-4">
        <p className="flex gap-2">
          <span className="select-none text-primary">$</span>
          <Typewriter
            text="bunx shadcn add @evaui/typewriter"
            speed={0.045}
            caret={<span className="h-[1.15em] w-[0.6em] bg-foreground/80" />}
            onPhrase={() => setTyped(true)}
          />
        </p>
        <ul
          className={`mt-2 text-muted-foreground transition-opacity delay-300 duration-500 ${typed ? "opacity-100" : "opacity-0"}`}
        >
          {output.map((line) => (
            <li key={line}>
              <span className="text-emerald-600 dark:text-emerald-400">✓</span> {line}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function TypewriterTerminalDemo() {
  const [run, setRun] = React.useState(0);
  return (
    <div className="flex w-full flex-col items-center gap-6">
      <Terminal key={run} />
      <Button variant="outline" size="sm" onClick={() => setRun((value) => value + 1)}>
        <HugeiconsIcon icon={RefreshIcon} strokeWidth={2} />
        Replay
      </Button>
    </div>
  );
}

const demos: DemoMap = {
  typewriter: TypewriterDemo,
  "typewriter-prompt": TypewriterPromptDemo,
  "typewriter-terminal": TypewriterTerminalDemo,
};

export default demos;
