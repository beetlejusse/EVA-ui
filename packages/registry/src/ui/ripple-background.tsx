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

const fade = "radial-gradient(closest-side, #000 45%, transparent 100%)";

/**
 * Concentric rings with pulses moving out through them, for anything that
 * broadcasts, listens, or locates.
 *
 * The rings sit in one square field the size of the widest ring, masked so
 * they fade out evenly toward its edge: the pattern dissolves into the
 * surface instead of being cut off by it. Pulses start on the first ring and
 * thin out as they travel.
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
    // Pulses grow from the first ring to the last, never from a speck.
    const start = Math.min(1, size / widest);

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
            "--ripple-start": start.toFixed(3),
            ...style,
          } as React.CSSProperties
        }
        {...props}
      >
        <div
          className={cn(
            "-translate-x-1/2 -translate-y-1/2 absolute left-1/2",
            originClasses[origin]
          )}
          style={{ width: widest, height: widest, maskImage: fade, WebkitMaskImage: fade }}
        >
          {/* A soft glow at the source, so the center reads as where it all starts. */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background: `radial-gradient(closest-side, color-mix(in oklab, ${color} 16%, transparent), color-mix(in oklab, ${color} 5%, transparent) ${Math.round(start * 100 + 20)}%, transparent)`,
            }}
          />

          {Array.from({ length: rings }, (_, i) => {
            const diameter = size + step * i;
            return (
              <span
                key={diameter}
                className="-translate-x-1/2 -translate-y-1/2 absolute top-1/2 left-1/2 rounded-full border border-(--ripple-color)"
                style={{
                  width: diameter,
                  height: diameter,
                  // Even falloff: each ring a little quieter than the one inside it.
                  opacity: Number((0.42 - (0.3 * i) / Math.max(1, rings - 1)).toFixed(3)),
                }}
              />
            );
          })}

          {Array.from({ length: pulses }, (_, i) => (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: identical pulses, offset only in time
              key={i}
              className={cn(
                "absolute inset-0 rounded-full border-(--ripple-color) border-2 opacity-0",
                "shadow-[inset_0_0_24px_color-mix(in_oklab,var(--ripple-color)_22%,transparent)]",
                "animate-[ripple-background_var(--ripple-duration)_cubic-bezier(0.25,0.6,0.4,1)_infinite] motion-reduce:animate-none",
                paused && "[animation-play-state:paused]"
              )}
              style={{ animationDelay: `${((-duration / pulses) * i).toFixed(2)}s` }}
            />
          ))}
        </div>
      </div>
    );
  }
);
RippleBackground.displayName = "RippleBackground";

export { RippleBackground };
