"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

type TextHighlightVariant = "marker" | "underline" | "box" | "circle" | "strike";

export interface TextHighlightProps extends React.HTMLAttributes<HTMLElement> {
  /** What is drawn around, under, or through the phrase. */
  variant?: TextHighlightVariant;
  /** Color of the ink. Any CSS color; the marker thins it so the text stays readable. */
  color?: string;
  /** Draw when the phrase scrolls into view, or as soon as it is on the page. */
  trigger?: "view" | "mount";
  /** Seconds before the pen starts. */
  delay?: number;
  /** Seconds the pen takes. */
  duration?: number;
  /** Width of the line: pixels, or any CSS length. By default it follows the size of the text. */
  strokeWidth?: number | string;
}

/** Line widths that suit each variant. The marker has a fixed height instead. */
const STROKES: Record<TextHighlightVariant, string> = {
  marker: "0.84em",
  underline: "0.09em",
  strike: "0.08em",
  box: "0.055em",
  circle: "0.055em",
};

type Point = readonly [x: number, y: number];

const round = (value: number) => Math.round(value * 100) / 100;

/** A smooth curve through all points (a Catmull-Rom spline written as Béziers). */
function curve(points: Point[]): string {
  const at = (i: number) => points[Math.min(points.length - 1, Math.max(0, i))] as Point;
  const start = at(0);
  let d = `M${round(start[0])} ${round(start[1])}`;
  for (let i = 0; i < points.length - 1; i++) {
    const [before, from, to, after] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const handles = [
      from[0] + (to[0] - before[0]) / 6,
      from[1] + (to[1] - before[1]) / 6,
      to[0] - (after[0] - from[0]) / 6,
      to[1] - (after[1] - from[1]) / 6,
      to[0],
      to[1],
    ];
    d += `C${handles.map(round).join(" ")}`;
  }
  return d;
}

/**
 * One loop of a pen, from the upper right over the top and around. It comes in
 * from above and leaves the same way, so the two ends cross instead of meeting.
 */
function circlePath(width: number, height: number, em: number): string {
  const radiusX = width / 2 + em * 0.3;
  const radiusY = height / 2 + em * 0.06;
  // The longer the phrase, the squarer the loop: an ellipse would cut its ends.
  const bend = 2 / (2 + Math.min(width / height, 6) * 0.22);
  const bow = (value: number) => Math.sign(value) * Math.abs(value) ** bend;
  const steps = 36;
  return curve(
    Array.from({ length: steps + 1 }, (_, i) => {
      const progress = i / steps;
      const angle = -0.85 - progress * Math.PI * 2.2;
      const lift =
        0.06 * Math.max(0, 1 - progress / 0.1) ** 2 + 0.12 * Math.max(0, progress / 0.1 - 9) ** 2;
      const wobble = em * 0.025 * Math.sin(angle * 2 + 0.6);
      return [
        width / 2 + bow(Math.cos(angle)) * (radiusX + wobble),
        height / 2 + bow(Math.sin(angle)) * (radiusY + wobble) - lift * em,
      ] as const;
    })
  );
}

/** Four strokes in one go: each side a little bowed, the last one running past the first. */
function boxPath(width: number, height: number, em: number): string {
  const [left, right] = [-0.2 * em, width + 0.2 * em];
  const [top, bottom] = [-0.02 * em, height + 0.02 * em];
  const [middleX, middleY] = [width / 2, height / 2];
  const corner = 0.14 * em;
  const points = (...values: number[]) => values.map(round).join(" ");
  return [
    `M${points(left - 0.12 * em, top + 0.03 * em)}`,
    `Q${points(middleX, top - 0.06 * em, right - corner, top + 0.01 * em)}`,
    `Q${points(right + 0.02 * em, top + 0.01 * em, right + 0.02 * em, top + corner)}`,
    `Q${points(right - 0.03 * em, middleY, right, bottom - corner)}`,
    `Q${points(right, bottom + 0.03 * em, right - corner, bottom + 0.02 * em)}`,
    `Q${points(middleX, bottom - 0.04 * em, left + corner, bottom + 0.01 * em)}`,
    `Q${points(left - 0.02 * em, bottom + 0.01 * em, left - 0.02 * em, bottom - corner)}`,
    `Q${points(left + 0.03 * em, middleY, left - 0.01 * em, top - 0.12 * em)}`,
  ].join("");
}

/** Draws the outline in pixels around the phrase as laid out, and again when it changes size. */
function useOutline(
  ref: React.RefObject<HTMLElement | null>,
  shape: ((width: number, height: number, em: number) => string) | null
) {
  const [outline, setOutline] = React.useState<{ d: string; x: number; y: number } | null>(null);
  React.useEffect(() => {
    const host = ref.current;
    const phrase = host?.firstElementChild as HTMLElement | null;
    if (!host || !phrase || !shape) return;
    const observer = new ResizeObserver(() => {
      const em = Number.parseFloat(getComputedStyle(host).fontSize);
      const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = phrase;
      setOutline({ d: shape(offsetWidth, offsetHeight, em), x: offsetLeft, y: offsetTop });
    });
    observer.observe(host);
    return () => observer.disconnect();
  }, [ref, shape]);
  return shape ? outline : null;
}

