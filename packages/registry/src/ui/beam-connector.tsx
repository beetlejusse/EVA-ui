"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

type ElementRef = React.RefObject<HTMLElement | null>;

export interface BeamConnectorProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "color"> {
  /** The positioned element that holds both ends and the connector itself. */
  container: ElementRef;
  /** Where the line starts. */
  from: ElementRef;
  /** Where the line ends. */
  to: ElementRef;
  /** How strongly the line bends, from 0 (straight) to 1. */
  curvature?: number;
  /** Direction the line leaves and arrives in. Defaults to the longer side of the trip. */
  axis?: "x" | "y";
  /** Shift the start away from the center of `from`, in pixels: `[x, y]`. */
  startOffset?: readonly [x: number, y: number];
  /** Shift the end away from the center of `to`, in pixels: `[x, y]`. */
  endOffset?: readonly [x: number, y: number];
  /** Seconds from one light to the next. Each spends about two thirds of it on the way. */
  duration?: number;
  /** Seconds before the first light. Use it to put several connectors out of step. */
  delay?: number;
  /** Send the light from `to` to `from`. */
  reverse?: boolean;
  /** Color of the light. Any CSS color. */
  color?: string;
  /** Length of the light with its tail, in pixels. */
  length?: number;
  /** Hold the light where it is. */
  paused?: boolean;
}

type Point = readonly [x: number, y: number];

interface Route {
  /** The visible line, relative to the container. */
  line: string;
  /** Box around the line, with room for the glow. */
  left: number;
  top: number;
  width: number;
  height: number;
  /** What the light follows: the line plus a straight run-out, relative to the box. */
  track: string;
  /** Outlines that keep the light on the line, relative to the box. */
  core: string;
  glow: string;
}

const SAMPLES = 40;
const MARGIN = 16;

/** Cubic Bezier position (`order` 0) or derivative (1) at `t`, for one coordinate. */
function bezier(a: number, b: number, c: number, d: number, t: number, order: 0 | 1) {
  const s = 1 - t;
  return order === 0
    ? s * s * s * a + 3 * s * s * t * b + 3 * s * t * t * c + t * t * t * d
    : 3 * s * s * (b - a) + 6 * s * t * (c - b) + 3 * t * t * (d - c);
}

