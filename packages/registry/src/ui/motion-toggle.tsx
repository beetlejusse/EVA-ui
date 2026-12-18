"use client";

import { PauseIcon, PlayIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { cn } from "@/lib/utils";

export interface MotionToggleProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children" | "onChange"> {
  /** Whether the motion is stopped. */
  paused: boolean;
  /** Called with the new state when the button is pressed. */
  onPausedChange: (paused: boolean) => void;
  /** What it controls, as it reads after "Pause" or "Play". */
  label?: string;
}

/**
 * A small button that stops and restarts looping motion.
 *
 * Anything that moves on its own for more than five seconds beside other
 * content needs a way to stop it (WCAG 2.2.2), decoration included. Keep the
 * state yourself and hand `paused` to every animation the button covers. Its
 * name changes with the state ("Pause background", "Play background").
 *
 * Hidden under reduced motion, where the components in this library already
 * hold still and there is nothing to pause.
 */
const MotionToggle = React.forwardRef<HTMLButtonElement, MotionToggleProps>(
  (
    { className, paused, onPausedChange, label = "animation", type = "button", onClick, ...props },
    ref
  ) => (
    <button
      ref={ref}
      type={type}
      data-slot="motion-toggle"
      data-state={paused ? "paused" : "playing"}
      aria-label={`${paused ? "Play" : "Pause"} ${label}`}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) onPausedChange(!paused);
      }}
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background/70 text-muted-foreground outline-none backdrop-blur-sm transition-[color,background-color,box-shadow]",
        "hover:bg-accent hover:text-accent-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "disabled:pointer-events-none disabled:opacity-50 motion-reduce:hidden",
        "[&_svg:not([class*='size-'])]:size-3.5 [&_svg]:pointer-events-none",
        className
      )}
      {...props}
    >
      <HugeiconsIcon icon={paused ? PlayIcon : PauseIcon} strokeWidth={2} aria-hidden="true" />
    </button>
  )
);
MotionToggle.displayName = "MotionToggle";

export { MotionToggle };