/** True from the first time half of the element is in view. */
function useSeen(ref: React.RefObject<Element | null>, enabled: boolean) {
  const [seen, setSeen] = React.useState(!enabled);
  React.useEffect(() => {
    const node = ref.current;
    if (!node || !enabled) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.intersectionRatio >= 0.5)) return;
        setSeen(true);
        observer.disconnect();
      },
      { threshold: 0.5 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, enabled]);
  return seen;
}

/** The first frame is held until the phrase is seen, and skipped when nothing can start it. */
const timing =
  "noscript:animate-none motion-reduce:animate-none data-[state=waiting]:[animation-play-state:paused]";

const sweep =
  "animate-[text-highlight-sweep_var(--highlight-duration)_cubic-bezier(0.6,0,0.2,1)_var(--highlight-delay)_both]";

const variantClasses: Record<TextHighlightVariant, string> = {
  // Square ends, slightly slanted, with a little more ink where the pen rests.
  marker: cn(
    timing,
    sweep,
    "-mx-[0.14em] box-decoration-clone bg-no-repeat px-[0.14em]",
    "[--highlight-ink:color-mix(in_oklab,var(--highlight-color)_30%,transparent)] [--highlight-pool:color-mix(in_oklab,var(--highlight-color)_38%,transparent)]",
    "bg-[linear-gradient(100deg,transparent_0.14em,var(--highlight-pool)_calc(0.14em+0.5px),var(--highlight-ink)_0.5em,var(--highlight-ink)_calc(100%-0.5em),var(--highlight-pool)_calc(100%-0.14em-0.5px),transparent_calc(100%-0.14em))]",
    "bg-[length:100%_var(--highlight-stroke)] bg-[position:0_calc(100%-0.08em)] rtl:bg-[position:100%_calc(100%-0.08em)]"
  ),
  underline: cn(
    timing,
    sweep,
    "bg-[linear-gradient(var(--highlight-color),var(--highlight-color))] bg-no-repeat",
    "bg-[length:100%_var(--highlight-stroke)] bg-[position:0_calc(100%-0.08em)] rtl:bg-[position:100%_calc(100%-0.08em)]"
  ),
  // A background paints behind the letters, and a strike belongs on top. So the
  // letters become a second background, cut out of the text color, below it.
  strike: cn(
    timing,
    sweep,
    "bg-[linear-gradient(var(--highlight-color),var(--highlight-color)),linear-gradient(currentColor,currentColor)] bg-no-repeat",
    "[-webkit-text-fill-color:transparent] [background-clip:border-box,text] forced-colors:[-webkit-text-fill-color:currentColor]",
    "bg-[length:100%_var(--highlight-stroke),100%_100%] bg-[position:0_calc(100%-0.48em),0_0] rtl:bg-[position:100%_calc(100%-0.48em),0_0]"
  ),
  box: "relative mx-[0.12em] inline-block",
  circle: "relative mx-[0.18em] inline-block",
};

/**
 * Draws attention to a phrase inside running text, the way a pen would:
 * highlighted, underlined, boxed, circled, or struck out.
 *
 * Marker, underline and strike are backgrounds of the text itself, so they
 * follow it across line breaks and start without JavaScript. Box and circle
 * are SVG lines drawn to the measured size of the phrase, which keeps the pen
 * even at any width; they hold the phrase together as one piece.
 *
 * It renders a `<mark>`, or an `<s>` for a strike, so the emphasis is in the
 * markup too. Until it is drawn, and wherever it cannot be, the text is just
 * text. Under reduced motion the finished drawing is there from the start.
 */
const TextHighlight = React.forwardRef<HTMLElement, TextHighlightProps>(
  (
    {
      className,
      style,
      children,
      variant = "marker",
      color = "var(--primary)",
      trigger = "view",
      delay = 0,
      duration = 0.8,
      strokeWidth = STROKES[variant],
      ...props
    },
    ref
  ) => {
    const hostRef = React.useRef<HTMLElement>(null);
    React.useImperativeHandle(ref, () => hostRef.current as HTMLElement);
    const seen = useSeen(hostRef, trigger === "view");
    const shape = variant === "circle" ? circlePath : variant === "box" ? boxPath : null;
    const outline = useOutline(hostRef, shape);

    const Comp = variant === "strike" ? "s" : "mark";
    const state = seen ? "drawn" : "waiting";

    return (
      <Comp
        ref={hostRef as React.Ref<never>}
        data-slot="text-highlight"
        data-variant={variant}
        data-state={state}
        className={cn(
          "bg-transparent text-inherit no-underline",
          variantClasses[variant],
          className
        )}
        style={
          {
            "--highlight-color": color,
            "--highlight-delay": `${delay}s`,
            "--highlight-duration": `${duration}s`,
            "--highlight-stroke":
              typeof strokeWidth === "number" ? `${strokeWidth}px` : strokeWidth,
            ...style,
          } as React.CSSProperties
        }
        {...props}
      >
        {shape ? <span>{children}</span> : children}
        {outline ? (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 size-full overflow-visible"
          >
            <path
              d={outline.d}
              transform={`translate(${outline.x} ${outline.y})`}
              pathLength={1}
              data-state={state}
              className={cn(
                "fill-none stroke-(--highlight-color) [stroke-dasharray:1_1.2] [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:var(--highlight-stroke)]",
                "animate-[text-highlight-draw_var(--highlight-duration)_cubic-bezier(0.6,0,0.3,1)_var(--highlight-delay)_both]",
                timing
              )}
            />
          </svg>
        ) : null}
      </Comp>
    );
  }
);
TextHighlight.displayName = "TextHighlight";

export { TextHighlight };
