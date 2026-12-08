"use client";

import { type HTMLMotionProps, motion } from "motion/react";
import * as React from "react";

import { type ButtonProps, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ShimmerButtonProps
  extends Omit<HTMLMotionProps<"button">, "ref" | "children">,
    Pick<ButtonProps, "variant" | "size"> {
  /** Color of the sweeping shimmer. Falls back to the `--shimmer-color` CSS var. */
  shimmerColor?: string;
  /** Seconds for one shimmer sweep. */
  shimmerDuration?: number;
  children?: React.ReactNode;
}

/** Seconds the shimmer rests off the trailing edge before sweeping again. */
const SHIMMER_REST = 0.4;

/**
 * A button with a continuously sweeping shimmer, animated with Motion.
 *
 * Composes the base `Button`'s variants (its registry dependency), so installing
 * `@evaui/shimmer-button` also pulls in `@evaui/button` and, transitively,
 * `@evaui/utils`.
 */
const ShimmerButton = React.forwardRef<HTMLButtonElement, ShimmerButtonProps>(
  (
    {
      className,
      variant = "default",
      size = "default",
      shimmerColor,
      shimmerDuration = 2.5,
      children,
      style,
      ...props
    },
    ref
  ) => {
    const cssVars = shimmerColor
      ? ({ ...style, "--shimmer-color": shimmerColor } as React.CSSProperties)
      : style;

    // One cycle is the sweep followed by the rest. Both sit on a single
    // `transform` keyframe track (instead of `x` plus `repeatDelay`), which
    // lets Motion run the loop as a native, compositor-driven animation
    // rather than restyling the button from JavaScript on every frame.
    const cycle = shimmerDuration + SHIMMER_REST;

    return (
      <motion.button
        ref={ref}
        data-slot="shimmer-button"
        whileTap={{ scale: 0.97 }}
        className={cn(buttonVariants({ variant, size }), "relative overflow-hidden", className)}
        style={cssVars}
        {...props}
      >
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(115deg, transparent 20%, var(--shimmer-color, oklch(1 0 0 / 55%)) 50%, transparent 80%)",
          }}
          initial={{ transform: "translateX(-130%)" }}
          animate={{
            transform: ["translateX(-130%)", "translateX(130%)", "translateX(130%)"],
          }}
          transition={{
            duration: cycle,
            times: [0, shimmerDuration / cycle, 1],
            repeat: Number.POSITIVE_INFINITY,
            ease: "linear",
          }}
        />
        <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
      </motion.button>
    );
  }
);
ShimmerButton.displayName = "ShimmerButton";

export { ShimmerButton };
