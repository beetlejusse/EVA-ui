"use client";

import { ArrowUp02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { ScrollProgress } from "@/components/ui/scroll-progress";

import type { DemoMap } from "./types";

const scroller =
  "overflow-y-auto overscroll-contain outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset motion-safe:scroll-smooth";

const faded =
  "[mask-image:linear-gradient(transparent,black_1.5rem,black_calc(100%-2.5rem),transparent)]";

/** Starts a little way in, so there is something to see before the first scroll. */
function useHeadStart(ref: React.RefObject<HTMLElement | null>, top: number) {
  React.useEffect(() => {
    ref.current?.scrollTo({ top, behavior: "instant" });
  }, [ref, top]);
}

function ScrollProgressDemo() {
  const article = React.useRef<HTMLDivElement>(null);
  useHeadStart(article, 150);

  return (
    <div className="relative w-full max-w-xl overflow-hidden rounded-xl border bg-card shadow-sm">
      <ScrollProgress target={article} />
      <div className="border-b px-6 pt-6 pb-4 @lg:px-8">
        <h3 className="text-balance font-display font-semibold text-2xl tracking-tight">
          Every lighthouse has a rhythm
        </h3>
        <p className="mt-1.5 text-muted-foreground text-sm">Katherine Johnson, six minute read</p>
      </div>
      <section
        ref={article}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrollable region must be reachable by keyboard
        tabIndex={0}
        aria-label="Article"
        className={`h-72 ${scroller} ${faded}`}
      >
        <div className="space-y-4 px-6 py-5 text-[0.9375rem] text-foreground/85 leading-relaxed @lg:px-8">
          <p>
            From the water, at night, one light looks much like another. So each tower keeps its own
            time. Two flashes and a long pause. One slow sweep every ten seconds. A sailor counts,
            checks the chart, and knows exactly which headland is out there in the dark.
          </p>
          <p>
            The charts write this down in a tidy shorthand. Fl(2) 10s means a group of two flashes,
            repeated every ten seconds. Iso 4s means light and dark in equal measure. The whole
            coast can be read from a page.
          </p>
          <p>
            None of it was decoration. Early towers burned steadily, and captains mistook them for
            each other, for a window, or for a ship at anchor. Turning the lamp on and off was the
            first time a building had to introduce itself.
          </p>
          <p>
            The trick was making the rhythm legible. Too fast and nobody can count it from a deck
            that will not hold still. Too slow and the light is gone long enough to worry about.
            Most towers settle somewhere between four and fifteen seconds, which turns out to be
            about as long as a person will wait for something they trust.
          </p>
          <p>
            Engineers then spent a century doing less. A better lens, a smaller lamp, the same
            signal. The last keepers left, the rhythm stayed, and the charts did not need to change.
          </p>
          <p>
            It is a good standard to hold a signal to. Say one thing, say it at a pace people can
            follow, and say it the same way every night.
          </p>
        </div>
      </section>
    </div>
  );
}

const releases = [
  {
    version: "2.4",
    date: "December 17",
    notes: [
      "Docks swell from the edge they sit on",
      "Terminals can loop",
      "Trees learned type-ahead",
    ],
  },
  {
    version: "2.3",
    date: "November 28",
    notes: [
      "Code blocks collapse past a set number of lines",
      "Copying leaves line numbers behind",
    ],
  },
  {
    version: "2.2",
    date: "November 4",
    notes: ["Segmented controls reset with their form", "The contrast floor is now 4.5"],
  },
  {
    version: "2.1",
    date: "October 15",
    notes: ["Feeds fade their oldest item", "Buttons announce how a request went"],
  },
];

function ScrollProgressRingDemo() {
  const list = React.useRef<HTMLDivElement>(null);
  useHeadStart(list, 170);

  return (
    <div className="relative w-full max-w-md overflow-hidden rounded-xl border bg-card shadow-sm">
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a scrollable region must be reachable by keyboard */}
      <section ref={list} tabIndex={0} aria-label="Changelog" className={`h-80 ${scroller}`}>
        <ol className="divide-y">
          {releases.map((release) => (
            <li key={release.version} className="p-6">
              <p className="flex items-baseline gap-2.5">
                <span className="font-semibold tabular-nums">{release.version}</span>
                <span className="text-muted-foreground text-xs">{release.date}</span>
              </p>
              <ul className="mt-3 space-y-1.5 text-muted-foreground text-sm">
                {release.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>
      <ScrollProgress
        variant="ring"
        target={list}
        className="absolute end-4 bottom-4 bg-background shadow-md"
      >
        <Button
          variant="ghost"
          size="icon"
          aria-label="Back to top"
          className="rounded-full"
          onClick={() => list.current?.scrollTo({ top: 0 })}
        >
          <HugeiconsIcon icon={ArrowUp02Icon} strokeWidth={2} />
        </Button>
      </ScrollProgress>
    </div>
  );
}

function ScrollProgressPageDemo() {
  const page = React.useRef<HTMLDivElement>(null);
  useHeadStart(page, 90);

  return (
    <div className="w-full max-w-2xl overflow-hidden rounded-xl border bg-card shadow-sm">
      <div className="flex items-center gap-4 border-b px-4 py-2.5">
        <span aria-hidden="true" className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
        </span>
        <span className="rounded-md bg-muted px-3 py-1 text-muted-foreground text-xs">
          evaui.dev/guides/motion
        </span>
      </div>
      <div className="relative">
        <ScrollProgress
          target={page}
          thickness={2}
          color="linear-gradient(to right, var(--chart-4), var(--primary))"
        />
        {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a scrollable region must be reachable by keyboard */}
        <section ref={page} tabIndex={0} aria-label="Example page" className={`h-64 ${scroller}`}>
          <div className="mx-auto max-w-md space-y-8 px-6 py-10">
            {["Start with nothing moving", "Move one thing", "Let people stop it"].map(
              (title, i) => (
                <div key={title}>
                  <p className="font-mono text-muted-foreground text-xs">Step {i + 1}</p>
                  <p className="mt-1 font-display font-semibold text-xl tracking-tight">{title}</p>
                  <div aria-hidden="true" className="mt-4 space-y-2">
                    <div className="h-2 rounded-full bg-muted" />
                    <div className="h-2 w-11/12 rounded-full bg-muted" />
                    <div className="h-2 w-2/3 rounded-full bg-muted" />
                  </div>
                </div>
              )
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

const demos: DemoMap = {
  "scroll-progress": ScrollProgressDemo,
  "scroll-progress-ring": ScrollProgressRingDemo,
  "scroll-progress-page": ScrollProgressPageDemo,
};

export default demos;
