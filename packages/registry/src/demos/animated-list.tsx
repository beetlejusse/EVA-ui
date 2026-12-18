"use client";

import {
  Comment01Icon,
  CreditCardIcon,
  GitMergeIcon,
  PauseIcon,
  PlayIcon,
  PlusSignIcon,
  RefreshIcon,
  Rocket01Icon,
  StarIcon,
  UserAdd01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { AnimatedList } from "@/components/ui/animated-list";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import type { DemoMap } from "./types";

const events = [
  { icon: Rocket01Icon, title: "Production is live", detail: "Deployed from main by Ada" },
  { icon: Comment01Icon, title: "Grace left a comment", detail: "“The dock feels right now.”" },
  { icon: CreditCardIcon, title: "Payment received", detail: "$2,400.00 from Invoice 1042" },
  { icon: UserAdd01Icon, title: "Hedy joined the team", detail: "Invited by Katherine" },
  { icon: GitMergeIcon, title: "Pull request merged", detail: "Keep focus when a folder closes" },
  { icon: StarIcon, title: "A new star", detail: "evaui just passed 4,000" },
];
const ages = ["now", "1m", "4m", "9m"];

/** Counts up while running. */
function useTicker(running: boolean, seconds: number, start: number) {
  const [count, setCount] = React.useState(start);
  React.useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      if (!document.hidden) setCount((value) => value + 1);
    }, seconds * 1000);
    return () => clearInterval(timer);
  }, [running, seconds]);
  return count;
}

function AnimatedListDemo() {
  const [running, setRunning] = React.useState(true);
  const count = useTicker(running, 2.4, 4);
  const newestFirst = Array.from({ length: Math.min(count, 8) }, (_, i) => count - 1 - i);

  return (
    <div className="w-full max-w-sm">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-medium text-sm">Activity</h3>
        <Button variant="ghost" size="sm" onClick={() => setRunning((value) => !value)}>
          <HugeiconsIcon icon={running ? PauseIcon : PlayIcon} strokeWidth={2} />
          {running ? "Pause" : "Start"}
        </Button>
      </div>
      <AnimatedList max={4} className="h-[19.75rem]">
        {newestFirst.map((id, i) => {
          const event = events[id % events.length]!;
          return (
            <div
              key={id}
              className="flex items-center gap-3 rounded-xl border bg-card p-3 shadow-sm"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                <HugeiconsIcon icon={event.icon} strokeWidth={1.75} className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium text-sm">{event.title}</span>
                <span className="block truncate text-muted-foreground text-sm">{event.detail}</span>
              </span>
              <span className="self-start pt-0.5 text-muted-foreground text-xs tabular-nums">
                {ages[i] ?? "12m"}
              </span>
            </div>
          );
        })}
      </AnimatedList>
    </div>
  );
}

const log = [
  "Cloning evaui/harbor at 4f2c9e",
  "Restored 1,204 packages from cache",
  "Type-checked 312 files",
  "Compiled 48 routes",
  "Wrote 96 static pages",
  "Uploaded 2.4 MB to 18 regions",
  "Health check passed",
  "Deployment ready",
];

function AnimatedListBottomDemo() {
  const [run, setRun] = React.useState(0);
  return <BuildLog key={run} onRestart={() => setRun((value) => value + 1)} />;
}

function BuildLog({ onRestart }: { onRestart: () => void }) {
  const [running, setRunning] = React.useState(true);
  const count = useTicker(running, 0.9, 1);
  const done = count >= log.length;
  React.useEffect(() => {
    if (done) setRunning(false);
  }, [done]);

  return (
    <div className="w-full max-w-md overflow-hidden rounded-xl border bg-card shadow-sm">
      <div className="flex h-12 items-center justify-between border-b ps-5 pe-2">
        <p className="font-medium text-sm">{done ? "Build finished" : "Building"}</p>
        <Button variant="ghost" size="sm" onClick={onRestart}>
          <HugeiconsIcon icon={RefreshIcon} strokeWidth={2} />
          Restart
        </Button>
      </div>
      <div className="flex h-44 flex-col justify-end px-5 pb-4">
        <AnimatedList from="bottom" max={6} gap="0.25rem" duration={0.35}>
          {log.slice(0, count).map((line, i) => (
            <p
              key={line}
              className={cn(
                "flex gap-3 truncate font-mono text-[0.8125rem] leading-5",
                i < count - 1 && "text-muted-foreground"
              )}
            >
              <span className="text-muted-foreground tabular-nums">00:0{i + 1}</span>
              {line}
            </p>
          ))}
        </AnimatedList>
      </div>
    </div>
  );
}

const guests = ["Katherine Johnson", "Hedy Lamarr", "Grace Hopper", "Ada Lovelace"];

function AnimatedListLiveDemo() {
  const [count, setCount] = React.useState(2);
  const invited = guests.slice(guests.length - count);
  return (
    <div className="w-full max-w-xs">
      <Button
        size="sm"
        variant="outline"
        className="mb-4 w-full"
        onClick={() => setCount((value) => (value === guests.length ? 1 : value + 1))}
      >
        <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} />
        {count === guests.length ? "Start over" : "Invite the next guest"}
      </Button>
      <AnimatedList
        aria-live="polite"
        aria-label="Guests"
        gap="0"
        className="min-h-52 overflow-hidden"
      >
        {invited.map((name) => (
          <div key={name} className="flex h-13 items-center gap-3 border-b px-1 text-sm">
            <span className="grid size-8 place-items-center rounded-full bg-secondary font-medium text-xs">
              {name
                .split(" ")
                .map((part) => part[0])
                .join("")}
            </span>
            {name}
            <span className="ms-auto text-muted-foreground text-xs">Invited</span>
          </div>
        ))}
      </AnimatedList>
    </div>
  );
}

const demos: DemoMap = {
  "animated-list": AnimatedListDemo,
  "animated-list-bottom": AnimatedListBottomDemo,
  "animated-list-live": AnimatedListLiveDemo,
};

export default demos;
