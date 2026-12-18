"use client";

import { ArrowDownRight01Icon, ArrowUpRight01Icon, RefreshIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Sparkline } from "@/components/ui/sparkline";

import type { DemoMap } from "./types";

/** Remounts its children, so an entrance can be watched again. */
function Replay({ children }: { children: React.ReactNode }) {
  const [run, setRun] = React.useState(0);
  return (
    <div className="flex w-full flex-col items-center gap-6">
      <React.Fragment key={run}>{children}</React.Fragment>
      <Button variant="outline" size="sm" onClick={() => setRun((value) => value + 1)}>
        <HugeiconsIcon icon={RefreshIcon} strokeWidth={2} />
        Replay
      </Button>
    </div>
  );
}

function Delta({ value, good }: { value: number; good: boolean }) {
  return (
    <span
      className={`inline-flex items-center justify-end gap-1 text-xs tabular-nums ${good ? "text-emerald-700 dark:text-emerald-400" : "text-destructive"}`}
    >
      <HugeiconsIcon
        icon={value > 0 ? ArrowUpRight01Icon : ArrowDownRight01Icon}
        strokeWidth={2.5}
        className="size-3.5"
        aria-hidden="true"
      />
      {value > 0 ? "+" : "−"}
      {Math.abs(value)}%
    </span>
  );
}

const pages = [
  {
    path: "/checkout",
    visits: "48,120",
    change: 12.4,
    trend: [2810, 2920, 2740, 3050, 3240, 3110, 3390, 3480, 3360, 3610, 3720, 3560, 3840, 4010],
  },
  {
    path: "/collections/winter",
    visits: "31,904",
    change: 38.2,
    trend: [940, 1020, 1110, 1080, 1340, 1620, 1590, 1980, 2240, 2690, 2610, 3080, 3340, 3520],
  },
  {
    path: "/blog/lisbon",
    visits: "12,377",
    change: -8.1,
    trend: [1180, 1240, 1090, 1010, 980, 1020, 890, 910, 840, 860, 790, 820, 770, 740],
  },
  {
    path: "/support",
    visits: "9,046",
    change: -21.5,
    trend: [820, 790, 840, 760, 910, 1120, 880, 640, 590, 610, 560, 540, 570, 510],
  },
];

function SparklineDemo() {
  return (
    <Replay>
      <div className="w-full max-w-lg overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="flex items-baseline justify-between border-b px-5 py-3.5">
          <p className="font-medium text-sm">Most visited</p>
          <p className="text-muted-foreground text-xs">Last 14 days</p>
        </div>
        <ul className="divide-y">
          {pages.map((page) => (
            <li
              key={page.path}
              className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-5 px-5 py-3 text-sm"
            >
              <span className="truncate font-medium">{page.path}</span>
              <Sparkline data={page.trend} showLast label={`Visits to ${page.path}, by day`} />
              <span className="grid w-16 text-end">
                <span className="tabular-nums">{page.visits}</span>
                <Delta value={page.change} good={page.change > 0} />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Replay>
  );
}

const tiles = [
  {
    title: "Revenue",
    value: "$84.2K",
    variant: "area",
    color: "var(--chart-1)",
    data: [52, 54, 53, 58, 61, 60, 66, 64, 70, 74, 79, 84.2],
  },
  {
    title: "New customers",
    value: "312",
    variant: "bar",
    color: "var(--chart-4)",
    data: [184, 201, 196, 230, 248, 221, 262, 274, 259, 288, 301, 312],
  },
  {
    title: "Response time",
    value: "184 ms",
    variant: "line",
    color: "var(--chart-2)",
    data: [246, 239, 251, 228, 231, 214, 219, 205, 211, 196, 190, 184],
  },
] as const;

function SparklineVariantsDemo() {
  return (
    <div className="grid w-full max-w-3xl gap-4 @lg:grid-cols-3">
      {tiles.map((tile) => (
        <div key={tile.title} className="rounded-xl border bg-card p-5 shadow-sm">
          <p className="text-muted-foreground text-sm">{tile.title}</p>
          <p className="mt-1 font-semibold text-2xl tracking-tight">{tile.value}</p>
          <Sparkline
            data={tile.data}
            variant={tile.variant}
            color={tile.color}
            strokeWidth={2}
            showLast
            label={`${tile.title} over the last twelve weeks, now ${tile.value}`}
            className="mt-4 h-20 w-full"
          />
        </div>
      ))}
    </div>
  );
}

function SparklineInlineDemo() {
  return (
    <p className="max-w-md text-balance text-center text-lg leading-9">
      Since October we deploy almost three times as often{" "}
      <Sparkline
        data={[11, 12, 10, 14, 17, 16, 21, 24, 23, 28, 31]}
        showLast
        label="Deploys per week, from 11 to 31"
        className="mx-0.5 h-[1.2em] w-16"
      />{" "}
      and roll back half as many of them{" "}
      <Sparkline
        data={[6, 5, 7, 6, 4, 5, 3, 4, 3, 2, 3]}
        variant="bar"
        color="var(--chart-2)"
        showLast
        label="Rollbacks per week, from 6 to 3"
        className="mx-0.5 h-[1.1em] w-14"
      />{" "}
      than we used to.
    </p>
  );
}

const demos: DemoMap = {
  sparkline: SparklineDemo,
  "sparkline-variants": SparklineVariantsDemo,
  "sparkline-inline": SparklineInlineDemo,
};

export default demos;
