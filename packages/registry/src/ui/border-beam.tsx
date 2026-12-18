import * as React from "react";

import { cn } from "@/lib/utils";

export interface BorderBeamProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Seconds for one lap. */
  duration?: number;
  /** Seconds to start into the lap. Use it to put neighboring beams out of step. */
  offset?: number;
  /** Length of the light, in pixels. */
  length?: number;
  /** Width of the border it runs along, in pixels. */
  thickness?: number;
  /** Color of the light. */
  color?: string;
  /** How many lights share the border, evenly spaced. */
  beams?: number;
  /** Let the light bleed softly past the border. */
  glow?: boolean;
  /** Run counterclockwise. */
  reverse?: boolean;
  /** Corner radius of the container. Any CSS length. */
  radius?: string;
  /** Stop where it is. */
  paused?: boolean;
}

/**
 * A light that runs along the border of its container.
 *
 * Put it last inside any element with `relative` and a border radius; it
 * fills the element, ignores the pointer, and is hidden from assistive tech.
 * The light follows the edge at a constant speed whatever the proportions.
 * Pure CSS, so it works in server components. It is not shown under reduced
 * motion: keep a normal border on the container.
 */
const BorderBeam = React.forwardRef<HTMLDivElement, BorderBeamProps>(
  (
    {
      className,
      style,
      duration = 8,
      offset = 0,
      length = 140,
      thickness = 1,
      color = "var(--primary)",
      beams = 1,
      glow = true,
      reverse = false,
      radius = "var(--radius)",
      paused = false,
      ...props
    },
    ref
  ) => {
    // The light fades with distance from its head, so it bends around corners
    // without a visible end.
    const lights = Array.from({ length: Math.max(1, Math.round(beams)) }, (_, i) => (
      <span
        // biome-ignore lint/suspicious/noArrayIndexKey: the lights are identical and never reorder
        key={i}
        className={cn(
          "absolute top-0 left-0 block size-(--beam-length)",
          "animate-[border-beam_var(--beam-duration)_linear_infinite]",
          reverse
            ? "bg-[radial-gradient(farthest-side_at_0%_50%,var(--beam-head),var(--beam-color)_16%,transparent)] [animation-direction:reverse] [offset-anchor:0%_50%]"
            : "bg-[radial-gradient(farthest-side_at_100%_50%,var(--beam-head),var(--beam-color)_16%,transparent)] [offset-anchor:100%_50%]",
          paused && "[animation-play-state:paused]"
        )}
        style={{
          offsetPath: "rect(0 100% 100% 0 round var(--beam-radius))",
          animationDelay: `${-offset - (duration / Math.max(1, beams)) * i}s`,
        }}
      />
    ));

    // Everything but a ring of `thickness` is masked away.
    const ring =
      "absolute inset-0 rounded-[inherit] p-(--beam-thickness) [mask-clip:content-box,border-box] [mask-composite:exclude] [mask-image:linear-gradient(black,black),linear-gradient(black,black)]";

    return (
      <div
        ref={ref}
        aria-hidden="true"
        data-slot="border-beam"
        className={cn(
          "-inset-px pointer-events-none absolute rounded-[inherit] motion-reduce:hidden",
          className
        )}
        style={
          {
            "--beam-duration": `${duration}s`,
            "--beam-length": `${length}px`,
            "--beam-thickness": `${thickness}px`,
            "--beam-radius": radius,
            "--beam-color": color,
            "--beam-head": "color-mix(in oklab, var(--beam-color) 45%, white)",
            ...style,
          } as React.CSSProperties
        }
        {...props}
      >
        {glow ? (
          <div className="absolute inset-0 rounded-[inherit] opacity-70 blur-[6px]">
            <div className={cn(ring, "p-[calc(var(--beam-thickness)+1px)]")}>{lights}</div>
          </div>
        ) : null}
        <div className={ring}>{lights}</div>
      </div>
    );
  }
);
BorderBeam.displayName = "BorderBeam";

export { BorderBeam };
