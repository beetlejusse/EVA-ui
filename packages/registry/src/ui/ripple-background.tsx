import * as React from "react";

import { cn } from "@/lib/utils";

export interface RippleBackgroundProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Number of standing rings. */
  rings?: number;
  /** Diameter of the smallest ring, in pixels. */
  size?: number;
  /** How much wider each next ring is, in pixels. */
  step?: number;
  /** Seconds a pulse takes to travel from the center to the last ring. */
  duration?: number;
  /** Pulses on their way at any time. */
  pulses?: number;
  /** CSS color of the rings. */
  color?: string;
  /** Where the rings are centered. */
  origin?: "center" | "top" | "bottom";
  /** Stop the pulses. */
  paused?: boolean;
}

const originClasses = {
  center: "top-1/2",
  top: "top-0",
  bottom: "top-full",
} as const;

/**
 * Concentric rings with pulses moving out through them, for anything that
 * broadcasts, listens, or locates.
 *
 * Pure CSS on transforms and opacity, so it works in server components. It is
 * a layer: place it first inside an element with `relative isolate`. Under
 * reduced motion the standing rings remain and the pulses do not run.
 */
const RippleBackground = React.forwardRef<HTMLDivElement, RippleBackgroundProps>(
  (
    {
      className,
      style,
      rings = 6,
      size = 160,
      step = 130,
      duration = 6,
      pulses = 3,
      color = "var(--primary)",
      origin = "center",
      paused = false,
      ...props
    },
    ref
  ) => {
    const widest = size + step * (rings - 1);
    const ring = cn("-translate-x-1/2 -translate-y-1/2 absolute left-1/2", originClasses[origin]);

    return (
      <div
        ref={ref}
        aria-hidden="true"
        data-slot="ripple-background"
        className={cn(
          "-z-10 pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]",
          className
        )}
        style={
          {
            "--ripple-color": color,
            "--ripple-duration": `${duration}s`,
            ...style,
          } as React.CSSProperties
        }
        {...props}
      >
        {Array.from({ length: rings }, (_, i) => {
          const diameter = size + step * i;
          return (
            <span
              key={diameter}
              className={cn(ring, "rounded-full border border-(--ripple-color)")}
              style={{
                width: diameter,
                height: diameter,
                opacity: Number((0.34 * (1 - i / rings) ** 1.4 + 0.03).toFixed(3)),
                background: `color-mix(in oklab, ${color} ${Math.max(2, 9 - i * 1.6).toFixed(1)}%, transparent)`,
              }}
            />
          );
        })}
        {Array.from({ length: pulses }, (_, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: identical pulses, offset only in time
            key={i}
            className={cn(ring, "block")}
            style={{ width: widest, height: widest }}
          >
            <span
              className={cn(
                "block size-full rounded-full border-(--ripple-color) border-[1.5px] opacity-0",
                "animate-[ripple-background_var(--ripple-duration)_cubic-bezier(0.2,0.5,0.6,1)_infinite] motion-reduce:animate-none",
                paused && "[animation-play-state:paused]"
              )}
              style={{ animationDelay: `${((-duration / pulses) * i).toFixed(2)}s` }}
            />
          </span>
        ))}
      </div>
    );
  }
);
RippleBackground.displayName = "RippleBackground";

export { RippleBackground };
