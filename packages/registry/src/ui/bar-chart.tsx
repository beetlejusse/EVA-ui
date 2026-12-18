"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface BarChartSeries {
  /** Property of each row that holds the value. `null` or a missing value draws no bar. */
  key: string;
  /** Name in the legend, the tooltip, and the table. */
  label: string;
  /** Any CSS color. Defaults to `--chart-1` to `--chart-5`, in order. */
  color?: string;
}

type BarChartLayout = "vertical" | "horizontal";

const PALETTE = [1, 2, 3, 4, 5].map((slot) => `var(--chart-${slot})`);

/** Height of the row of labels under the plot, included in the height of the chart. */
const X_AXIS = 28;
/** Thickest a bar gets, and the space between bars that touch, in pixels. */
const MAX_BAR = 24;
const GAP = 2;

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
    // A quarter of the chart, or of the screen when there are more rows than fit on it.
    const height = node.getBoundingClientRect().height || 1;
    const threshold = Math.min(0.25, (window.innerHeight * 0.25) / height);
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setState("drawing");
        observer.disconnect();
      },
      { threshold }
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

const round = (value: number) => Math.round(value * 100) / 100;

/** A rough width in pixels at 12px, to decide which labels fit. */
const textWidth = (text: string) =>
  Array.from(text).reduce((sum, char) => sum + (char.charCodeAt(0) > 0x2e7f ? 12 : 6.8), 0);

/** Numbers and dates as text; `formatX` takes it from there. */
const toText = (value: unknown) =>
  value instanceof Date ? value.toISOString() : String(value ?? "");

interface Bar {
  /** The two sides, along the categories. */
  side: number;
  thickness: number;
  /** The two ends, along the values. */
  base: number;
  tip: number;
  /** Round the corners at the tip. */
  rounded: boolean;
}

/** One bar as a path with square corners at the base, whichever way it points. */
function barPath({ side, thickness, base, tip, rounded }: Bar, vertical: boolean) {
  const at = (across: number, along: number) =>
    vertical ? `${round(across)} ${round(along)}` : `${round(along)} ${round(across)}`;
  const radius = rounded ? Math.min(4, thickness / 2, Math.abs(tip - base)) : 0;
  const shoulder = tip - Math.sign(tip - base) * radius;
  const far = side + thickness;
  return [
    `M${at(side, base)}L${at(side, shoulder)}`,
    `Q${at(side, tip)} ${at(side + radius, tip)}L${at(far - radius, tip)}`,
    `Q${at(far, tip)} ${at(far, shoulder)}L${at(far, base)}Z`,
  ].join("");
}

const enter = "motion-reduce:animate-[bar-chart-fade_0.4s_ease-out_both]";
const growUp = `animate-[bar-chart-grow_0.7s_cubic-bezier(0.22,1,0.36,1)_both] ${enter}`;
const growAcross = `animate-[bar-chart-extend_0.7s_cubic-bezier(0.22,1,0.36,1)_both] ${enter}`;
/** Entrances wait for the scroll position, and are skipped without scripting. */
const waiting =
  "group-data-[state=waiting]/bar-chart:[animation-play-state:paused] noscript:animate-none";

interface Layer extends BarChartSeries {
  color: string;
  visible: boolean;
  values: (number | null)[];
  /** Where the bar starts and ends in each category, or `null` without one. */
  spans: ({ from: number; to: number } | null)[];
}

interface ReadoutProps {
  /** The element the positions are relative to. */
  plot: HTMLElement | null;
  width: number;
  plotHeight: number;
  /** Space each category takes along its axis. */
  band: number;
  label: string;
  names: string[];
  layers: Layer[];
  vertical: boolean;
  stacked: boolean;
  /** Where the longest bar of a category ends, along the values. */
  toTip: (index: number) => number;
  /** Width of the numbers written past the end of a row. */
  writtenWidth: number;
  formatValue: (value: number) => string;
}

/**
 * The highlighted category and the tooltip, with the slider that moves them.
 * It keeps the position to itself: reading the chart does not redraw it.
 */
