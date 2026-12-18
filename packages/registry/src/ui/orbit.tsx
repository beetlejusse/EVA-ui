import * as React from "react";

import { cn } from "@/lib/utils";

export interface OrbitProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Stop every ring where it is. Wire it to a pause control. */
  paused?: boolean;
  /** Stop while the pointer is over the orbit or focus is inside it. */
  pauseOnHover?: boolean;
}

export interface OrbitRingProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Distance from the center to the items: pixels, or any CSS length. */
  radius?: number | string;
  /** Seconds for one lap. */
  duration?: number;
  /** Where the first item starts, in degrees clockwise from the top. */
  angle?: number;
  /** Circle counterclockwise. */
  reverse?: boolean;
  /** Draw the ring. */
  path?: boolean;
}

export type OrbitItemProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * Items circling a center, on one or more rings.
 *
 * Put the center first, then an `OrbitRing` per ring; everything shares the
 * same middle, and the box is as large as the largest ring. For rings that
 * scale with the page, give it `@container w-full` and radii in `cqi`.
 *
 * Pure CSS, so it works in server components and costs no JavaScript. It
 * never stops by itself: next to content people read, offer `pauseOnHover`
 * or `paused`. Under reduced motion the items stay put, evenly spaced.
 */
const Orbit = React.forwardRef<HTMLDivElement, OrbitProps>(
  ({ className, paused = false, pauseOnHover = false, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="orbit"
      className={cn(
        "relative grid place-items-center *:[grid-area:1/1]",
        paused && "[--orbit-play:paused]",
        pauseOnHover && "focus-within:[--orbit-play:paused] hover:[--orbit-play:paused]",
        className
      )}
      {...props}
    />
  )
);
Orbit.displayName = "Orbit";

/**
 * One ring. Its `OrbitItem`s are spaced evenly, whatever their number, and
 * keep facing up as they travel.
 */
const OrbitRing = React.forwardRef<HTMLDivElement, OrbitRingProps>(
  (
    {
      className,
      style,
      children,
      radius = 120,
      duration = 30,
      angle = 0,
      reverse = false,
      path = true,
      ...props
    },
    ref
  ) => {
    const items = React.Children.toArray(children);
    return (
      <div
        ref={ref}
        data-slot="orbit-ring"
        // Rings overlap: only their items react to the pointer.
        className={cn(
          "pointer-events-none relative size-[calc(var(--orbit-radius)*2)] rounded-full",
          path && "border",
          className
        )}
        style={
          {
            "--orbit-radius": typeof radius === "number" ? `${radius}px` : radius,
            "--orbit-duration": `${duration}s`,
            "--orbit-direction": reverse ? "reverse" : "normal",
            "--orbit-angle": `${angle}deg`,
            "--orbit-count": Math.max(1, items.length),
            ...style,
          } as React.CSSProperties
        }
        {...props}
      >
        {items.map((item, index) =>
          React.isValidElement<{ style?: React.CSSProperties }>(item)
            ? React.cloneElement(item, {
                style: { "--orbit-index": index, ...item.props.style } as React.CSSProperties,
              })
            : item
        )}
      </div>
    );
  }
);
OrbitRing.displayName = "OrbitRing";

/** One thing on a ring, centered on the line. Any size, any content. */
const OrbitItem = React.forwardRef<HTMLDivElement, OrbitItemProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="orbit-item"
      className={cn(
        "-translate-x-1/2 -translate-y-1/2 pointer-events-auto absolute top-1/2 left-1/2",
        // Turn to the item's place, step out to the ring, turn back upright.
        // The animation adds one lap to both turns.
        "[--orbit-start:calc(var(--orbit-angle)-90deg+360deg*var(--orbit-index)/var(--orbit-count))]",
        "transform-[rotate(var(--orbit-start))_translateX(var(--orbit-radius))_rotate(calc(var(--orbit-start)*-1))]",
        "animate-[orbit_var(--orbit-duration)_linear_infinite] [animation-direction:var(--orbit-direction)] [animation-play-state:var(--orbit-play,running)] motion-reduce:animate-none",
        className
      )}
      {...props}
    />
  )
);
OrbitItem.displayName = "OrbitItem";

export { Orbit, OrbitItem, OrbitRing };