function planRoute(
  start: Point,
  end: Point,
  curvature: number,
  axis: "x" | "y" | undefined,
  tail: number,
  reverse: boolean
): Route {
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  const sideways = axis ? axis === "x" : Math.abs(dx) >= Math.abs(dy);
  // Leave and arrive along the main direction, like a cable between two sockets.
  const bend: Point = sideways ? [dx * curvature, 0] : [0, dy * curvature];
  const c1: Point = [start[0] + bend[0], start[1] + bend[1]];
  const c2: Point = [end[0] - bend[0], end[1] - bend[1]];

  const points = Array.from({ length: SAMPLES + 1 }, (_, i) => {
    const t = i / SAMPLES;
    let tx = bezier(start[0], c1[0], c2[0], end[0], t, 1);
    let ty = bezier(start[1], c1[1], c2[1], end[1], t, 1);
    // A straight line has no direction at its very ends.
    if (Math.hypot(tx, ty) < 0.001) [tx, ty] = [dx, dy];
    const size = Math.hypot(tx, ty) || 1;
    return {
      x: bezier(start[0], c1[0], c2[0], end[0], t, 0),
      y: bezier(start[1], c1[1], c2[1], end[1], t, 0),
      // Unit vector across the line.
      nx: -ty / size,
      ny: tx / size,
    };
  });

  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  const left = Math.min(...xs) - MARGIN;
  const top = Math.min(...ys) - MARGIN;

  const outline = (half: number) => {
    const at = (point: (typeof points)[number], side: 1 | -1) => {
      const x = point.x - left + point.nx * half * side;
      const y = point.y - top + point.ny * half * side;
      return `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    };
    const there = points.map((point) => at(point, 1));
    const back = points.map((point) => at(point, -1)).reverse();
    return `polygon(${[...there, ...back].join(",")})`;
  };

  const path = (stops: readonly Point[], ox: number, oy: number) => {
    const [a, b, c, d] = stops.map(([x, y]) => `${(x - ox).toFixed(2)} ${(y - oy).toFixed(2)}`);
    return `M${a}C${b} ${c} ${d}`;
  };
  const stops = [start, c1, c2, end] as const;
  // The light runs on past the end, hidden, so its tail drains into the element.
  const last = points[reverse ? 0 : SAMPLES];
  const run = reverse ? -tail : tail;
  const runOut = `${((last?.ny ?? 0) * run).toFixed(2)} ${((last?.nx ?? 0) * -run).toFixed(2)}`;

  return {
    line: path(stops, 0, 0),
    left,
    top,
    width: Math.max(...xs) - left + MARGIN,
    height: Math.max(...ys) - top + MARGIN,
    track: `${path(reverse ? stops.toReversed() : stops, left, top)}l${runOut}`,
    core: outline(0.75),
    glow: outline(2.25),
  };
}

/**
 * A curved line between two elements, with a light travelling along it.
 *
 * Render it inside `container`, which must be positioned, next to the two
 * elements it connects. Lines run from center to center: give the elements an
 * opaque background and place the connectors before them, or under them with a
 * `z-index`, so the line seems to come out of their edges.
 *
 * The route is measured in the browser and follows size changes of all three
 * elements. It is decoration, hidden from assistive tech: say in the text how
 * the things relate. The light runs in CSS, stops with `paused`, and is left
 * out under reduced motion, where the line stays.
 */
const BeamConnector = React.forwardRef<HTMLDivElement, BeamConnectorProps>(
  (
    {
      className,
      style,
      container,
      from,
      to,
      curvature = 0.5,
      axis,
      startOffset: [startX, startY] = [0, 0],
      endOffset: [endX, endY] = [0, 0],
      duration = 4,
      delay = 0,
      reverse = false,
      color = "var(--primary)",
      length = 110,
      paused = false,
      ...props
    },
    ref
  ) => {
    const [route, setRoute] = React.useState<Route | null>(null);

    // After every render, because the refs of elements around or after this one
    // are still empty in a layout effect, and because a render may have moved
    // them without changing their size.
    React.useEffect(() => {
      const root = container.current;
      const a = from.current;
      const b = to.current;
      if (!root || !a || !b) return;

      const measure = () => {
        const origin = root.getBoundingClientRect();
        // Undo any scaling of an ancestor, such as a zoomed-out preview.
        const zoom = origin.width / root.offsetWidth || 1;
        const center = (element: HTMLElement, x: number, y: number): Point => {
          const box = element.getBoundingClientRect();
          return [
            (box.left + box.width / 2 - origin.left) / zoom - root.clientLeft + x,
            (box.top + box.height / 2 - origin.top) / zoom - root.clientTop + y,
          ];
        };
        const next = planRoute(
          center(a, startX, startY),
          center(b, endX, endY),
          curvature,
          axis,
          length,
          reverse
        );
        setRoute((last) => (last?.line === next.line && last.track === next.track ? last : next));
      };

      // It reports once as soon as it starts, which is the first measurement.
      const observer = new ResizeObserver(measure);
      for (const element of [root, a, b]) observer.observe(element);
      return () => observer.disconnect();
    });

    const light = route ? (
      <span
        className={cn(
          // The light fades with distance from its head, so it follows bends without a visible end.
          "absolute top-0 left-0 block size-(--beam-length) bg-[radial-gradient(farthest-side_at_100%_50%,var(--beam-head),var(--beam-color)_14%,transparent)] opacity-0 [offset-anchor:100%_50%]",
          "animate-[beam-connector_var(--beam-duration)_linear_var(--beam-delay)_infinite] motion-reduce:hidden",
          paused && "[animation-play-state:paused]"
        )}
        style={{ offsetPath: `path("${route.track}")` }}
      />
    ) : null;

    return (
      <div
        ref={ref}
        aria-hidden="true"
        data-slot="beam-connector"
        className={cn("pointer-events-none absolute inset-0", className)}
        style={
          {
            "--beam-duration": `${duration}s`,
            "--beam-delay": `${delay}s`,
            "--beam-length": `${length}px`,
            "--beam-color": color,
            "--beam-head": "color-mix(in oklab, var(--beam-color) 40%, white)",
            ...style,
          } as React.CSSProperties
        }
        {...props}
      >
        {route ? (
          <div className="fade-in-0 absolute inset-0 animate-in duration-700">
            <svg
              aria-hidden="true"
              className="absolute inset-0 size-full overflow-visible"
              fill="none"
            >
              <path d={route.line} className="stroke-border" />
            </svg>
            <div
              className="absolute"
              style={{ left: route.left, top: route.top, width: route.width, height: route.height }}
            >
              <div className="absolute inset-0 opacity-60 blur-[5px]">
                <div className="absolute inset-0" style={{ clipPath: route.glow }}>
                  {light}
                </div>
              </div>
              <div className="absolute inset-0" style={{ clipPath: route.core }}>
                {light}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    );
  }
);
BeamConnector.displayName = "BeamConnector";

export { BeamConnector };
