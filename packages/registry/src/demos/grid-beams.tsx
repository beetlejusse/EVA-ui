"use client";

import { GridBeams } from "@/components/ui/grid-beams";

import type { DemoMap } from "./types";

function GridBeamsDemo() {
  return (
    <div className="relative isolate flex h-[30rem] w-full flex-col items-center justify-center overflow-hidden px-6 text-center">
      <GridBeams beams={14} />
      <h3 className="max-w-2xl text-balance font-display font-semibold text-4xl tracking-tight @lg:text-6xl">
        Every request has a route
      </h3>
      <p className="mt-4 max-w-md text-muted-foreground">
        Follow a call from the edge to the database and back, in one trace.
      </p>
    </div>
  );
}

function GridBeamsDenseDemo() {
  return (
    <div className="relative isolate h-72 w-full overflow-hidden rounded-xl border bg-card">
      <GridBeams gap={24} beams={18} duration={4} fade={false} seed={9} />
    </div>
  );
}

const stats = [
  { label: "Regions", value: "31" },
  { label: "Median", value: "18 ms" },
  { label: "Uptime", value: "99.99%" },
];

function GridBeamsPanelDemo() {
  return (
    <div className="relative isolate w-full max-w-xl overflow-hidden rounded-xl border bg-card p-8">
      <GridBeams gap={40} beams={6} color="oklch(0.75 0.14 200)" seed={5} />
      <h3 className="font-semibold text-lg tracking-tight">Network status</h3>
      <dl className="mt-10 grid grid-cols-3 gap-6">
        {stats.map((stat) => (
          <div key={stat.label}>
            <dt className="text-muted-foreground text-sm">{stat.label}</dt>
            <dd className="mt-1 font-semibold text-2xl tabular-nums tracking-tight">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

const demos: DemoMap = {
  "grid-beams": GridBeamsDemo,
  "grid-beams-dense": GridBeamsDenseDemo,
  "grid-beams-panel": GridBeamsPanelDemo,
};

export default demos;
