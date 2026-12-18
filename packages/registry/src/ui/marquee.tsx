import * as React from "react";

import { cn } from "@/lib/utils";

export interface MarqueeProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Seconds for the content to travel its own length once. */
  duration?: number;
  /** Space between items, and between the looped copies (any CSS length). */
  gap?: string;
  /** Scroll the other way: left-to-right, or top-to-bottom when vertical. */
  reverse?: boolean;
  /** Scroll along the vertical axis. Give the marquee a height. */
  vertical?: boolean;
  /** Pause while the pointer is over the marquee or focus is inside it. */
  pauseOnHover?: boolean;
  /** Stop where it is. Wire it to a pause control such as `MotionToggle`. */
  paused?: boolean;
  /** Dissolve the leading and trailing edges instead of hard-cutting. */
  fade?: boolean;
  /** Rendered after every item, e.g. a dot, a star, or a slash. */
  separator?: React.ReactNode;
  /** Copies of the content laid end to end. Raise it when short content leaves a gap. */
  repeat?: number;
}

/**
 * An infinite, seamlessly looping scroller for text, logos, or cards.
 *
 * The content is rendered `repeat` times; every copy slides by exactly its own
 * length (trailing gap included), so the loop point is invisible whatever the
 * content measures. Pure CSS: it works in server components, animates off the
 * main thread, and stands still for users who prefer reduced motion.
 *
 * Needs the `marquee` / `marquee-vertical` keyframes, which the registry item
 * adds to your global CSS on install.
 */
const Marquee = React.forwardRef<HTMLDivElement, MarqueeProps>(
  (
    {
      className,
      style,
      children,
      duration = 40,
      gap = "2rem",
      reverse = false,
      vertical = false,
      pauseOnHover = false,
      paused = false,
      fade = true,
      separator,
      repeat = 4,
      ...props
    },
    ref
  ) => {
    const items = separator
      ? React.Children.map(children, (child) => (
          <>
            {child}
            {separator}
          </>
        ))
      : children;

    // Identical copies laid end to end. All but the first only exist to fill
    // the loop, so they are hidden from assistive tech.
    const copies = Array.from({ length: repeat }, (_, copy) => copy);

    // The group is named so an ancestor's own `group` can't pause the marquee.
    return (
      <div
        ref={ref}
        data-slot="marquee"
        className={cn(
          "group/marquee flex overflow-hidden",
          vertical && "flex-col",
          fade &&
            (vertical
              ? "[mask-image:linear-gradient(to_bottom,transparent,black_8%,black_92%,transparent)]"
              : "[mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"),
          className
        )}
        style={
          {
            "--marquee-duration": `${duration}s`,
            "--marquee-gap": gap,
            ...style,
          } as React.CSSProperties
        }
        {...props}
      >
        {copies.map((copy) => (
          <div
            key={copy}
            aria-hidden={copy > 0 ? true : undefined}
            className={cn(
              "flex shrink-0 gap-[var(--marquee-gap)] motion-reduce:animate-none",
              vertical
                ? "animate-[marquee-vertical_var(--marquee-duration)_linear_infinite] flex-col pb-[var(--marquee-gap)]"
                : "animate-[marquee_var(--marquee-duration)_linear_infinite] items-center pr-[var(--marquee-gap)]",
              reverse && "[animation-direction:reverse]",
              paused && "[animation-play-state:paused]",
              pauseOnHover &&
                "group-focus-within/marquee:[animation-play-state:paused] group-hover/marquee:[animation-play-state:paused]"
            )}
          >
            {items}
          </div>
        ))}
      </div>
    );
  }
);
Marquee.displayName = "Marquee";

export { Marquee };
