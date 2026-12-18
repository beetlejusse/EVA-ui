"use client";

import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

import type { DemoMap } from "./types";

const releases = Array.from({ length: 24 }, (_, index) => `v1.${24 - index}.0`);

function ScrollAreaDemo() {
  return (
    <ScrollArea
      className="h-64 w-full max-w-52 rounded-lg border bg-card text-card-foreground"
      viewportProps={{ tabIndex: 0, role: "region", "aria-label": "Releases" }}
    >
      <div className="p-4">
        <h4 className="mb-3 font-medium text-sm leading-none">Releases</h4>
        <ul>
          {releases.map((release) => (
            <li key={release}>
              <p className="font-mono text-sm">{release}</p>
              <Separator className="my-2" />
            </li>
          ))}
        </ul>
      </div>
    </ScrollArea>
  );
}

const themes = [
  { name: "Aurora", author: "Ada Lovelace", swatch: "from-primary/60 to-sky-500/20" },
  { name: "Meadow", author: "Grace Hopper", swatch: "from-emerald-500/50 to-amber-500/20" },
  { name: "Ember", author: "Alan Turing", swatch: "from-amber-500/60 to-destructive/30" },
  { name: "Tide", author: "Katherine Johnson", swatch: "from-sky-500/60 to-emerald-500/20" },
  { name: "Slate", author: "Margaret Hamilton", swatch: "from-muted-foreground/50 to-muted" },
  { name: "Orchid", author: "Hedy Lamarr", swatch: "from-primary/40 to-destructive/20" },
];

function ScrollAreaHorizontalDemo() {
  return (
    <ScrollArea
      className="w-full max-w-md rounded-lg border bg-card text-card-foreground"
      viewportProps={{ tabIndex: 0, role: "region", "aria-label": "Community themes" }}
    >
      <ul className="flex w-max gap-4 p-4">
        {themes.map((theme) => (
          <li key={theme.name} className="w-36 shrink-0">
            <figure>
              <div
                className={`aspect-[4/3] rounded-md border bg-linear-to-br ${theme.swatch}`}
                aria-hidden="true"
              />
              <figcaption className="pt-2 text-muted-foreground text-xs">
                <span className="block font-medium text-foreground text-sm">{theme.name}</span>
                by {theme.author}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}

const log = [
  "12:04:11  info   resolving registry https://evaui.dev/r/scroll-area.json",
  "12:04:11  info   fetched 1 item, 1 file, 1 dependency (@radix-ui/react-scroll-area)",
  "12:04:12  info   installing dependencies with bun",
  "12:04:14  info   wrote components/ui/scroll-area.tsx",
  "12:04:14  warn   components/ui/button.tsx already exists, skipped (use --overwrite to replace)",
  "12:04:14  info   updated 0 CSS variables in app/globals.css",
  "12:04:14  done   1 component added in 3.1 s",
  "12:05:02  info   resolving registry https://evaui.dev/r/resizable.json",
  "12:05:02  info   fetched 1 item, 1 file, 1 dependency (react-resizable-panels)",
  "12:05:03  info   installing dependencies with bun",
  "12:05:05  info   wrote components/ui/resizable.tsx",
  "12:05:05  done   1 component added in 2.8 s",
];

function ScrollAreaBothDemo() {
  return (
    <ScrollArea
      type="always"
      className="h-44 w-full max-w-md rounded-lg border bg-muted/40"
      viewportProps={{ tabIndex: 0, role: "region", "aria-label": "Install log" }}
    >
      <pre className="p-4 pe-6 pb-6 font-mono text-xs leading-relaxed">{log.join("\n")}</pre>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}

const demos: DemoMap = {
  "scroll-area": ScrollAreaDemo,
  "scroll-area-horizontal": ScrollAreaHorizontalDemo,
  "scroll-area-both": ScrollAreaBothDemo,
};

export default demos;
