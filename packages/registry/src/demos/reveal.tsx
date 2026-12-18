"use client";

import { RefreshIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Reveal, RevealGroup } from "@/components/ui/reveal";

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

const tile = "flex flex-col rounded-xl border bg-card p-5";
const uptime = [18, 18, 18, 17, 18, 18, 18, 18, 11, 18, 18, 18, 18, 18, 17, 18, 18, 18, 18, 18];

function RevealDemo() {
  return (
    <Replay>
      <RevealGroup
        className="grid w-full max-w-3xl gap-3 @lg:grid-cols-3"
        distance={36}
        blur={6}
        stagger={0.09}
      >
        <div className={`${tile} relative min-h-56 justify-between overflow-hidden @lg:col-span-2`}>
          <div className="relative">
            <p className="text-muted-foreground text-sm">Launch week, day five</p>
            <h3 className="mt-1 max-w-xs font-display font-semibold text-3xl leading-tight tracking-tight">
              Everything shipped and nobody was paged
            </h3>
          </div>
          <svg
            viewBox="0 0 480 120"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-24 w-full text-primary"
          >
            <path
              d="M0 104c40-4 60-30 98-30s52 22 92 18 58-52 100-54 60 26 96 18 62-38 94-44v108H0Z"
              fill="currentColor"
              opacity="0.12"
            />
            <path
              d="M0 104c40-4 60-30 98-30s52 22 92 18 58-52 100-54 60 26 96 18 62-38 94-44"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
        <div className={`${tile} justify-between gap-6`}>
          <p className="text-muted-foreground text-sm">Median response</p>
          <div>
            <p className="font-display font-semibold text-5xl tracking-tight">
              38<span className="ms-1 text-2xl text-muted-foreground">ms</span>
            </p>
            <p className="mt-2 text-emerald-600 text-sm dark:text-emerald-400">
              12 ms faster than last week
            </p>
          </div>
        </div>
        <div className={`${tile} gap-4`}>
          <div className="flex items-baseline justify-between">
            <p className="text-muted-foreground text-sm">Uptime</p>
            <p className="font-medium text-sm tabular-nums">99.98%</p>
          </div>
          <div aria-hidden="true" className="mt-auto flex items-end gap-1">
            {uptime.map((height, day) => (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: one bar per day, in order
                key={day}
                className={`flex-1 rounded-full ${height < 12 ? "bg-amber-500" : "bg-primary/70"}`}
                style={{ height: height * 2 }}
              />
            ))}
          </div>
        </div>
        <div className={`${tile} justify-between gap-4`}>
          <p className="text-muted-foreground text-sm">Teams upgraded</p>
          <p className="font-display font-semibold text-3xl tracking-tight">1,204</p>
        </div>
        <div className={`${tile} justify-between gap-4`}>
          <p className="text-muted-foreground text-sm">On call</p>
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="grid size-9 place-items-center rounded-full bg-primary/15 font-medium text-primary text-xs"
            >
              GH
            </span>
            <p className="font-medium text-sm leading-tight">
              Grace Hopper
              <span className="block font-normal text-muted-foreground">Slept through it</span>
            </p>
          </div>
        </div>
      </RevealGroup>
    </Replay>
  );
}

function RevealSidesDemo() {
  return (
    <Replay>
      <div className="grid w-full max-w-2xl items-center gap-8 @lg:grid-cols-2">
        <Reveal from="start" distance={48}>
          <h3 className="font-display font-semibold text-3xl leading-tight tracking-tight">
            Plans that change when the weather does
          </h3>
          <p className="mt-3 text-muted-foreground">
            Move one stop and the rest of the day makes room for it.
          </p>
        </Reveal>
        <Reveal from="end" distance={48} scale={0.96} delay={0.12}>
          <ol className="rounded-xl border bg-card p-2 text-sm">
            {[
              ["09:30", "Tram 28 to Graça"],
              ["11:00", "Tile museum"],
              ["13:15", "Lunch by the river"],
              ["16:40", "Ferry to Cacilhas"],
            ].map(([time, stop]) => (
              <li key={time} className="flex gap-4 rounded-lg px-3 py-2.5 odd:bg-muted/50">
                <span className="text-muted-foreground tabular-nums">{time}</span>
                <span className="font-medium">{stop}</span>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </Replay>
  );
}

const milestones = [
  {
    year: "1843",
    name: "Ada Lovelace",
    text: "Publishes the first program, for a machine that was never built.",
  },
  {
    year: "1942",
    name: "Hedy Lamarr",
    text: "Patents radio signals that hop between frequencies.",
  },
  {
    year: "1952",
    name: "Grace Hopper",
    text: "Finishes a compiler after being told computers only do arithmetic.",
  },
  {
    year: "1962",
    name: "Katherine Johnson",
    text: "Checks the orbit by hand before John Glenn agrees to fly.",
  },
  {
    year: "1969",
    name: "Margaret Hamilton",
    text: "Her flight software drops the right tasks on the way to the Moon.",
  },
];

function RevealEveryTimeDemo() {
  return (
    <section
      // biome-ignore lint/a11y/noNoninteractiveTabindex: a scroll area has to take focus to be scrolled with the keyboard
      tabIndex={0}
      aria-label="Milestones"
      className="h-80 w-full max-w-md overflow-y-auto rounded-xl border bg-card px-6 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <p className="pt-6 text-muted-foreground text-sm">Scroll down, then back up</p>
      <ol className="space-y-12 py-12">
        {milestones.map((item) => (
          <Reveal key={item.year} asChild once={false} distance={40}>
            <li className="flex gap-5">
              <span className="font-display font-semibold text-4xl text-primary tabular-nums tracking-tight">
                {item.year}
              </span>
              <span className="pt-1 text-sm">
                <span className="font-medium">{item.name}</span>
                <span className="mt-1 block text-muted-foreground">{item.text}</span>
              </span>
            </li>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}

const demos: DemoMap = {
  reveal: RevealDemo,
  "reveal-sides": RevealSidesDemo,
  "reveal-every-time": RevealEveryTimeDemo,
};

export default demos;
