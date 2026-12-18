import * as React from "react";

import { cn } from "@/lib/utils";

/** Items past `max` that stay in the page long enough to leave gracefully. */
const LEAVING = 3;

export interface AnimatedListProps extends React.HTMLAttributes<HTMLUListElement> {
  /** The items. Give each a stable `key`: a new key is a new arrival. */
  children: React.ReactNode;
  /** Where new items appear. From the top, the first child is the newest; from the bottom, the last. */
  from?: "top" | "bottom";
  /** How many items to show. Older ones fade out at the other end. */
  max?: number;
  /** Space between items. Any CSS length. */
  gap?: string;
  /** Seconds an item takes to arrive or leave. */
  duration?: number;
}

/**
 * A live feed: new items slide in at one end and push the rest along, and the
 * oldest fade out at the other.
 *
 * Add an item to the children and it animates; there is nothing to call. The
 * items present at first do not. All of it is CSS (`@starting-style` and a
 * grid row that opens), so older browsers simply show the new item. Under
 * reduced motion items fade in place.
 *
 * It announces nothing by itself. When arrivals matter, pass
 * `aria-live="polite"`, and only for feeds slow enough to listen to.
 */
const AnimatedList = React.forwardRef<HTMLUListElement, AnimatedListProps>(
  (
    {
      className,
      style,
      children,
      from = "top",
      max = Number.POSITIVE_INFINITY,
      gap = "0.75rem",
      duration = 0.5,
      ...props
    },
    ref
  ) => {
    const items = React.Children.toArray(children);
    const top = from === "top";
    /** 0 for the newest item. */
    const age = (index: number) => (top ? index : items.length - 1 - index);

    return (
      <ul
        ref={ref}
        data-slot="animated-list"
        className={cn(
          "flex flex-col",
          // Switches entrances on just after the first paint.
          "animate-[animated-list-ready_1ms_forwards]",
          // Takes back the gap that comes with the outermost item.
          top
            ? "after:mt-[calc(var(--animated-list-gap)*-1)] after:content-['']"
            : "before:mb-[calc(var(--animated-list-gap)*-1)] before:content-['']",
          className
        )}
        style={
          {
            "--animated-list-gap": gap,
            "--animated-list-duration": `${duration}s`,
            ...style,
          } as React.CSSProperties
        }
        {...props}
      >
        {items.map((child, index) => {
          if (age(index) >= max + LEAVING) return null;
          const leaving = age(index) >= max;
          return (
            <li
              key={React.isValidElement(child) ? child.key : index}
              data-slot="animated-list-item"
              data-state={leaving ? "leaving" : "shown"}
              inert={leaving}
              className={cn(
                "grid min-w-0 transition-[grid-template-rows,opacity] duration-(--animated-list-duration) ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-opacity",
                leaving
                  ? "grid-rows-[0fr] opacity-0"
                  : "grid-rows-[1fr] starting:grid-rows-[var(--animated-list-rows,1fr)] starting:opacity-[var(--animated-list-opacity,1)]"
              )}
            >
              <div
                className={cn(
                  "flex min-h-0 min-w-0 flex-col",
                  // Clipped only while the row is opening or closing, so
                  // shadows and focus rings are whole the rest of the time.
                  leaving
                    ? "overflow-clip"
                    : "transition-[overflow] transition-discrete duration-(--animated-list-duration) [transition-timing-function:step-end] motion-reduce:transition-none starting:overflow-clip",
                  // The item follows the edge of the list it passes through.
                  top === leaving ? "justify-start" : "justify-end"
                )}
              >
                <div
                  className={cn(
                    "shrink-0",
                    top ? "pb-(--animated-list-gap)" : "pt-(--animated-list-gap)"
                  )}
                >
                  {child}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    );
  }
);
AnimatedList.displayName = "AnimatedList";

export { AnimatedList };
