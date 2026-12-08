"use client";

import {
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";
import {
  type ChevronProps,
  type ClassNames,
  type DateRange,
  type DayButtonProps,
  DayPicker,
  type DayPickerProps,
  type RootProps,
  defaultDateLib,
} from "react-day-picker";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Carries the forwarded ref down to the root element DayPicker renders. */
const CalendarRefContext = React.createContext<React.ForwardedRef<HTMLDivElement>>(null);

function assignRef<T>(ref: React.Ref<T> | undefined, node: T | null) {
  if (typeof ref === "function") ref(node);
  else if (ref) ref.current = node;
}

function CalendarRoot({ rootRef, ...props }: RootProps) {
  const forwardedRef = React.useContext(CalendarRefContext);
  const ref = React.useCallback(
    (node: HTMLDivElement | null) => {
      assignRef(rootRef, node);
      assignRef(forwardedRef, node);
    },
    [rootRef, forwardedRef]
  );
  return <div ref={ref} data-slot="calendar" {...props} />;
}

const chevronIcons = {
  up: ArrowUp01Icon,
  down: ArrowDown01Icon,
  left: ArrowLeft01Icon,
  right: ArrowRight01Icon,
};

function CalendarChevron({ className, style, orientation = "left" }: ChevronProps) {
  return (
    <HugeiconsIcon
      icon={chevronIcons[orientation]}
      strokeWidth={2}
      aria-hidden="true"
      className={cn("size-4", className)}
      style={style}
    />
  );
}

/** Short month names keep both caption dropdowns inside a seven-cell-wide month. */
function formatShortMonth(month: Date, dateLib = defaultDateLib) {
  return dateLib.format(month, "LLL");
}

/**
 * The button inside each day cell. Exported so a custom `DayButton` can wrap
 * it, e.g. to add a price or a dot under the date. A plain function component
 * because DayPicker renders it without a ref; it focuses itself when DayPicker
 * moves the keyboard focus to its day.
 */
function CalendarDayButton({ className, day, modifiers, ...props }: DayButtonProps) {
  const ref = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  const isRangeMiddle = Boolean(modifiers.range_middle);
  const isCap = Boolean(modifiers.selected) && !isRangeMiddle;

  return (
    <button
      ref={ref}
      data-slot="calendar-day-button"
      data-day={day.isoDate}
      data-today={modifiers.today || undefined}
      data-outside={modifiers.outside || undefined}
      data-selected-single={(isCap && !modifiers.range_start && !modifiers.range_end) || undefined}
      data-range-start={modifiers.range_start || undefined}
      data-range-middle={isRangeMiddle || undefined}
      data-range-end={modifiers.range_end || undefined}
      className={cn(
        buttonVariants({ variant: "ghost" }),
        "relative aspect-square h-auto w-full min-w-(--cell-size) select-none p-0 font-normal tabular-nums leading-none focus-visible:z-10 active:translate-y-0 aria-disabled:opacity-50",
        modifiers.today && "bg-accent font-medium text-accent-foreground",
        isRangeMiddle && "bg-transparent text-accent-foreground hover:bg-primary/10",
        modifiers.outside && "text-muted-foreground",
        isCap &&
          "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
        className
      )}
      {...props}
    />
  );
}

function getClassNames(
  captionLayout: NonNullable<DayPickerProps["captionLayout"]>,
  interactive: boolean
): Partial<ClassNames> {
  const navButton = cn(
    buttonVariants({ variant: "ghost", size: "icon" }),
    "pointer-events-auto size-(--cell-size) select-none p-0 active:translate-y-0 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    "group-data-[nav-layout=around]/calendar:absolute group-data-[nav-layout=around]/calendar:top-0 group-data-[nav-layout=around]/calendar:z-10"
  );

  return {
    months: "relative flex flex-col gap-4 md:flex-row",
    month: "flex w-full flex-col gap-4 group-data-[nav-layout=around]/calendar:relative",
    nav: "pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between gap-1 rtl:[&_svg]:rotate-180",
    button_previous: cn(navButton, "group-data-[nav-layout=around]/calendar:start-0"),
    button_next: cn(navButton, "group-data-[nav-layout=around]/calendar:end-0"),
    month_caption:
      "flex h-(--cell-size) w-full items-center justify-center px-(--cell-size) duration-300 motion-reduce:duration-0 [&.calendar-enter]:animate-in [&.calendar-enter]:fade-in-0 [&.calendar-exit]:animate-out [&.calendar-exit]:fade-out-0",
    caption_label:
      captionLayout === "label"
        ? "select-none font-medium text-sm"
        : "flex h-8 select-none items-center gap-1 rounded-md ps-2 pe-1 font-medium text-sm [&>svg]:size-3.5 [&>svg]:text-muted-foreground",
    dropdowns:
      "flex h-(--cell-size) w-full items-center justify-center gap-1.5 font-medium text-sm",
    dropdown_root:
      "relative rounded-md border border-input shadow-xs has-[:focus-visible]:border-ring has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50 data-[disabled=true]:opacity-50",
    dropdown:
      "absolute inset-0 cursor-pointer bg-popover text-popover-foreground opacity-0 disabled:cursor-not-allowed",
    month_grid: "-my-1 w-full border-separate border-spacing-x-0 border-spacing-y-1",
    weekday: "select-none pb-1 font-normal text-[0.8rem] text-muted-foreground",
    weeks:
      "duration-300 motion-reduce:duration-0 [&.calendar-enter-before]:animate-in [&.calendar-enter-before]:slide-in-from-start [&.calendar-enter-after]:animate-in [&.calendar-enter-after]:slide-in-from-end [&.calendar-exit-before]:animate-out [&.calendar-exit-before]:slide-out-to-start [&.calendar-exit-after]:animate-out [&.calendar-exit-after]:slide-out-to-end",
    week_number_header: "w-(--cell-size) select-none",
    week_number:
      "w-(--cell-size) select-none font-normal text-[0.8rem] text-muted-foreground tabular-nums",
    day: "group/day relative h-(--cell-size) min-w-(--cell-size) select-none p-0 text-center text-sm first-of-type:rounded-s-md last-of-type:rounded-e-md",
    range_start: "rounded-s-md bg-accent",
    range_middle: "bg-accent",
    range_end: "rounded-e-md bg-accent",
    today: interactive ? "" : "rounded-md bg-accent font-medium text-accent-foreground",
    outside: "text-muted-foreground",
    disabled: "text-muted-foreground",
    hidden: "invisible",
    footer: "pt-3 text-muted-foreground text-sm",
    weeks_before_enter: "calendar-enter-before",
    weeks_before_exit: "calendar-exit-before",
    weeks_after_enter: "calendar-enter-after",
    weeks_after_exit: "calendar-exit-after",
    caption_before_enter: "calendar-enter",
    caption_after_enter: "calendar-enter",
    caption_before_exit: "calendar-exit",
    caption_after_exit: "calendar-exit",
  };
}

export type CalendarProps = DayPickerProps;

/**
 * A themed month grid built on react-day-picker. Every DayPicker prop is
 * forwarded: set `mode` to `single`, `multiple` or `range` and pair `selected`
 * with `onSelect`; without a `mode` it is a read-only display.
 *
 * The grid follows the WAI-ARIA date grid pattern: Arrow keys move by day and
 * week, Home/End by week, PageUp/PageDown by month (with Shift, by year), and
 * Enter or Space selects. Pass `dir="rtl"` to mirror the layout and the arrow
 * keys. Size the cells with the `--cell-size` CSS variable. Entries in
 * `classNames` are merged with the defaults rather than replacing them, and
 * `animate` is wired to the `tw-animate-css` slide and fade utilities.
 */
const Calendar = React.forwardRef<HTMLDivElement, CalendarProps>(
  (
    {
      className,
      classNames,
      components,
      formatters,
      showOutsideDays = true,
      captionLayout = "label",
      ...props
    },
    ref
  ) => {
    const interactive = props.mode !== undefined || props.onDayClick !== undefined;

    const mergedClassNames = React.useMemo(() => {
      const merged = getClassNames(captionLayout, interactive);
      for (const key of Object.keys(classNames ?? {}) as (keyof ClassNames)[]) {
        const custom = classNames?.[key];
        if (custom === undefined) continue;
        const isAnimationToken = key.endsWith("_enter") || key.endsWith("_exit");
        merged[key] = isAnimationToken ? custom : cn(merged[key], custom);
      }
      return merged;
    }, [captionLayout, classNames, interactive]);

    const mergedComponents = React.useMemo(
      () => ({
        Root: CalendarRoot,
        Chevron: CalendarChevron,
        DayButton: CalendarDayButton,
        ...components,
      }),
      [components]
    );

    const mergedFormatters = React.useMemo(
      () => ({ formatMonthDropdown: formatShortMonth, ...formatters }),
      [formatters]
    );

    return (
      <CalendarRefContext.Provider value={ref}>
        <DayPicker
          showOutsideDays={showOutsideDays}
          captionLayout={captionLayout}
          className={cn("group/calendar w-fit p-3 [--cell-size:--spacing(8)]", className)}
          classNames={mergedClassNames}
          components={mergedComponents}
          formatters={mergedFormatters}
          {...props}
        />
      </CalendarRefContext.Provider>
    );
  }
);
Calendar.displayName = "Calendar";

export { Calendar, CalendarDayButton, type DateRange };
