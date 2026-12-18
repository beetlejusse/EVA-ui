import * as React from "react";

import { cn } from "@/lib/utils";

export interface ProgressiveBlurProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Edge of the container that ends up blurred. `start` and `end` follow the reading direction. */
  side?: "top" | "bottom" | "start" | "end";
  /** Blur at the very edge, in pixels. */
  blur?: number;
  /** Number of layers. More is smoother and costs more to paint. */
  steps?: number;
}

// The angle points at the blurred edge.
const sideClasses = {
  top: "inset-x-0 top-0 h-24 [--blur-angle:0deg]",
  bottom: "inset-x-0 bottom-0 h-24 [--blur-angle:180deg]",
  start: "inset-y-0 start-0 w-24 [--blur-angle:270deg] rtl:[--blur-angle:90deg]",
  end: "inset-y-0 end-0 w-24 [--blur-angle:90deg] rtl:[--blur-angle:270deg]",
} as const;

/**
 * An edge where content goes smoothly from sharp to blurred, for the end of a
 * scroll area or the space under a sticky bar.
 *
 * Put it after the content, inside a `relative` container that does not
 * scroll itself. Set its reach with a height (or a width on the sides), and
 * add a faint `bg-linear-to-t from-background/70` when text sits on top. It
 * is decoration: it ignores the pointer and is hidden from assistive tech.
 * Avoid `opacity`, `filter`, or `mask` on it, or on an element between it and
 * the content, since each of those cuts the blur off from what lies behind.
 */
const ProgressiveBlur = React.forwardRef<HTMLDivElement, ProgressiveBlurProps>(
  ({ className, style, side = "bottom", blur = 24, steps = 6, ...props }, ref) => {
    const count = Math.max(1, Math.round(steps));
    // Radius where step `n` ends. It grows with the square, so it starts unnoticed.
    const radius = (n: number) => blur * (n / count) ** 2;

    return (
      <div
        ref={ref}
        aria-hidden="true"
        data-slot="progressive-blur"
        // Rounded like its container, because browsers do not clip a blurred
        // backdrop to the corners of an ancestor.
        className={cn(
          "pointer-events-none absolute rounded-[inherit]",
          sideClasses[side],
          className
        )}
        style={style}
        {...props}
      >
        {Array.from({ length: count }, (_, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: the layers are a fixed, derived list
            key={i}
            className="absolute inset-0 rounded-[inherit] backdrop-blur-(--blur-radius) [mask-image:linear-gradient(var(--blur-angle),transparent_var(--blur-from),black_var(--blur-to))]"
            style={
              {
                // Each layer blurs what the ones before it already blurred, and
                // blurs add up like sides of a right triangle: add the difference.
                "--blur-radius": `${Math.sqrt(radius(i + 1) ** 2 - radius(i) ** 2).toFixed(2)}px`,
                "--blur-from": `${((i / count) * 100).toFixed(2)}%`,
                "--blur-to": `${(((i + 1) / count) * 100).toFixed(2)}%`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    );
  }
);
ProgressiveBlur.displayName = "ProgressiveBlur";

export { ProgressiveBlur };
