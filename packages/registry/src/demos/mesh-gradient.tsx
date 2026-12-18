"use client";

import { MeshGradient } from "@/components/ui/mesh-gradient";

import type { DemoMap } from "./types";

function MeshGradientDemo() {
  return (
    <div className="relative isolate flex h-[30rem] w-full flex-col justify-between overflow-hidden p-8 text-white @lg:p-10">
      <MeshGradient />
      <div
        aria-hidden="true"
        className="-z-10 absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-black/20"
      />
      <div className="flex justify-between font-medium text-sm">
        <span>Field Notes</span>
        <span className="tabular-nums">No. 07</span>
      </div>
      <h3 className="max-w-lg font-display font-semibold text-5xl leading-[0.95] tracking-tighter @lg:text-7xl">
        Color is a decision
      </h3>
    </div>
  );
}

const covers: { title: string; by: string; colors: [string, string, string, string] }[] = [
  {
    title: "Low Tide",
    by: "Marlow Reyes",
    colors: [
      "oklch(0.72 0.11 215)",
      "oklch(0.86 0.06 95)",
      "oklch(0.55 0.12 245)",
      "oklch(0.33 0.07 260)",
    ],
  },
  {
    title: "Persimmon",
    by: "Ida Holt",
    colors: [
      "oklch(0.74 0.17 45)",
      "oklch(0.84 0.11 80)",
      "oklch(0.58 0.2 20)",
      "oklch(0.36 0.1 10)",
    ],
  },
  {
    title: "Understory",
    by: "Fern & Vale",
    colors: [
      "oklch(0.66 0.13 150)",
      "oklch(0.85 0.12 120)",
      "oklch(0.48 0.09 175)",
      "oklch(0.28 0.05 170)",
    ],
  },
];

function MeshGradientCoversDemo() {
  return (
    <div className="grid w-full max-w-3xl gap-5 @lg:grid-cols-3">
      {covers.map((cover, index) => (
        <figure key={cover.title}>
          <div className="relative isolate aspect-square overflow-hidden rounded-xl">
            <MeshGradient colors={cover.colors} offset={index * 40} warp={0.7} speed={0.8} />
          </div>
          <figcaption className="mt-3 text-sm">
            <span className="font-medium">{cover.title}</span>
            <span className="block text-muted-foreground">{cover.by}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

function MeshGradientPanelDemo() {
  return (
    <div className="w-full max-w-md overflow-hidden rounded-xl border bg-card">
      <div className="relative isolate h-32">
        <MeshGradient warp={0.35} />
      </div>
      <div className="p-6">
        <h3 className="font-semibold text-lg tracking-tight">Studio plan</h3>
        <p className="mt-1 text-muted-foreground text-sm">
          Unlimited projects, shared libraries, and version history for the whole team.
        </p>
        <p className="mt-5 font-semibold text-2xl tabular-nums tracking-tight">
          $24
          <span className="ml-1 font-normal text-muted-foreground text-sm">per editor / month</span>
        </p>
      </div>
    </div>
  );
}

const demos: DemoMap = {
  "mesh-gradient": MeshGradientDemo,
  "mesh-gradient-covers": MeshGradientCoversDemo,
  "mesh-gradient-panel": MeshGradientPanelDemo,
};

export default demos;
