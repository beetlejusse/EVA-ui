import { type VariantProps, cva } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils";

export interface TimelineProps extends React.OlHTMLAttributes<HTMLOListElement> {
  /** Direction the events flow in. Horizontal items share the width equally. */
  orientation?: "vertical" | "horizontal";
}

/**
 * A chronological list of events or steps.
 *
 * Pure markup: an ordered list (`<ol>`) of `TimelineItem`s, so the order and
 * the number of entries reach assistive tech without any ARIA. Indicators and
 * connectors are decorative and hidden from screen readers, so state such as
 * "completed" has to be in the text (visually hidden is fine); mark the
 * current step with `aria-current="step"` on its item. The layout uses
 * logical properties and mirrors in RTL.
 */
const Timeline = React.forwardRef<HTMLOListElement, TimelineProps>(
  ({ className, orientation = "vertical", ...props }, ref) => (
    <ol
      ref={ref}
      // biome-ignore lint/a11y/noRedundantRoles: Safari drops list semantics from lists styled with `list-style: none`; the explicit role restores them.
      role="list"
      data-slot="timeline"
      data-orientation={orientation}
      className={cn(
        "group/timeline flex min-w-0 list-none flex-col data-[orientation=horizontal]:flex-row",
        className
      )}
      {...props}
    />
  )
);
Timeline.displayName = "Timeline";

/**
 * One entry: a `TimelineIndicator`, a `TimelineConnector` to the next entry,
 * and a `TimelineContent`. Lays the three out on a small grid, with the
 * indicator and connector in a rail beside (or above) the content.
 */
const TimelineItem = React.forwardRef<HTMLLIElement, React.LiHTMLAttributes<HTMLLIElement>>(
  ({ className, ...props }, ref) => (
    <li
      ref={ref}
      data-slot="timeline-item"
      className={cn(
        "group/timeline-item relative grid min-w-0 grid-cols-[minmax(1.5rem,auto)_minmax(0,1fr)] grid-rows-[minmax(1.5rem,auto)_1fr] gap-x-3",
        "group-data-[orientation=horizontal]/timeline:flex-1 group-data-[orientation=horizontal]/timeline:grid-cols-[auto_minmax(0,1fr)] group-data-[orientation=horizontal]/timeline:grid-rows-[minmax(1.5rem,auto)_auto] group-data-[orientation=horizontal]/timeline:gap-x-0",
        className
      )}
      {...props}
    />
  )
);
TimelineItem.displayName = "TimelineItem";

const timelineIndicatorVariants = cva(
  "col-start-1 row-start-1 flex size-6 shrink-0 items-center justify-center place-self-center rounded-full border empty:size-3 group-data-[orientation=horizontal]/timeline:justify-self-start [&_svg:not([class*='size-'])]:size-3.5 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "border-border bg-muted text-muted-foreground empty:border-transparent empty:bg-muted-foreground/50",
        primary: "border-transparent bg-primary text-primary-foreground",
        success:
          "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 empty:border-transparent empty:bg-emerald-500 dark:text-emerald-400",
        warning:
          "border-amber-500/30 bg-amber-500/10 text-amber-700 empty:border-transparent empty:bg-amber-500 dark:text-amber-400",
        destructive:
          "border-destructive/25 bg-destructive/10 text-destructive empty:border-transparent empty:bg-destructive",
        outline:
          "border-border bg-background text-muted-foreground empty:border-2 empty:border-muted-foreground/50",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface TimelineIndicatorProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof timelineIndicatorVariants> {}

/**
 * The marker of an entry. Empty, it is a small dot; with an icon inside, it
 * grows into a badge around the icon. Decorative (`aria-hidden`): the meaning
 * of its color or icon must also be in the text of the entry.
 */
const TimelineIndicator = React.forwardRef<HTMLSpanElement, TimelineIndicatorProps>(
  ({ className, variant, ...props }, ref) => (
    <span
      ref={ref}
      aria-hidden="true"
      data-slot="timeline-indicator"
      className={cn(timelineIndicatorVariants({ variant }), className)}
      {...props}
    />
  )
);
TimelineIndicator.displayName = "TimelineIndicator";

/**
 * The line from one indicator to the next. Hidden on the last item with CSS,
 * so every item can render one. Recolor it (e.g. `bg-primary`) to show that
 * the step it leads to has been reached.
 */
const TimelineConnector = React.forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      aria-hidden="true"
      data-slot="timeline-connector"
      className={cn(
        "col-start-1 row-start-2 w-px justify-self-center bg-border group-last/timeline-item:hidden",
        "group-data-[orientation=horizontal]/timeline:col-start-2 group-data-[orientation=horizontal]/timeline:row-start-1 group-data-[orientation=horizontal]/timeline:h-px group-data-[orientation=horizontal]/timeline:w-full group-data-[orientation=horizontal]/timeline:self-center",
        className
      )}
      {...props}
    />
  )
);
TimelineConnector.displayName = "TimelineConnector";

/** The text of an entry: title, time, description, or anything else. */
const TimelineContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="timeline-content"
      className={cn(
        "col-start-2 row-start-1 row-end-3 flex min-w-0 flex-col gap-0.5 pb-6 group-last/timeline-item:pb-0",
        "group-data-[orientation=horizontal]/timeline:col-start-1 group-data-[orientation=horizontal]/timeline:col-end-3 group-data-[orientation=horizontal]/timeline:row-start-2 group-data-[orientation=horizontal]/timeline:pe-4 group-data-[orientation=horizontal]/timeline:pt-2 group-data-[orientation=horizontal]/timeline:pb-0",
        className
      )}
      {...props}
    />
  )
);
TimelineContent.displayName = "TimelineContent";

const TimelineTitle = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="timeline-title"
      className={cn("font-medium text-sm leading-6", className)}
      {...props}
    />
  )
);
TimelineTitle.displayName = "TimelineTitle";

const TimelineDescription = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="timeline-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  )
);
TimelineDescription.displayName = "TimelineDescription";

/**
 * When the entry happened, as a native `<time>`. Pass a machine-readable
 * `dateTime` alongside the human-readable text.
 */
const TimelineTime = React.forwardRef<HTMLTimeElement, React.TimeHTMLAttributes<HTMLTimeElement>>(
  ({ className, ...props }, ref) => (
    <time
      ref={ref}
      data-slot="timeline-time"
      className={cn("text-muted-foreground text-xs", className)}
      {...props}
    />
  )
);
TimelineTime.displayName = "TimelineTime";

export {
  Timeline,
  TimelineConnector,
  TimelineContent,
  TimelineDescription,
  TimelineIndicator,
  TimelineItem,
  TimelineTime,
  TimelineTitle,
  timelineIndicatorVariants,
};
