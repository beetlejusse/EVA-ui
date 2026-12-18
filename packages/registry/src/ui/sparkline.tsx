"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Plays the entrance the first time the element scrolls into view. Afterwards
 * the animation is taken off, because browsers start one over whenever an
 * element returns from `display: none`, such as in a tab or at a breakpoint.
 */
function useEntrance(ref: React.RefObject<Element | null>) {
  const [state, setState] = React.useState<"waiting" | "drawing" | "drawn">("waiting");

  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setState("drawing");
        observer.disconnect();
      },
      { threshold: 0.5 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);

  React.useEffect(() => {
    if (state !== "drawing") return;
    const timer = setTimeout(() => setState("drawn"), 1300);
    return () => clearTimeout(timer);
  }, [state]);

  return state;
}

const defaultFormat = (value: number) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value);

interface Point {
  x: number;
  y: number;
}

const round = (value: number) => Math.round(value * 100) / 100;

/**
 * A line through the points. The smooth one takes the harmonic mean of the
 * slopes on both sides of a point and is flat at every peak, so it never
 * shows a value that is not in the data.
 */
function linePath(points: Point[], smooth: boolean) {
  const slopes = points.map((point, i) => {
    const before = points[i - 1];
    const after = points[i + 1];
    const left = before && (point.y - before.y) / (point.x - before.x);
    const right = after && (after.y - point.y) / (after.x - point.x);
    if (left === undefined || right === undefined) return left ?? right ?? 0;
    return left * right <= 0 ? 0 : (2 * left * right) / (left + right);
  });
  return points
    .map((point, i) => {
      const end = `${round(point.x)} ${round(point.y)}`;
      const from = points[i - 1];
      if (!from) return `M${end}`;
      if (!smooth) return `L${end}`;
      const third = (point.x - from.x) / 3;
      const a = `${round(from.x + third)} ${round(from.y + (slopes[i - 1] ?? 0) * third)}`;
      const b = `${round(point.x - third)} ${round(point.y - (slopes[i] ?? 0) * third)}`;
      return `C${a} ${b} ${end}`;
    })
    .join("");
}

const draw =
  "animate-[sparkline-draw_0.9s_cubic-bezier(0.5,0,0.2,1)_both] motion-reduce:animate-[sparkline-fade_0.4s_ease-out_both]";
const grow =
  "animate-[sparkline-grow_0.6s_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-[sparkline-fade_0.4s_ease-out_both]";
/** Entrances wait for the scroll position, and are skipped without scripting. */
const waiting =
  "group-data-[state=waiting]/sparkline:[animation-play-state:paused] noscript:animate-none";

export interface SparklineProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** The values, oldest first. */
  data: readonly number[];
  /** A line, a line over a soft fill, or bars. */
  variant?: "line" | "area" | "bar";
  /** Color of the marks. Any CSS color. */
  color?: string;
  /** Width of the line, in pixels. */
  strokeWidth?: number;
  /** Rounded or straight between the points. */
  curve?: "smooth" | "linear";
  /** Mark the last value: a dot at the end of a line, or the one bar in full color. */
  showLast?: boolean;
  /** Lowest and highest value of the scale. Share it between sparklines to compare them. */
  domain?: readonly [number, number];
  /** Says what the trend is. Defaults to the first, last, lowest, and highest value. */
  label?: string;
  /** Formats the numbers in the default label. */
  formatValue?: (value: number) => string;
}

/**
 * A trend the size of a word, for a table cell, a stat, or the middle of a
 * sentence.
 *
 * It fills whatever size its classes give it (80 by 24 pixels by default) and
 * stays crisp, because only positions are stretched and never the strokes.
 * Lines span the range of the data; bars always start at zero. Exposed as an
 * image with a text summary. It draws itself once, when it comes into view,
 * and only fades in under reduced motion.
 */
