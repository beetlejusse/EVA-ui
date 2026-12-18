"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface AreaChartSeries {
  /** Property of each row that holds the value. `null` or a missing value leaves a gap. */
  key: string;
  /** Name in the legend, the tooltip, and the table. */
  label: string;
  /** Any CSS color. Defaults to `--chart-1` to `--chart-5`, in order. */
  color?: string;
}

type AreaChartCurve = "smooth" | "linear" | "step";

const PALETTE = [1, 2, 3, 4, 5].map((slot) => `var(--chart-${slot})`);

/** Height of the row of x labels, included in the height of the chart. */
const X_AXIS = 28;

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
      { threshold: 0.25 }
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

/**
 * The width of an element in whole pixels, or 0 until it is on the page. While
 * it is hidden it keeps the width it had, so nothing is torn down.
 */
function useWidth(node: HTMLElement | null, onResize: () => void) {
  const [width, setWidth] = React.useState(0);
  React.useLayoutEffect(() => {
    if (!node) return;
    const measure = () => setWidth((previous) => Math.floor(node.clientWidth) || previous);
    measure();
    const observer = new ResizeObserver(() => {
      onResize();
      measure();
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [node, onResize]);
  return width;
}

const fullNumber = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const shortNumber = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

/**
 * Evenly spaced round numbers that enclose the data: steps of 1, 2, 2.5, or 5
 * times a power of ten. Whole numbers never get fractional steps.
 */
function niceTicks(low: number, high: number, count: number, whole: boolean) {
  const span = high - low || Math.abs(high) || 1;
  const rough = span / Math.max(1, count);
  const power = 10 ** Math.floor(Math.log10(rough));
  const factor = [1, 2, 2.5, 5, 10].find(
    (option) => option * power >= rough * 0.8 && !(whole && (option * power) % 1 !== 0)
  );
  const step = whole ? Math.max(1, (factor ?? 10) * power) : (factor ?? 10) * power;
  const first = Math.floor(low / step + 1e-9);
  const last = Math.max(first + 1, Math.ceil(high / step - 1e-9));
  return Array.from({ length: last - first + 1 }, (_, i) =>
    Number(((first + i) * step).toPrecision(12))
  );
}

interface Point {
  x: number;
  y: number;
}

const round = (value: number) => Math.round(value * 100) / 100;

/**
 * The path commands that lead from the first point through the others. The
 * smooth curve takes the harmonic mean of the slopes on both sides of a point
 * and is flat at every peak, so it never shows a value that is not in the
 * data. Drawn backwards it is the same curve, which lets stacked layers meet.
 */
function trace(points: Point[], curve: AreaChartCurve) {
  const slopes = points.map((point, i) => {
    const before = points[i - 1];
    const after = points[i + 1];
    const left = before && (point.y - before.y) / (point.x - before.x);
    const right = after && (after.y - point.y) / (after.x - point.x);
    if (left === undefined || right === undefined) return left ?? right ?? 0;
    return left * right <= 0 ? 0 : (2 * left * right) / (left + right);
  });
  return points
    .map((to, i) => {
      const from = points[i - 1];
      if (!from) return "";
      const end = `${round(to.x)} ${round(to.y)}`;
      if (curve === "linear") return `L${end}`;
      if (curve === "step") return `H${round((from.x + to.x) / 2)}V${round(to.y)}H${round(to.x)}`;
      const third = (to.x - from.x) / 3;
      const a = `${round(from.x + third)} ${round(from.y + (slopes[i - 1] ?? 0) * third)}`;
      const b = `${round(to.x - third)} ${round(to.y - (slopes[i] ?? 0) * third)}`;
      return `C${a} ${b} ${end}`;
    })
    .join("");
}

/** Split a series at its gaps. */
function splitAtGaps<T>(items: (T | null)[]): T[][] {
  const runs: T[][] = [];
  let run: T[] | null = null;
  for (const item of items) {
    if (item === null) run = null;
    else if (run) run.push(item);
    else {
      run = [item];
      runs.push(run);
    }
  }
  return runs;
}

/** A rough width in pixels at 12px, to decide how many x labels fit. */
const textWidth = (text: string) =>
  Array.from(text).reduce((sum, char) => sum + (char.charCodeAt(0) > 0x2e7f ? 12 : 6.8), 0);

/** Numbers and dates as text; `formatX` takes it from there. */
const toText = (value: unknown) =>
  value instanceof Date ? value.toISOString() : String(value ?? "");

const draw =
  "animate-[area-chart-draw_0.9s_cubic-bezier(0.5,0,0.2,1)_both] motion-reduce:animate-[area-chart-fade_0.4s_ease-out_both]";
/** Entrances wait for the scroll position, and are skipped without scripting. */
const waiting =
  "group-data-[state=waiting]/area-chart:[animation-play-state:paused] noscript:animate-none";

interface Layer extends AreaChartSeries {
  color: string;
  visible: boolean;
  values: (number | null)[];
  /** Where the layer starts and ends at each position, or `null` in a gap. */
  spans: ({ from: number; to: number } | null)[];
}

interface ReadoutProps {
  /** The element the positions are relative to. */
  plot: HTMLElement | null;
  width: number;
  label: string;
  names: string[];
  layers: Layer[];
  stacked: boolean;
  /** The one series to show at full strength, if any. */
  spotlight: string | null;
  toX: (index: number) => number;
  toY: (value: number) => number;
  formatValue: (value: number) => string;
}

/**
 * The crosshair, its dots, and the tooltip, with the slider that moves them.
 * It keeps the position to itself: reading the chart does not redraw it.
 */
function Readout({
  plot,
  width,
  label,
  names,
  layers,
  stacked,
  spotlight,
  toX,
  toY,
  formatValue,
}: ReadoutProps) {
  const last = names.length - 1;
  const [active, setActive] = React.useState<number | null>(null);
  const current = active === null ? null : Math.min(active, last);
  const isReading = current !== null;

  // After a touch the reading stays, so it can be read. A tap elsewhere ends it.
  React.useEffect(() => {
    if (!isReading || !plot) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!plot.contains(event.target as Node)) setActive(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [isReading, plot]);

  const readings = isReading
    ? layers
        .filter((layer) => layer.visible)
        .map((layer) => ({ ...layer, value: layer.values[current] ?? null }))
    : [];
  const describe = (value: number | null) => (value === null ? "no data" : formatValue(value));
  const sentence = readings.map((item) => `${item.label} ${describe(item.value)}`).join(", ");
  const total = readings.reduce((sum, item) => sum + (item.value ?? 0), 0);

  const readAt = (clientX: number) => {
    if (!plot || width === 0) return;
    const ratio = (clientX - plot.getBoundingClientRect().left) / width;
    setActive(Math.max(0, Math.min(last, Math.round(ratio * last))));
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const from = current ?? last;
    const page = Math.max(1, Math.round(names.length / 10));
    const targets: Record<string, number> = {
      ArrowLeft: from - 1,
      ArrowDown: from - 1,
      ArrowRight: from + 1,
      ArrowUp: from + 1,
      PageDown: from - page,
      PageUp: from + page,
      Home: 0,
      End: last,
    };
    const target = targets[event.key];
    if (target === undefined && event.key !== "Escape") return;
    event.preventDefault();
    setActive(target === undefined ? null : Math.max(0, Math.min(last, target)));
  };

  const at = isReading ? toX(current) : 0;
  const glide = "transition-transform duration-150 ease-out motion-reduce:transition-none";

  return (
    <>
      {isReading ? (
        <>
          <div
            aria-hidden="true"
            className={cn("absolute inset-y-0 left-0 w-px bg-foreground/25", glide)}
            style={{ transform: `translateX(${Math.round(at)}px)` }}
          />
          {layers.map((layer) => {
            const span = layer.spans[current];
            return layer.visible && span ? (
              <div
                key={layer.key}
                aria-hidden="true"
                className={cn(
                  "-top-1 -left-1 absolute size-2 rounded-full ring-2 ring-[var(--chart-surface,var(--background))]",
                  glide,
                  spotlight && spotlight !== layer.key && "opacity-20"
                )}
                style={{
                  backgroundColor: layer.color,
                  transform: `translate(${at}px, ${toY(span.to)}px)`,
                }}
              />
            ) : null;
          })}
        </>
      ) : null}

      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={1}
        aria-valuemax={names.length}
        aria-valuenow={(current ?? last) + 1}
        aria-valuetext={
          isReading ? `${names[current]}: ${sentence}` : "Use the arrow keys to read the values"
        }
        className="-inset-x-1 -top-2 absolute bottom-0 touch-pan-y rounded-sm outline-none transition-[box-shadow] focus-visible:ring-[3px] focus-visible:ring-ring/50"
        onPointerDown={(event) => readAt(event.clientX)}
        onPointerMove={(event) => readAt(event.clientX)}
        onPointerLeave={(event) => {
          if (event.pointerType !== "touch") setActive(null);
        }}
        onKeyDown={onKeyDown}
        onFocus={(event) => {
          if (event.currentTarget.matches(":focus-visible")) setActive(current ?? last);
        }}
        onBlur={() => setActive(null)}
      />

      {isReading ? (
        <div
          aria-hidden="true"
          data-slot="area-chart-tooltip"
          className={cn(
            "fade-in-0 pointer-events-none absolute top-0 left-0 z-10 w-max min-w-32 animate-in rounded-md border bg-popover px-3 py-2.5 text-popover-foreground shadow-md",
            glide
          )}
          style={{
            // Beside the crosshair, on the side with more room, and never past the end of the
            // plot. Where the plot is narrow it may cover the numbers of the axis.
            maxWidth: width + 48,
            transform:
              at > width / 2
                ? `translateX(min(max(0px, ${round(at - 12)}px - 100%), ${width}px - 100%))`
                : `translateX(min(${round(at + 12)}px, ${width}px - 100%))`,
          }}
        >
          <p className="mb-1.5 text-muted-foreground">{names[current]}</p>
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-1">
            {(stacked ? [...readings].reverse() : readings).map((item) => (
              <li key={item.key} className="flex items-center gap-2">
                <span
                  className="h-0.5 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="min-w-0 flex-1 truncate pe-3 text-muted-foreground">
                  {item.label}
                </span>
                <span className="font-medium tabular-nums">
                  {item.value === null ? "–" : formatValue(item.value)}
                </span>
              </li>
            ))}
          </ul>
          {stacked && readings.length > 1 ? (
            <p className="mt-1.5 flex justify-between gap-5 border-t pt-1.5">
              <span className="text-muted-foreground">Total</span>
              <span className="font-medium tabular-nums">{formatValue(total)}</span>
            </p>
          ) : null}
        </div>
      ) : null}
    </>
  );
}

export interface AreaChartProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** One row per position on the x axis, in order. */
  data: readonly object[];
  /** Property of each row that names its position on the x axis. */
  x: string;
  /** What to draw. The order decides the colors, and the stack from the bottom up. */
  series: readonly AreaChartSeries[];
  /** Add the series up instead of overlaying them. */
  stacked?: boolean;
  /** Rounded, straight, or as steps that change halfway between two positions. */
  curve?: AreaChartCurve;
  /** Height in pixels, including the x labels but not the legend. */
  height?: number;
  /** Formats the values in the tooltip and the table. */
  formatValue?: (value: number) => string;
  /** Formats the values on the axis. Defaults to `formatValue`, or to a short form such as 12K. */
  formatTick?: (value: number) => string;
  /** Formats the x labels. Receives the value as text, and dates in ISO format. */
  formatX?: (value: string) => string;
  /** Show the legend. Defaults to charts with more than one series. */
  legend?: boolean;
  /** Draw the horizontal lines behind the data. */
  grid?: boolean;
  /** About how many steps the value axis has. */
  yTicks?: number;
  /** Name of the chart for assistive tech, and the caption of the hidden table. */
  label?: string;
  /** Shown when there is nothing to draw. */
  empty?: React.ReactNode;
}

/**
 * One or more series over an ordered axis, drawn as plain SVG.
 *
 * A crosshair snaps to the nearest position and a tooltip reads out every
 * series there, for the pointer, for touch, and for the arrow keys: the plot
 * is a slider whose value is the reading. The legend switches series on and
 * off and highlights the one under the pointer, so nothing depends on color
 * alone, and a visually hidden table holds the same numbers. Time runs from
 * left to right in every language. The chart draws itself once, when it
 * scrolls into view, and only fades in under reduced motion.
 *
 * Dots are ringed in the background color. On another surface, set
 * `--chart-surface`, e.g. `[--chart-surface:var(--card)]`.
 */
const AreaChart = React.forwardRef<HTMLDivElement, AreaChartProps>(
  (
    {
      className,
      data,
      x,
      series,
      stacked = false,
      curve = "smooth",
      height = 260,
      formatValue = fullNumber.format,
      formatTick,
      formatX = (value) => value,
      legend = series.length > 1,
      grid = true,
      yTicks = 4,
      label = `${series.map((item) => item.label).join(", ")} by ${x}`,
      empty = "No data to show yet",
      ...props
    },
    ref
  ) => {
    const rootRef = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);
    const entrance = useEntrance(rootRef);
    const gradientId = React.useId();

    const [hidden, setHidden] = React.useState<ReadonlySet<string>>(new Set());
    const [highlighted, setHighlighted] = React.useState<string | null>(null);
    // Shapes glide after a click in the legend, but must not lag behind a resize.
    const [gliding, setGliding] = React.useState(false);

    const [plot, setPlot] = React.useState<HTMLDivElement | null>(null);
    const stopGliding = React.useCallback(() => setGliding(false), []);
    const width = useWidth(plot, stopGliding);
    const plotHeight = height - X_AXIS;

    const rows = data as readonly Record<string, unknown>[];
    const names = rows.map((row) => formatX(toText(row[x])));
    const floor = rows.map(() => 0);
    const layers = series.map((item, index): Layer => {
      const visible = !hidden.has(item.key);
      const values = rows.map((row) => {
        const value = row[item.key];
        return typeof value === "number" && Number.isFinite(value) ? value : null;
      });
      const spans = values.map((value, i) => {
        if (value === null) return null;
        if (!stacked) return { from: 0, to: value };
        // A hidden layer collapses onto the one below it.
        const from = floor[i] ?? 0;
        const to = from + (visible ? value : 0);
        floor[i] = to;
        return { from, to };
      });
      const color = item.color ?? PALETTE[index % PALETTE.length] ?? "currentColor";
      return { ...item, color, visible, values, spans };
    });

    const shown = layers.filter((layer) => layer.visible);
    const bounds = shown.flatMap((layer) =>
      layer.spans.flatMap((span) => (span ? [span.from, span.to] : []))
    );
    const isEmpty = layers.every((layer) => layer.values.every((value) => value === null));
    const isWhole = shown.every((layer) => layer.values.every((value) => (value ?? 0) % 1 === 0));
    const ticks = niceTicks(
      Math.min(0, ...bounds),
      Math.max(0, ...bounds),
      Math.min(yTicks, Math.floor(plotHeight / 24)),
      isWhole
    );
    const bottom = ticks[0] ?? 0;
    const top = ticks[ticks.length - 1] ?? 1;
    const toX = (i: number) => (rows.length < 2 ? width / 2 : (i / (rows.length - 1)) * width);
    const toY = (value: number) => plotHeight - ((value - bottom) / (top - bottom)) * plotHeight;

    const isShort = Math.max(Math.abs(bottom), top) >= 10_000;
    const defaultTick = isShort ? shortNumber.format : fullNumber.format;
    const writeTick = formatTick ?? (formatValue === fullNumber.format ? defaultTick : formatValue);

    // Label every n-th position, so that the labels never touch.
    const labelSpace = Math.max(...names.map(textWidth), 0) + 20;
    const every = Math.max(1, Math.ceil(labelSpace / (width / Math.max(1, rows.length - 1))));

    const toggle = (key: string) => {
      setGliding(true);
      setHidden((previous) => {
        const next = new Set(previous);
        if (!next.delete(key)) next.add(key);
        // Hiding the last one brings all of them back.
        return series.every((item) => next.has(item.key)) ? new Set() : next;
      });
    };

    const spotlight = highlighted !== null && !hidden.has(highlighted) ? highlighted : null;
    const shapes = layers.map((layer, index) => ({
      key: layer.key,
      color: layer.color,
      gradient: `${gradientId}${index}`,
      opacity: cn(
        "transition-opacity duration-200",
        !layer.visible && "opacity-0",
        layer.visible && spotlight && spotlight !== layer.key && "opacity-20"
      ),
      runs: splitAtGaps(
        layer.spans.map(
          (span, i) => span && { i, x: toX(i), from: toY(span.from), to: toY(span.to) }
        )
      ).map((run) => {
        const upper = run.map((point) => ({ x: point.x, y: point.to }));
        const lower = run.map((point) => ({ x: point.x, y: point.from })).reverse();
        const line = `M${round(upper[0]?.x ?? 0)} ${round(upper[0]?.y ?? 0)}${trace(upper, curve)}`;
        const corner = `L${round(lower[0]?.x ?? 0)} ${round(lower[0]?.y ?? 0)}`;
        return {
          key: run[0]?.i,
          points: upper,
          line,
          fill: `${line}${corner}${trace(lower, curve)}Z`,
        };
      }),
    }));
    const glide = gliding && "transition-[d] duration-300 ease-out motion-reduce:transition-none";

    return (
      <div
        ref={rootRef}
        data-slot="area-chart"
        data-state={entrance}
        className={cn("group/area-chart w-full min-w-0 text-xs", className)}
        {...props}
      >
        {legend && !isEmpty ? (
          <div
            role="group"
            aria-label="Series"
            data-slot="area-chart-legend"
            className="-mx-1.5 mb-3 flex flex-wrap gap-x-1.5 gap-y-1"
          >
            {layers.map((layer) => (
              <button
                key={layer.key}
                type="button"
                aria-pressed={layer.visible}
                className="flex h-6 items-center gap-1.5 rounded-sm px-1.5 text-foreground outline-none transition-[color,background-color,box-shadow] hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-[pressed=false]:text-muted-foreground"
                onClick={() => toggle(layer.key)}
                onPointerEnter={(event) => {
                  if (event.pointerType !== "touch") setHighlighted(layer.key);
                }}
                onPointerLeave={() => setHighlighted(null)}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-2.5 rounded-[3px] border-[1.5px] transition-colors",
                    !layer.visible && "bg-transparent!"
                  )}
                  style={{ borderColor: layer.color, backgroundColor: layer.color }}
                />
                {layer.label}
              </button>
            ))}
          </div>
        ) : null}

        {isEmpty ? (
          <div
            data-slot="area-chart-empty"
            className="grid place-items-center rounded-lg bg-muted/40 px-6 text-center text-muted-foreground text-sm"
            style={{ height }}
          >
            {empty}
          </div>
        ) : (
          <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 pt-2">
            <div
              aria-hidden="true"
              className="flex flex-col-reverse justify-between text-end text-muted-foreground tabular-nums"
              style={{ height: plotHeight }}
            >
              {ticks.map((tick) => (
                <span key={tick} className="flex h-0 items-center justify-end">
                  {writeTick(tick)}
                </span>
              ))}
            </div>

            <div ref={setPlot} className="relative" style={{ height: plotHeight }}>
              <svg aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
                {ticks.map((tick) =>
                  grid || tick === 0 ? (
                    <line
                      key={tick}
                      x2="100%"
                      y1={Math.round(toY(tick)) + 0.5}
                      y2={Math.round(toY(tick)) + 0.5}
                      className={tick === 0 ? "stroke-foreground/25" : "stroke-border"}
                    />
                  ) : null
                )}
              </svg>

              {width > 0 ? (
                <svg
                  aria-hidden="true"
                  width={width}
                  height={plotHeight}
                  className={cn(
                    "absolute inset-0 overflow-visible fill-none",
                    entrance !== "drawn" && [draw, waiting]
                  )}
                >
                  {shapes.map((shape) => (
                    <g key={shape.key} className={shape.opacity}>
                      <linearGradient id={shape.gradient} x1="0" y1="0" x2="0" y2="1">
                        <stop stopColor={shape.color} stopOpacity="0.18" />
                        <stop offset="1" stopColor={shape.color} stopOpacity="0.02" />
                      </linearGradient>
                      {shape.runs.map((run) => (
                        <path
                          key={run.key}
                          d={run.fill}
                          fill={stacked ? shape.color : `url(#${shape.gradient})`}
                          fillOpacity={stacked ? 0.2 : 1}
                          className={cn(glide)}
                        />
                      ))}
                    </g>
                  ))}
                  {/* Lines go over every fill, so no series is tinted by another. */}
                  {shapes.map((shape) => (
                    <g key={shape.key} className={shape.opacity}>
                      {shape.runs.map((run) =>
                        run.points.length > 1 ? (
                          <path
                            key={run.key}
                            d={run.line}
                            stroke={shape.color}
                            strokeWidth={2}
                            strokeLinejoin="round"
                            strokeLinecap="round"
                            className={cn(glide)}
                          />
                        ) : (
                          <circle
                            key={run.key}
                            cx={run.points[0]?.x}
                            cy={run.points[0]?.y}
                            r={2.5}
                            fill={shape.color}
                          />
                        )
                      )}
                    </g>
                  ))}
                </svg>
              ) : null}

              <Readout
                plot={plot}
                width={width}
                label={label}
                names={names}
                layers={layers}
                stacked={stacked}
                spotlight={spotlight}
                toX={toX}
                toY={toY}
                formatValue={formatValue}
              />
            </div>

            <div
              aria-hidden="true"
              className="relative col-start-2 text-muted-foreground"
              style={{ height: X_AXIS }}
            >
              {width > 0
                ? names.map((name, i) =>
                    i % every === 0 ? (
                      <span
                        // biome-ignore lint/suspicious/noArrayIndexKey: a label is its position on the axis
                        key={i}
                        className="absolute top-2.5 left-0 whitespace-nowrap"
                        style={{
                          // Centered, except for the last one, which would leave the chart.
                          transform: `translateX(calc(${toX(i)}px - ${toX(i) < width ? 50 : 100}%))`,
                        }}
                      >
                        {name}
                      </span>
                    ) : null
                  )
                : null}
            </div>
          </div>
        )}

        <div className="sr-only">
          <table>
            <caption>{label}</caption>
            <thead>
              <tr>
                <th scope="col">{x}</th>
                {series.map((item) => (
                  <th key={item.key} scope="col">
                    {item.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {names.map((name, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: a row is its position on the axis
                <tr key={i}>
                  <th scope="row">{name}</th>
                  {layers.map((layer) => {
                    const value = layer.values[i] ?? null;
                    return (
                      <td key={layer.key}>{value === null ? "No data" : formatValue(value)}</td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }
);
AreaChart.displayName = "AreaChart";

export { AreaChart };
