import * as React from "react";

import { cn } from "@/lib/utils";

export interface TextShimmerProps extends React.HTMLAttributes<HTMLElement> {
  /** Element to render. */
  as?: "span" | "p" | "div" | "h1" | "h2" | "h3" | "h4";
  /** Seconds for the light to cross the text once. */
  duration?: number;
  /** Half the width of the light, as a share of the text. */
  spread?: string;
  /** Color of the light. The text itself keeps its muted color. */
  highlight?: string;
  /** Hold the light still. */
  paused?: boolean;
}

/**
 * Muted text with a band of light passing over it: the "still working" state
 * of a label, such as "Thinking..." in a chat.
 *
 * Pure CSS on real text, so it works in server components and reads normally
 * in assistive tech. It only looks alive: when the state matters, announce it
 * with a live region. The light stays off under reduced motion.
 */
const TextShimmer = React.forwardRef<HTMLElement, TextShimmerProps>(
  (
    {
      as: Comp = "span",
      className,
      style,
      duration = 2,
      spread = "18%",
      highlight = "var(--foreground)",
      paused = false,
      ...props
    },
    ref
  ) => (
    <Comp
      ref={ref as React.Ref<never>}
      data-slot="text-shimmer"
      className={cn(
        "inline-block bg-clip-text text-transparent",
        "[--shimmer-base:color-mix(in_oklab,var(--muted-foreground)_75%,transparent)]",
        "bg-[linear-gradient(100deg,transparent_calc(50%-var(--shimmer-spread)),var(--shimmer-highlight)_50%,transparent_calc(50%+var(--shimmer-spread))),linear-gradient(var(--shimmer-base),var(--shimmer-base))]",
        "bg-[position:150%_0,0_0] bg-[length:200%_100%,auto] bg-no-repeat",
        "animate-[text-shimmer_var(--shimmer-duration)_linear_infinite] motion-reduce:animate-none",
        paused && "[animation-play-state:paused]",
        className
      )}
      style={
        {
          "--shimmer-duration": `${duration}s`,
          "--shimmer-spread": spread,
          "--shimmer-highlight": highlight,
          ...style,
        } as React.CSSProperties
      }
      {...props}
    />
  )
);
TextShimmer.displayName = "TextShimmer";

export { TextShimmer };
