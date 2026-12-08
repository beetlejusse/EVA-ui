"use client";

import * as ProgressPrimitive from "@radix-ui/react-progress";
import * as React from "react";

import { cn } from "@/lib/utils";

const DEFAULT_MAX = 100;

/**
 * Clamp `value` into `[0, max]` and express it as a percentage. `null`,
 * `undefined`, and `NaN` mean there is nothing to measure: indeterminate.
 */
function resolveProgress(value: number | null | undefined, max: number | undefined) {
  const limit = typeof max === "number" && Number.isFinite(max) && max > 0 ? max : DEFAULT_MAX;
  if (typeof value !== "number" || Number.isNaN(value)) return { value: null, percent: null };
  const clamped = Math.min(Math.max(value, 0), limit);
  return { value: clamped, percent: (clamped / limit) * 100 };
}

export type ProgressProps = React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root>;

/**
 * A horizontal bar that fills as a task advances, built on Radix Progress.
 *
 * Pass `value` (0 to `max`) for a measured task; leave it `null` or
 * `undefined` when the duration is unknown and the bar loops instead. Values
 * outside the range are clamped. Rendered as a `progressbar` with the matching
 * `aria-value*` attributes, so it needs an accessible name: set `aria-label`
 * or `aria-labelledby`. The fill follows the text direction, and the loop
 * becomes a fade for users who prefer reduced motion. The bar is drawn in the
 * current text color; recolor it with a `text-*` class.
 *
 * The indeterminate state needs the `progress-indeterminate` keyframes, which
 * the registry item adds to your global CSS on install.
 */
const Progress = React.forwardRef<React.ComponentRef<typeof ProgressPrimitive.Root>, ProgressProps>(
  ({ className, value, max, ...props }, ref) => {
    const progress = resolveProgress(value, max);

    return (
      <ProgressPrimitive.Root
        ref={ref}
        data-slot="progress"
        value={progress.value}
        max={max}
        className={cn(
          "relative h-2 w-full overflow-hidden rounded-full bg-current/20 text-primary",
          className
        )}
        {...props}
      >
        <ProgressPrimitive.Indicator
          data-slot="progress-indicator"
          className={cn(
            "h-full rounded-full bg-current",
            progress.percent === null
              ? "absolute inset-y-0 left-0 w-2/5 animate-[progress-indeterminate_1.5s_ease-in-out_infinite] motion-reduce:w-full motion-reduce:animate-pulse rtl:[animation-direction:reverse]"
              : "w-full translate-x-[calc(var(--progress-value)-100%)] transition-transform duration-300 ease-out motion-reduce:transition-none rtl:translate-x-[calc(100%-var(--progress-value))]"
          )}
          style={
            progress.percent === null
              ? undefined
              : ({ "--progress-value": `${progress.percent}%` } as React.CSSProperties)
          }
        />
      </ProgressPrimitive.Root>
    );
  }
);
Progress.displayName = "Progress";

export interface ProgressCircleProps
  extends React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root> {
  /** Diameter of the ring, in pixels. */
  size?: number;
  /** Stroke width of the ring, in pixels. */
  thickness?: number;
}

/**
 * A circular progress ring with the same `value` / `max` contract as
 * `Progress`, built on the same Radix root.
 *
 * Children are centered inside the ring as a visual label, e.g. "64%". They
 * are not the accessible name: set `aria-label` or `aria-labelledby`. Without
 * a `value` the ring shows a spinning arc (a fade with reduced motion). Drawn
 * in the current text color; recolor it with a `text-*` class.
 */
const ProgressCircle = React.forwardRef<
  React.ComponentRef<typeof ProgressPrimitive.Root>,
  ProgressCircleProps
>(({ className, style, children, value, max, size = 48, thickness = 4, ...props }, ref) => {
  const progress = resolveProgress(value, max);
  const center = size / 2;
  const radius = Math.max((size - thickness) / 2, 0);
  const circumference = 2 * Math.PI * radius;
  // With nothing to measure, show a quarter arc and spin it.
  const filled = progress.percent === null ? 25 : progress.percent;

  return (
    <ProgressPrimitive.Root
      ref={ref}
      data-slot="progress-circle"
      value={progress.value}
      max={max}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center text-primary",
        className
      )}
      style={{ width: size, height: size, ...style }}
      {...props}
    >
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${size} ${size}`}
        fill="none"
        className={cn(
          "-rotate-90 size-full",
          progress.percent === null && "animate-spin motion-reduce:animate-pulse"
        )}
      >
        <circle
          data-slot="progress-circle-track"
          cx={center}
          cy={center}
          r={radius}
          strokeWidth={thickness}
          className="stroke-current/20"
        />
        <ProgressPrimitive.Indicator asChild>
          <circle
            data-slot="progress-circle-indicator"
            cx={center}
            cy={center}
            r={radius}
            strokeWidth={thickness}
            // A round cap would paint a dot at 0%.
            strokeLinecap={filled > 0 ? "round" : "butt"}
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - filled / 100)}
            className="stroke-current transition-[stroke-dashoffset] duration-300 ease-out motion-reduce:transition-none"
          />
        </ProgressPrimitive.Indicator>
      </svg>
      {children != null ? (
        <span
          data-slot="progress-circle-label"
          className="absolute inset-0 flex items-center justify-center font-medium text-foreground text-xs tabular-nums"
        >
          {children}
        </span>
      ) : null}
    </ProgressPrimitive.Root>
  );
});
ProgressCircle.displayName = "ProgressCircle";

export { Progress, ProgressCircle };