function Readout({
  plot,
  width,
  plotHeight,
  band,
  label,
  names,
  layers,
  vertical,
  stacked,
  toTip,
  writtenWidth,
  formatValue,
}: ReadoutProps) {
  const last = names.length - 1;
  // Columns usually run over time, so reading starts at the newest. Rows start at the top.
  const start = vertical ? last : 0;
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

  const readAt = (event: React.PointerEvent) => {
    if (!plot || width === 0) return;
    const box = plot.getBoundingClientRect();
    const offset = vertical ? event.clientX - box.left : event.clientY - box.top;
    setActive(Math.max(0, Math.min(last, Math.floor(offset / band))));
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const from = current ?? start;
    const page = Math.max(1, Math.round(names.length / 10));
    const up = vertical ? 1 : -1;
    const targets: Record<string, number> = {
      ArrowLeft: from - 1,
      ArrowRight: from + 1,
      ArrowUp: from + up,
      ArrowDown: from - up,
      PageUp: from + up * page,
      PageDown: from - up * page,
      Home: 0,
      End: last,
    };
    const target = targets[event.key];
    if (target === undefined && event.key !== "Escape") return;
    event.preventDefault();
    setActive(target === undefined ? null : Math.max(0, Math.min(last, target)));
  };

  const center = isReading ? (current + 0.5) * band : 0;
  // The tooltip sits beside the column, or past the end of the row, and never past the end of
  // the plot. Where the plot is narrow it may cover the numbers of the axis.
  const anchor = vertical ? center : isReading ? toTip(current) : 0;
  const clearance = vertical ? Math.min(band / 2, 36) + 8 : 12;
  const flips = anchor > width / 2;
  const across = flips
    ? `min(max(0px, ${round(anchor - clearance)}px - 100%), ${width}px - 100%)`
    : `min(${round(anchor + writtenWidth + clearance)}px, ${width}px - 100%)`;
  // Beside a row it slides from its own top to its own bottom, and never leaves the plot.
  const down = vertical
    ? "0px"
    : `calc(${round(center)}px - ${round((center / plotHeight) * 100)}%)`;
  const glide = "transition-transform duration-150 ease-out motion-reduce:transition-none";

  return (
    <>
      {isReading ? (
        <div
          aria-hidden="true"
          className={cn(
            // Over the marks, so that it tints the halo of a written value as well.
            "absolute rounded-md bg-foreground/6",
            vertical ? "inset-y-0 left-0" : "inset-x-0 top-0",
            glide
          )}
          style={
            vertical
              ? { width: band, transform: `translateX(${round(center - band / 2)}px)` }
              : { height: band, transform: `translateY(${round(center - band / 2)}px)` }
          }
        />
      ) : null}

      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-orientation={vertical ? "horizontal" : "vertical"}
        aria-valuemin={1}
        aria-valuemax={names.length}
        aria-valuenow={(current ?? start) + 1}
        aria-valuetext={
          isReading ? `${names[current]}: ${sentence}` : "Use the arrow keys to read the values"
        }
        className="-inset-x-1 -top-2 absolute bottom-0 touch-pan-y rounded-sm outline-none transition-[box-shadow] focus-visible:ring-[3px] focus-visible:ring-ring/50"
        onPointerDown={readAt}
        onPointerMove={readAt}
        onPointerLeave={(event) => {
          if (event.pointerType !== "touch") setActive(null);
        }}
        onKeyDown={onKeyDown}
        onFocus={(event) => {
          if (event.currentTarget.matches(":focus-visible")) setActive(current ?? start);
        }}
        onBlur={() => setActive(null)}
      />

      {isReading ? (
        <div
          aria-hidden="true"
          data-slot="bar-chart-tooltip"
          className={cn(
            "fade-in-0 pointer-events-none absolute top-0 left-0 z-10 w-max min-w-32 animate-in rounded-md border bg-popover px-3 py-2.5 text-popover-foreground shadow-md",
            glide
          )}
          style={{
            maxWidth: width + 48,
            transform: `translate(${across}, ${down})`,
          }}
        >
          <p className="mb-1.5 text-muted-foreground">{names[current]}</p>
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-1">
            {(stacked && vertical ? [...readings].reverse() : readings).map((item) => (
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

export interface BarChartProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** One row per category, in order. */
  data: readonly object[];
  /** Property of each row that names its category. */
  x: string;
  /** What to draw. The order decides the colors, and the stack from the baseline out. */
  series: readonly BarChartSeries[];
  /** Columns that grow up, or rows that grow to the right. */
  layout?: BarChartLayout;
  /** Put the series on top of each other instead of side by side. */
  stacked?: boolean;
  /** Write the value at the end of each bar, or the total at the end of each stack. */
  showValues?: boolean;
  /** Height in pixels, including the labels below but not the legend. Rows default to 36 each. */
  height?: number;
  /** Formats the values in the tooltip, at the bars, and in the table. */
  formatValue?: (value: number) => string;
  /** Formats the values on the axis. Defaults to `formatValue`, or to a short form such as 12K. */
  formatTick?: (value: number) => string;
  /** Formats the category names. Receives the value as text, and dates in ISO format. */
  formatX?: (value: string) => string;
  /** Show the legend. Defaults to charts with more than one series. */
  legend?: boolean;
  /** Draw the value axis: its lines behind the data, and its numbers. */
  grid?: boolean;
  /** About how many steps the value axis has. */
  yTicks?: number;
  /** Name of the chart for assistive tech, and the caption of the hidden table. */
  label?: string;
  /** Shown when there is nothing to draw. */
  empty?: React.ReactNode;
}

/**
 * Values by category as columns or rows, side by side or stacked, drawn as
 * plain SVG. Takes the same data, series, and formatters as `AreaChart`.
 *
 * Pointing anywhere in a category reads out all of its bars. The same works by
 * touch and with the arrow keys: the plot is a slider whose value is the
 * reading. The legend switches series on and off and highlights the one under
 * the pointer, so nothing depends on color alone, and a visually hidden table
 * holds the same numbers. Bars start at zero and grow from it once, when the
 * chart scrolls into view; under reduced motion they only fade in.
 *
 * Written values are ringed in the background color. On another surface, set
 * `--chart-surface`, e.g. `[--chart-surface:var(--card)]`.
 */
const BarChart = React.forwardRef<HTMLDivElement, BarChartProps>(
  (
    {
      className,
      data,
      x,
      series,
      layout = "vertical",
      stacked = false,
      showValues = false,
      height: heightProp,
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

    const [hidden, setHidden] = React.useState<ReadonlySet<string>>(new Set());
    const [highlighted, setHighlighted] = React.useState<string | null>(null);
    // Bars glide after a click in the legend, but must not lag behind a resize.
    const [gliding, setGliding] = React.useState(false);

    const [plot, setPlot] = React.useState<HTMLDivElement | null>(null);
    const stopGliding = React.useCallback(() => setGliding(false), []);
    const width = useWidth(plot, stopGliding);

    const vertical = layout === "vertical";
    const rows = data as readonly Record<string, unknown>[];
    const names = rows.map((row) => formatX(toText(row[x])));
    // Rows carry no labels below them once the value axis is off.
    const axisHeight = vertical || grid ? X_AXIS : 0;
    const height = heightProp ?? (vertical ? 260 : Math.max(1, rows.length) * 36 + axisHeight);
    const plotHeight = height - axisHeight;

    // Values above and below zero stack away from it on their own side.
    const above = rows.map(() => 0);
    const below = rows.map(() => 0);
    const layers = series.map((item, index): Layer => {
      const visible = !hidden.has(item.key);
      const values = rows.map((row) => {
        const value = row[item.key];
        return typeof value === "number" && Number.isFinite(value) ? value : null;
      });
      const spans = values.map((value, i) => {
        if (value === null) return null;
        if (!stacked) return { from: 0, to: value };
        const pile = value < 0 ? below : above;
        const from = pile[i] ?? 0;
        const to = from + (visible ? value : 0);
        pile[i] = to;
        return { from, to };
      });
      const color = item.color ?? PALETTE[index % PALETTE.length] ?? "currentColor";
      return { ...item, color, visible, values, spans };
    });

    const shown = layers.filter((layer) => layer.visible);
    const bounds = shown.flatMap((layer) => layer.spans.map((span) => span?.to ?? 0));
    const isEmpty = layers.every((layer) => layer.values.every((value) => value === null));
    const isWhole = shown.every((layer) => layer.values.every((value) => (value ?? 0) % 1 === 0));
    const fitting = vertical ? plotHeight / 24 : width > 0 ? width / 64 : yTicks;
    const ticks = niceTicks(
      Math.min(0, ...bounds),
      Math.max(0, ...bounds),
      Math.min(yTicks, Math.floor(fitting)),
      isWhole
    );
    const bottom = ticks[0] ?? 0;
    const top = ticks[ticks.length - 1] ?? 1;

    const isShort = Math.max(Math.abs(bottom), top) >= 10_000;
    const defaultTick = isShort ? shortNumber.format : fullNumber.format;
    const writeTick = formatTick ?? (formatValue === fullNumber.format ? defaultTick : formatValue);

    const band = (vertical ? width : plotHeight) / Math.max(1, rows.length);
    const lanes = stacked ? 1 : Math.max(1, shown.length);
    const thickness = Math.max(1, Math.min(MAX_BAR, (band * 0.72 - GAP * (lanes - 1)) / lanes));
    const group = thickness * lanes + GAP * (lanes - 1);

    // What is written at the bars: the totals of stacks, or every value.
    const written = stacked
      ? [above, below].flatMap((pile) => pile.map((value, i) => ({ value, i, lane: 0 })))
      : shown.flatMap((layer, lane) =>
          layer.values.map((value, i) => ({ value: value ?? 0, i, lane }))
        );
    const widest = (write: (value: number) => string) =>
      Math.max(0, ...written.map(({ value }) => (value === 0 ? 0 : textWidth(write(value)))));
    // Over columns a number may be no wider than its column's share. Shorten it or leave it out.
    const writeValue = !showValues
      ? undefined
      : !vertical
        ? formatValue
        : [formatValue, writeTick].find(
            (write) => widest(write) <= (lanes === 1 ? band - 4 : thickness + GAP)
          );
    const room = writeValue ? (vertical ? 18 : widest(writeValue) + 10) : 0;
    const roomBelow = bottom < 0 ? room : 0;
    const reach = (vertical ? plotHeight : width) - room - roomBelow;

    /** Position along the value axis, in pixels from the top or from the left. */
    const toV = (value: number) => {
      const share = ((value - bottom) / (top - bottom)) * reach;
      return vertical ? room + reach - share : roomBelow + share;
    };
    const zero = toV(0);

    const laneOf = (key: string) =>
      stacked
        ? 0
        : Math.max(
            0,
            shown.findIndex((layer) => layer.key === key)
          );
    const toSide = (i: number, lane: number) =>
      (i + 0.5) * band - group / 2 + lane * (thickness + GAP);

    const columns = names.map((_, i) =>
      layers.flatMap((layer) => {
        const span = layer.spans[i];
        if (!span) return [];
        const value = layer.values[i] ?? 0;
        const direction = Math.sign(toV(1) - zero) * (value < 0 ? -1 : 1);
        const outer = (value < 0 ? below : above)[i];
        // Touching segments are separated by a gap in the surface, not by a border.
        const base = toV(span.from) + (span.from === 0 ? 0 : direction * GAP);
        const length = (toV(span.to) - base) * direction;
        const isDrawn = layer.visible && value !== 0;
        return {
          key: layer.key,
          color: layer.color,
          isDrawn,
          path: barPath(
            {
              side: toSide(i, laneOf(layer.key)),
              thickness: layer.visible || stacked ? thickness : 0,
              base,
              tip: base + direction * (isDrawn ? Math.max(1, length) : 0),
              rounded: !stacked || span.to === outer,
            },
            vertical
          ),
        };
      })
    );

    // Label every n-th column, so that the labels never touch.
    const labelSpace = Math.max(...names.map(textWidth), 0) + 8;
    const every = vertical && band > 0 ? Math.max(1, Math.ceil(labelSpace / band)) : 1;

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

    return (
      <div
        ref={rootRef}
        data-slot="bar-chart"
        data-layout={layout}
        data-state={entrance}
        className={cn("group/bar-chart w-full min-w-0 text-xs", className)}
        {...props}
      >
        {legend && !isEmpty ? (
          <div
            role="group"
            aria-label="Series"
            data-slot="bar-chart-legend"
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
            data-slot="bar-chart-empty"
            className="grid place-items-center rounded-lg bg-muted/40 px-6 text-center text-muted-foreground text-sm"
            style={{ height: Math.max(height, 160) }}
          >
            {empty}
          </div>
        ) : (
          <div
            // Rows grow to the right in every language, so their names stay on the left.
            dir={vertical ? undefined : "ltr"}
            className={cn(
              "grid gap-x-3 pt-2",
              vertical && grid && "grid-cols-[auto_minmax(0,1fr)]",
              vertical && !grid && "grid-cols-[minmax(0,1fr)]",
              !vertical && "grid-cols-[fit-content(40%)_minmax(0,1fr)]"
            )}
          >
            {vertical && grid ? (
              <div
                aria-hidden="true"
                className="flex flex-col-reverse justify-between text-end text-muted-foreground tabular-nums"
                style={{ height: reach, marginTop: room }}
              >
                {ticks.map((tick) => (
                  <span key={tick} className="flex h-0 items-center justify-end">
                    {writeTick(tick)}
                  </span>
                ))}
              </div>
            ) : null}
            {vertical ? null : (
              <div
                aria-hidden="true"
                className="flex min-w-0 flex-col"
                style={{ height: plotHeight }}
              >
                {names.map((name, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: a name is its position on the axis
                  <span key={i} className="flex min-h-0 flex-1 items-center">
                    <span className="truncate">{name}</span>
                  </span>
                ))}
              </div>
            )}

            <div ref={setPlot} className="relative" style={{ height: plotHeight }}>
              <svg aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
                {ticks.map((tick) => {
                  if (!(grid || tick === 0) || (!vertical && width === 0)) return null;
                  const at = Math.round(toV(tick)) + 0.5;
                  return (
                    <line
                      key={tick}
                      x1={vertical ? 0 : at}
                      x2={vertical ? "100%" : at}
                      y1={vertical ? at : 0}
                      y2={vertical ? at : "100%"}
                      className={tick === 0 ? "stroke-foreground/25" : "stroke-border"}
                    />
                  );
                })}
              </svg>

              {width > 0 ? (
                <svg
                  aria-hidden="true"
                  width={width}
                  height={plotHeight}
                  className="absolute inset-0 overflow-visible"
                >
                  {columns.map((bars, i) => (
                    <g
                      // biome-ignore lint/suspicious/noArrayIndexKey: a column is its position on the axis
                      key={i}
                      className={cn(
                        "[transform-box:view-box]",
                        entrance !== "drawn" && [vertical ? growUp : growAcross, waiting]
                      )}
                      style={{
                        transformOrigin: vertical ? `0 ${round(zero)}px` : `${round(zero)}px 0`,
                        animationDelay: `${round((i / names.length) * 0.35)}s`,
                      }}
                    >
                      {bars.map((bar) => (
                        <path
                          key={bar.key}
                          d={bar.path}
                          fill={bar.color}
                          className={cn(
                            "duration-300 ease-out motion-reduce:transition-opacity",
                            gliding ? "transition-[d,opacity]" : "transition-opacity",
                            !bar.isDrawn && "opacity-0",
                            bar.isDrawn && spotlight && spotlight !== bar.key && "opacity-20"
                          )}
                        />
                      ))}
                    </g>
                  ))}
                  {writeValue ? (
                    <g
                      className={cn(
                        "fill-foreground font-medium tabular-nums",
                        // A halo in the surface color keeps the lines of the grid out of the digits.
                        grid &&
                          "stroke-4 stroke-[var(--chart-surface,var(--background))] [paint-order:stroke]",
                        entrance !== "drawn" && [
                          "animate-[bar-chart-fade_0.4s_ease-out_0.6s_both]",
                          waiting,
                        ]
                      )}
                    >
                      {written.map(({ value, i, lane }) => {
                        if (value === 0) return null;
                        const middle = toSide(i, lane) + thickness / 2;
                        const tip = toV(value);
                        const sign = value < 0 ? -1 : 1;
                        return (
                          <text
                            key={`${i}-${lane}-${sign}`}
                            x={round(vertical ? middle : tip + sign * 6)}
                            y={round(vertical ? tip - sign * 6 : middle)}
                            dy={vertical && sign > 0 ? undefined : vertical ? "0.7em" : "0.35em"}
                            textAnchor={vertical ? "middle" : sign > 0 ? "start" : "end"}
                          >
                            {writeValue(value)}
                          </text>
                        );
                      })}
                    </g>
                  ) : null}
                </svg>
              ) : null}

              <Readout
                plot={plot}
                width={width}
                plotHeight={plotHeight}
                band={band}
                label={label}
                names={names}
                layers={layers}
                vertical={vertical}
                stacked={stacked}
                toTip={(i) => Math.max(zero, ...shown.map((layer) => toV(layer.spans[i]?.to ?? 0)))}
                writtenWidth={vertical ? 0 : room}
                formatValue={formatValue}
              />
            </div>

            {axisHeight > 0 ? (
              <div
                aria-hidden="true"
                className={cn(
                  "relative text-muted-foreground tabular-nums",
                  (grid || !vertical) && "col-start-2"
                )}
                style={{ height: axisHeight }}
              >
                {width > 0
                  ? (vertical ? names : ticks.map(writeTick)).map((text, i) => {
                      if (vertical && i % every !== 0) return null;
                      const at = vertical ? (i + 0.5) * band : toV(ticks[i] ?? 0);
                      // Centered, but never past the end of the chart.
                      const limited = Math.min(at, width - textWidth(text) / 2);
                      return (
                        <span
                          // biome-ignore lint/suspicious/noArrayIndexKey: a label is its position on the axis
                          key={i}
                          className="absolute top-2.5 left-0 whitespace-nowrap"
                          style={{ transform: `translateX(calc(${round(limited)}px - 50%))` }}
                        >
                          {text}
                        </span>
                      );
                    })
                  : null}
              </div>
            ) : null}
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
BarChart.displayName = "BarChart";

export { BarChart };
