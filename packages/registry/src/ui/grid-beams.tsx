import * as React from "react";

import { cn } from "@/lib/utils";

export interface GridBeamsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Size of one grid square, in pixels. */
  gap?: number;
  /** How many lights travel the grid. */
  beams?: number;
  /** Seconds a light takes to cross. Each one varies a little around it. */
  duration?: number;
  /** CSS color of the lights. */
  color?: string;
  /** CSS color of the grid lines. */
  lineColor?: string;
  /** Dissolve toward the edges. */
  fade?: boolean;
  /** Changes which lines the lights pick. */
  seed?: number;
  /** Stop the lights where they are. */
  paused?: boolean;
}

/** A repeatable 0 to 1 value, so server and client lay out the same beams. */
function pick(index: number, seed: number) {
  const value = Math.sin(index * 127.1 + seed * 311.7) * 43758.5453;
  return Number((value - Math.floor(value)).toFixed(4));
}

/**
 * A hairline grid with lights running along its lines.
 *
 * Pure CSS, so it works in server components and the lights stay on the
 * compositor. It is a layer: place it first inside an element with
 * `relative isolate`. Under reduced motion only the grid remains.
 */
const GridBeams = React.forwardRef<HTMLDivElement, GridBeamsProps>(
  (
    {
      className,
      style,
      gap = 48,
      beams = 10,
      duration = 6,
      color = "var(--primary)",
      lineColor = "color-mix(in oklab, var(--foreground) 9%, transparent)",
      fade = true,
      seed = 3,
      paused = false,
      ...props
    },
    ref
  ) => (
    <div
      ref={ref}
      aria-hidden="true"
      data-slot="grid-beams"
      className={cn(
        "-z-10 pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]",
        "bg-[linear-gradient(to_right,var(--grid-line)_1px,transparent_1px),linear-gradient(to_bottom,var(--grid-line)_1px,transparent_1px)] bg-[size:var(--grid-gap)_var(--grid-gap)]",
        fade &&
          "[mask-image:radial-gradient(ellipse_75%_75%_at_50%_40%,black_30%,transparent_100%)]",
        className
      )}
      style={
        {
          "--grid-gap": `${gap}px`,
          "--grid-line": lineColor,
          "--grid-beam": color,
          "--grid-head": "color-mix(in oklab, var(--grid-beam) 45%, white)",
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      {Array.from({ length: beams }, (_, i) => {
        const vertical = i % 3 !== 2;
        const line = 1 + Math.floor(pick(i, seed) * (vertical ? 26 : 12));
        const pace = duration * (0.75 + pick(i + 40, seed) * 0.7);
        const place: React.CSSProperties = vertical ? { left: line * gap } : { top: line * gap };
        return (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: the beams are a fixed, derived list
            key={i}
            className={cn(
              "absolute block drop-shadow-[0_0_5px_var(--grid-beam)] motion-reduce:hidden",
              vertical
                ? "top-0 h-full w-px animate-[grid-beams-down_var(--pace)_linear_infinite] bg-[linear-gradient(to_bottom,transparent_55%,var(--grid-beam)_90%,var(--grid-head)_99%,transparent)]"
                : "left-0 h-px w-full animate-[grid-beams-across_var(--pace)_linear_infinite] bg-[linear-gradient(to_right,transparent_70%,var(--grid-beam)_94%,var(--grid-head)_99%,transparent)]",
              pick(i + 80, seed) > 0.6 && "rotate-180",
              paused && "[animation-play-state:paused]"
            )}
            style={
              {
                ...place,
                "--pace": `${pace.toFixed(2)}s`,
                animationDelay: `${(-pace * pick(i + 120, seed)).toFixed(2)}s`,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  )
);
GridBeams.displayName = "GridBeams";

export { GridBeams };