const Sparkline = React.forwardRef<HTMLSpanElement, SparklineProps>(
  (
    {
      className,
      style,
      data,
      variant = "line",
      color = "var(--chart-1)",
      strokeWidth = 1.5,
      curve = "smooth",
      showLast = false,
      domain,
      label,
      formatValue = defaultFormat,
      ...props
    },
    ref
  ) => {
    const rootRef = React.useRef<HTMLSpanElement>(null);
    React.useImperativeHandle(ref, () => rootRef.current as HTMLSpanElement);
    const entrance = useEntrance(rootRef);

    const values = data.filter(Number.isFinite);
    const first = values[0];
    const last = values[values.length - 1];
    const low = Math.min(...values);
    const high = Math.max(...values);
    const bars = variant === "bar";
    const bottom = domain?.[0] ?? (bars ? Math.min(0, low) : low);
    const top = domain?.[1] ?? (bars ? Math.max(0, high) : high);

    /** Distance from the top of the scale, in percent. A flat line runs through the middle. */
    const toY = (value: number) =>
      top === bottom ? 50 : 100 - ((value - bottom) / (top - bottom)) * 100;

    const summary =
      first === undefined || last === undefined
        ? "No data"
        : `From ${formatValue(first)} to ${formatValue(last)}, lowest ${formatValue(low)}, highest ${formatValue(high)}`;

    const points = values.map((value, i) => ({
      x: values.length === 1 ? 50 : (i / (values.length - 1)) * 100,
      y: Math.min(100, Math.max(0, toY(value))),
    }));
    const end = points[points.length - 1];
    const line = linePath(points, curve === "smooth");
    const dot = strokeWidth * 2 + 2;

    return (
      <span
        ref={rootRef}
        role="img"
        aria-label={label ?? summary}
        data-slot="sparkline"
        data-variant={variant}
        data-state={entrance}
        className={cn("group/sparkline inline-block h-6 w-20 align-middle", className)}
        style={{
          color,
          // Keeps the stroke and the dot inside the box.
          padding: bars ? 0 : (showLast ? dot : strokeWidth) / 2,
          ...style,
        }}
        {...props}
      >
        {bars ? (
          <span
            className="flex h-full"
            style={{ gap: values.length > 16 ? 1 : 2 }}
            aria-hidden="true"
          >
            {values.map((value, i) => {
              const zero = Math.min(100, Math.max(0, toY(0)));
              const tip = points[i]?.y ?? zero;
              return (
                <span
                  // biome-ignore lint/suspicious/noArrayIndexKey: a bar is its position in the series
                  key={i}
                  className="relative h-full min-w-0 flex-1"
                >
                  <span
                    className={cn(
                      "absolute inset-x-0 bg-current",
                      entrance !== "drawn" && [grow, waiting],
                      value < 0
                        ? "origin-top rounded-b-[1.5px]"
                        : "origin-bottom rounded-t-[1.5px]",
                      showLast && i < values.length - 1 && "opacity-40"
                    )}
                    style={{
                      top: `${Math.min(zero, tip)}%`,
                      bottom: `${100 - Math.max(zero, tip)}%`,
                      animationDelay: `${(i / values.length) * 0.3}s`,
                    }}
                  />
                </span>
              );
            })}
          </span>
        ) : (
          <span
            aria-hidden="true"
            className={cn("relative block size-full", entrance !== "drawn" && [draw, waiting])}
          >
            {variant === "area" && end ? (
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 size-full fill-current opacity-30 [mask-image:linear-gradient(black,transparent)]"
              >
                <path d={`${line}L${round(end.x)} 100L${round(points[0]?.x ?? 0)} 100Z`} />
              </svg>
            ) : null}
            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 size-full overflow-visible fill-none stroke-current"
            >
              <path
                d={line}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
              {end && (showLast || points.length === 1) ? (
                // A dot drawn as a line of no length: round caps keep it a circle.
                <path
                  d={`M${round(end.x)} ${round(end.y)}h0.001`}
                  strokeWidth={dot}
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              ) : null}
            </svg>
          </span>
        )}
      </span>
    );
  }
);
Sparkline.displayName = "Sparkline";

export { Sparkline };
