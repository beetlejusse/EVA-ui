"use client";

import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import type { DemoMap } from "./types";

function SkeletonDemo() {
  return (
    <div aria-busy="true" className="flex w-full max-w-xs items-center gap-4">
      <span className="sr-only">Loading profile…</span>
      <Skeleton className="size-12 shrink-0 rounded-full" />
      <div className="grid flex-1 gap-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  );
}

function SkeletonCardDemo() {
  return (
    <div
      aria-busy="true"
      className="grid w-full max-w-xs gap-4 rounded-lg border bg-card p-4 text-card-foreground"
    >
      <span className="sr-only">Loading article…</span>
      <Skeleton className="aspect-video w-full rounded-md" />
      <div className="grid gap-2">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
      <Skeleton className="h-9 w-28" />
    </div>
  );
}

const rows = ["w-32", "w-40", "w-28", "w-36"];

function SkeletonListDemo() {
  return (
    <div aria-busy="true" className="w-full max-w-sm">
      <span className="sr-only">Loading members…</span>
      <ul className="divide-y rounded-lg border bg-card">
        {rows.map((width) => (
          <li key={width} className="flex items-center gap-3 p-3">
            <Skeleton className="size-9 shrink-0 rounded-full" />
            <div className="grid flex-1 gap-1.5">
              <Skeleton className={`h-4 ${width}`} />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-5 w-14 rounded-full" />
          </li>
        ))}
      </ul>
    </div>
  );
}

function SkeletonLoadedDemo() {
  const [loading, setLoading] = React.useState(true);

  return (
    <div className="grid w-full max-w-xs justify-items-center gap-4">
      <div
        aria-busy={loading}
        aria-live="polite"
        className="flex w-full items-center gap-4 rounded-lg border bg-card p-4 text-card-foreground"
      >
        {loading ? (
          <>
            <span className="sr-only">Loading profile…</span>
            <Skeleton className="size-12 shrink-0 rounded-full" />
            <div className="grid flex-1 gap-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-36" />
            </div>
            <Skeleton className="h-5 w-12 rounded-full" />
          </>
        ) : (
          <>
            <span
              aria-hidden="true"
              className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary font-medium text-primary-foreground text-sm"
            >
              AL
            </span>
            <div className="grid min-w-0 flex-1 gap-1">
              <p className="truncate font-medium text-sm leading-none">Ada Lovelace</p>
              <p className="truncate text-muted-foreground text-sm">ada@evaui.dev</p>
            </div>
            <Badge variant="secondary">Admin</Badge>
          </>
        )}
      </div>
      <Button variant="outline" size="sm" onClick={() => setLoading((current) => !current)}>
        {loading ? "Show content" : "Show skeleton"}
      </Button>
    </div>
  );
}

const demos: DemoMap = {
  skeleton: SkeletonDemo,
  "skeleton-card": SkeletonCardDemo,
  "skeleton-list": SkeletonListDemo,
  "skeleton-loaded": SkeletonLoadedDemo,
};

export default demos;
