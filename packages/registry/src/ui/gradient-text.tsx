import * as React from "react";

import { cn } from "@/lib/utils";

export interface GradientTextProps extends React.HTMLAttributes<HTMLElement> {
  /** Element to render. Use the heading level the page needs. */
  as?: "span" | "p" | "div" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  /** Two or more CSS colors. Defaults to the primary color and two warmer neighbors mixed from it. */
  colors?: readonly string[];
  /** Direction of the gradient in degrees, as in CSS: 90 runs left to right. */
  angle?: number;
  /** Seconds until the drift repeats. */
  duration?: number;
  /** Let the colors drift. When off, the gradient is fitted to the text instead, first color to last. */
  animate?: boolean;
  /** Hold the drift where it is. */
  paused?: boolean;
}

const DEFAULT_COLORS = [
  "var(--primary)",
  "color-mix(in oklab, var(--primary) 45%, oklch(0.66 0.23 5))",
  "color-mix(in oklab, var(--primary) 12%, oklch(0.69 0.19 45))",
];

/** Room each color gets along the gradient, in ems of the text. */
const SPREAD = 3.5;

/** Rounded, so the server and every browser print the same number. */
const em = (value: number) => `${Number(value.toFixed(3))}em`;

/**
 * Text filled with a gradient that drifts slowly through it.
 *
 * The colors are blended in OKLab, which keeps the midpoints vivid, and come
 * back to the first one, so the loop has no seam at any angle. The gradient is
 * sized in ems: a word and a sentence show the same amount of color, and it
 * runs through all lines of a block as one.
 *
 * Pure CSS on real text, so it works in server components and reads normally
 * in assistive tech. Every color has to stand out from the background, since
 * any letter can have any of them. Reduced motion keeps the gradient and stops
 * the drift; `paused` stops it for everyone.
 */
const GradientText = React.forwardRef<HTMLElement, GradientTextProps>(
  (
    {
      as: Comp = "span",
      className,
      style,
      colors = DEFAULT_COLORS,
      angle = 100,
      duration = 6,
      animate = true,
      paused = false,
      ...props
    },
    ref
  ) => {
    const length = colors.length * SPREAD;
    const stops = [...colors, colors[0]].map((color, i) => `${color} ${em(i * SPREAD)}`);

    // A tile that spans exactly one period along its longer axis repeats
    // without a seam, so moving it by its own size is a perfect loop.
    const radians = (angle * Math.PI) / 180;
    const across = Math.abs(Math.sin(radians));
    const down = Math.abs(Math.cos(radians));
    const sideways = across >= down;
    const tile = em(length / Math.max(across, down));

    return (
      <Comp
        ref={ref as React.Ref<never>}
        data-slot="gradient-text"
        className={cn(
          "bg-(image:--gradient-image) bg-clip-text text-transparent",
          // Room for descenders, which would be cut off at a tight line height.
          "-mb-[0.15em] pb-[0.15em]",
          animate && [
            "bg-(length:--gradient-tile) motion-reduce:animate-none",
            "animate-[gradient-text_var(--gradient-duration)_linear_infinite]",
          ],
          paused && "[animation-play-state:paused]",
          className
        )}
        style={
          {
            "--gradient-image": animate
              ? `repeating-linear-gradient(${angle}deg in oklab, ${stops.join(", ")})`
              : `linear-gradient(${angle}deg in oklab, ${colors.join(", ")})`,
            "--gradient-tile": sideways ? `${tile} 100%` : `100% ${tile}`,
            "--gradient-shift": sideways ? `${tile} 0` : `0 ${tile}`,
            "--gradient-duration": `${duration}s`,
            ...style,
          } as React.CSSProperties
        }
        {...props}
      />
    );
  }
);
GradientText.displayName = "GradientText";

export { GradientText };
