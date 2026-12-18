"use client";

import { TopographyBackground } from "@/components/ui/topography-background";

import type { DemoMap } from "./types";

function TopographyBackgroundDemo() {
  return (
    <div className="relative isolate flex h-[30rem] w-full flex-col items-center justify-center overflow-hidden px-6 text-center">
      <TopographyBackground />
      <h3 className="max-w-xl text-balance font-display font-semibold text-4xl tracking-tight @lg:text-6xl">
        Find the high ground
      </h3>
      <p className="mt-4 max-w-sm text-muted-foreground">
        Move the pointer and the terrain rises to meet it.
      </p>
    </div>
  );
}

const readings = [
  { label: "Elevation", value: "2,962 m" },
  { label: "Distance", value: "18.4 km" },
  { label: "Moving time", value: "6 h 20" },
];

function TopographyBackgroundCardDemo() {
  return (
    <div className="w-full max-w-md overflow-hidden rounded-xl border bg-card">
      <div className="relative isolate h-48 border-b">
        <TopographyBackground lines={22} scale={2.4} fade={false} interactive={false} />
      </div>
      <div className="p-6">
        <h3 className="font-semibold text-lg tracking-tight">Zugspitze by the Reintal</h3>
        <dl className="mt-4 grid grid-cols-3 gap-4 text-sm">
          {readings.map((reading) => (
            <div key={reading.label}>
              <dt className="text-muted-foreground">{reading.label}</dt>
              <dd className="mt-1 font-medium tabular-nums">{reading.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

function TopographyBackgroundDenseDemo() {
  return (
    <div className="relative isolate h-72 w-full overflow-hidden rounded-xl border bg-background">
      <TopographyBackground
        colors={["var(--primary)", "var(--foreground)"]}
        lines={34}
        scale={1.1}
        speed={2}
        fade={false}
      />
    </div>
  );
}

const demos: DemoMap = {
  "topography-background": TopographyBackgroundDemo,
  "topography-background-card": TopographyBackgroundCardDemo,
  "topography-background-dense": TopographyBackgroundDenseDemo,
};

export default demos;
