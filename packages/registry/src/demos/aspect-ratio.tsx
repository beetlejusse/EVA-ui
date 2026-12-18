"use client";

import { AspectRatio } from "@/components/ui/aspect-ratio";

import type { DemoMap } from "./types";

function AspectRatioDemo() {
  return (
    <figure className="w-full max-w-md">
      <AspectRatio
        ratio={16 / 9}
        className="overflow-hidden rounded-lg border bg-linear-to-br from-primary/30 via-accent to-background"
      >
        <svg
          viewBox="0 0 160 90"
          preserveAspectRatio="xMidYMid slice"
          className="size-full text-primary"
          role="img"
          aria-label="Abstract cover: a sun rising over layered hills"
        >
          <circle cx="118" cy="30" r="14" className="fill-current opacity-60" />
          <path d="M0 62 Q40 38 80 58 T160 50 V90 H0 Z" className="fill-current opacity-25" />
          <path d="M0 74 Q50 52 95 70 T160 66 V90 H0 Z" className="fill-current opacity-40" />
        </svg>
      </AspectRatio>
      <figcaption className="mt-2 text-center text-muted-foreground text-sm">
        A 16 / 9 cover that keeps its shape at any width.
      </figcaption>
    </figure>
  );
}

const covers = [
  { title: "Night Shift", gradient: "from-primary/40 to-accent", radius: 6 },
  { title: "Tidewater", gradient: "from-emerald-500/30 to-sky-500/20", radius: 10 },
  { title: "Golden Hour", gradient: "from-amber-500/30 to-primary/20", radius: 14 },
];

function AspectRatioSquareDemo() {
  return (
    <ul className="grid w-full max-w-sm grid-cols-3 gap-3">
      {covers.map((cover) => (
        <li key={cover.title} className="min-w-0">
          <AspectRatio
            ratio={1}
            className={`flex items-center justify-center overflow-hidden rounded-lg border bg-linear-to-br ${cover.gradient}`}
          >
            <svg viewBox="0 0 48 48" className="size-1/2 text-foreground/70" aria-hidden="true">
              <circle cx="24" cy="24" r="20" className="fill-none stroke-current" strokeWidth="2" />
              <circle cx="24" cy="24" r={cover.radius} className="fill-current opacity-40" />
            </svg>
          </AspectRatio>
          <p className="mt-2 truncate font-medium text-sm">{cover.title}</p>
        </li>
      ))}
    </ul>
  );
}

function AspectRatioPhotoDemo() {
  return (
    <div className="w-full max-w-xs">
      <AspectRatio ratio={4 / 3} className="overflow-hidden rounded-lg border bg-muted">
        <svg
          viewBox="0 0 120 90"
          preserveAspectRatio="xMidYMid slice"
          className="size-full text-muted-foreground"
          role="img"
          aria-label="Placeholder for a 4 by 3 photo"
        >
          <rect x="14" y="14" width="92" height="62" rx="6" className="fill-background" />
          <circle cx="40" cy="36" r="7" className="fill-current opacity-50" />
          <path d="M22 68 L50 44 L66 58 L80 48 L98 68 Z" className="fill-current opacity-35" />
        </svg>
      </AspectRatio>
    </div>
  );
}

const demos: DemoMap = {
  "aspect-ratio": AspectRatioDemo,
  "aspect-ratio-square": AspectRatioSquareDemo,
  "aspect-ratio-photo": AspectRatioPhotoDemo,
};

export default demos;
