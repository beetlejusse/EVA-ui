"use client";

import {
  File02Icon,
  GridViewIcon,
  Image02Icon,
  ListViewIcon,
  PenTool02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";
import { cn } from "@/lib/utils";

import type { DemoMap } from "./types";

const ranges = {
  week: {
    label: "7 days",
    total: "8,214",
    change: "+4.1%",
    from: "Mon",
    to: "Sun",
    points: [38, 44, 41, 52, 49, 60, 57, 66, 72, 64, 70, 78],
  },
  month: {
    label: "30 days",
    total: "36,902",
    change: "+12.4%",
    from: "Nov 18",
    to: "Dec 17",
    points: [30, 28, 36, 33, 45, 58, 52, 61, 55, 72, 80, 88],
  },
  year: {
    label: "12 months",
    total: "401,377",
    change: "+38.0%",
    from: "Jan",
    to: "Dec",
    points: [12, 18, 16, 27, 34, 31, 46, 52, 63, 60, 79, 94],
  },
};

const width = 480;
const height = 132;

/** A smooth curve through the points, as an SVG path across the whole chart. */
function curve(points: number[]) {
  const at = points.map((value, i) => ({
    x: (i / (points.length - 1)) * width,
    y: height - 6 - (value / 100) * (height - 12),
  }));
  let path = `M0 ${at[0]?.y.toFixed(1)}`;
  for (let i = 0; i < at.length - 1; i++) {
    const [p0, p1, p2, p3] = [at[i - 1] ?? at[i]!, at[i]!, at[i + 1]!, at[i + 2] ?? at[i + 1]!];
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    path += `C${[c1.x, c1.y, c2.x, c2.y, p2.x, p2.y].map((n) => n.toFixed(1)).join(" ")}`;
  }
  return path;
}

/** Browsers that can animate `d` morph the line; the others swap it. */
function MorphPath({ d, ...props }: React.SVGProps<SVGPathElement> & { d: string }) {
  return (
    <path
      d={d}
      style={{ d: `path("${d}")`, transition: "d 0.5s ease-out" } as React.CSSProperties}
      {...props}
    />
  );
}

function SegmentedControlDemo() {
  const [range, setRange] = React.useState<keyof typeof ranges>("month");
  const { total, change, from, to, points } = ranges[range];
  const line = curve(points);

  return (
    <div className="w-full max-w-lg overflow-hidden rounded-xl border bg-card shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4 p-5">
        <div>
          <p id="segmented-control-demo-title" className="text-muted-foreground text-sm">
            Visitors
          </p>
          <p className="mt-1 flex items-baseline gap-2">
            <span className="font-semibold text-3xl tabular-nums tracking-tight">{total}</span>
            <span className="font-medium text-emerald-600 text-sm tabular-nums dark:text-emerald-400">
              {change}
            </span>
          </p>
        </div>
        <SegmentedControl
          size="sm"
          aria-labelledby="segmented-control-demo-title"
          value={range}
          onValueChange={(value) => setRange(value as keyof typeof ranges)}
        >
          {Object.entries(ranges).map(([value, { label }]) => (
            <SegmentedControlItem key={value} value={value}>
              {label}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        aria-hidden="true"
        className="h-36 w-full text-primary"
      >
        <defs>
          <linearGradient id="segmented-control-demo-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="currentColor" stopOpacity="0.22" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <MorphPath
          d={`${line}L${width} ${height}L0 ${height}Z`}
          fill="url(#segmented-control-demo-fill)"
        />
        <MorphPath
          d={line}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="flex justify-between border-t px-5 py-2.5 text-muted-foreground text-xs tabular-nums">
        <span>{from}</span>
        <span>{to}</span>
      </div>
    </div>
  );
}

const assets = [
  { name: "Cover.png", meta: "2.1 MB", icon: Image02Icon },
  { name: "Icons.svg", meta: "48 KB", icon: PenTool02Icon },
  { name: "Brief.md", meta: "12 KB", icon: File02Icon },
];

function SegmentedControlIconsDemo() {
  const [view, setView] = React.useState("grid");
  return (
    <div className="w-full max-w-md">
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-sm">Launch assets</h3>
        <SegmentedControl aria-label="View" value={view} onValueChange={setView}>
          <SegmentedControlItem value="list" aria-label="List">
            <HugeiconsIcon icon={ListViewIcon} strokeWidth={2} />
          </SegmentedControlItem>
          <SegmentedControlItem value="grid" aria-label="Grid">
            <HugeiconsIcon icon={GridViewIcon} strokeWidth={2} />
          </SegmentedControlItem>
        </SegmentedControl>
      </div>
      <ul className={cn("mt-4 grid gap-2", view === "grid" && "grid-cols-3")}>
        {assets.map((asset) => (
          <li
            key={asset.name}
            className={cn(
              "flex min-w-0 rounded-lg border bg-card p-3 text-sm",
              view === "grid" ? "h-28 flex-col justify-between" : "h-12 items-center gap-3"
            )}
          >
            <HugeiconsIcon
              icon={asset.icon}
              strokeWidth={1.75}
              className="size-5 shrink-0 text-muted-foreground"
            />
            <span className={cn("min-w-0", view === "list" && "flex flex-1 justify-between gap-2")}>
              <span className="block truncate font-medium">{asset.name}</span>
              <span className="block text-muted-foreground text-xs leading-5">{asset.meta}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SegmentedControlFormDemo() {
  const [sent, setSent] = React.useState("");

  return (
    <form
      className="w-full max-w-sm rounded-xl border bg-card p-5 shadow-sm"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setSent([...data].map(([name, value]) => `${name}=${value}`).join("&"));
      }}
      onReset={() => setSent("")}
    >
      <p id="segmented-control-demo-access" className="font-medium text-sm">
        Who can open this link
      </p>
      <SegmentedControl
        fullWidth
        name="access"
        defaultValue="team"
        aria-labelledby="segmented-control-demo-access"
        className="mt-2"
      >
        <SegmentedControlItem value="private">Only me</SegmentedControlItem>
        <SegmentedControlItem value="team">Team</SegmentedControlItem>
        <SegmentedControlItem value="public">Anyone</SegmentedControlItem>
      </SegmentedControl>

      <p id="segmented-control-demo-expiry" className="mt-5 font-medium text-sm">
        Expires after
      </p>
      <SegmentedControl
        fullWidth
        name="expires"
        defaultValue="30d"
        aria-labelledby="segmented-control-demo-expiry"
        className="mt-2"
      >
        <SegmentedControlItem value="1d">1 day</SegmentedControlItem>
        <SegmentedControlItem value="30d">30 days</SegmentedControlItem>
        <SegmentedControlItem value="never" disabled>
          Never
        </SegmentedControlItem>
      </SegmentedControl>

      <div className="mt-6 flex items-center gap-2">
        <Button type="submit" size="sm">
          Create link
        </Button>
        <Button type="reset" size="sm" variant="ghost">
          Reset
        </Button>
      </div>
      <output className="mt-5 block border-t pt-3 font-mono text-muted-foreground text-xs">
        {sent || "Nothing sent yet"}
      </output>
    </form>
  );
}

const demos: DemoMap = {
  "segmented-control": SegmentedControlDemo,
  "segmented-control-icons": SegmentedControlIconsDemo,
  "segmented-control-form": SegmentedControlFormDemo,
};

export default demos;
