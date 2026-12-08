"use client";

import { Calendar03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { buttonVariants } from "@/components/ui/button";
import { Calendar, type CalendarProps, type DateRange } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

function useControllableState<T>(
  prop: T | undefined,
  defaultProp: T,
  onChange?: (value: T) => void
) {
  const [state, setState] = React.useState(defaultProp);
  const controlled = prop !== undefined;
  const value = controlled ? prop : state;
  const setValue = React.useCallback(
    (next: T) => {
      if (!controlled) setState(next);
      onChange?.(next);
    },
    [controlled, onChange]
  );
  return [value, setValue] as const;
}

/** Restore a custom control when the form that owns it is reset. */
function useFormReset(
  controlRef: React.RefObject<{ form: HTMLFormElement | null } | null>,
  onReset: () => void
) {
  const callbackRef = React.useRef(onReset);
  React.useEffect(() => {
    callbackRef.current = onReset;
  });
  React.useEffect(() => {
    const form = controlRef.current?.form;
    if (!form) return;
    const handleReset = () => callbackRef.current();
    form.addEventListener("reset", handleReset);
    return () => form.removeEventListener("reset", handleReset);
  }, [controlRef]);
}

/** Keep a local ref to the trigger while still honoring the forwarded one. */
function useTriggerRef(forwardedRef: React.ForwardedRef<HTMLButtonElement>) {
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const setTriggerRef = React.useCallback(
    (node: HTMLButtonElement | null) => {
      triggerRef.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    },
    [forwardedRef]
  );
  return [triggerRef, setTriggerRef] as const;
}

/** Hydration-safe media query: false on the server, live in the browser. */
function useMediaQuery(query: string) {
  const subscribe = React.useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    [query]
  );
  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  );
}

const mediumDate = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });

function defaultFormatDate(date: Date) {
  return mediumDate.format(date);
}

/** `yyyy-mm-dd` from the local date parts, so the day never shifts with the time zone. */
function toISODate(date: Date) {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const triggerClassName = cn(
  buttonVariants({ variant: "outline" }),
  "w-full min-w-0 justify-start px-3 font-normal active:translate-y-0"
);

type PickerTriggerProps = Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "value" | "defaultValue" | "onChange" | "children" | "type"
>;

interface PickerBaseProps extends PickerTriggerProps {
  /** Trigger text while there is no value. Also names the calendar popover. */
  placeholder?: string;
  /** Turns a date into the trigger text. Defaults to a medium en-US date, e.g. "Dec 6, 2026". */
  formatDate?: (date: Date) => string;
  /** Field name. Renders a hidden input so the value submits with native forms. */
  name?: string;
  /** Alignment of the calendar against the trigger. */
  align?: "start" | "center" | "end";
}

/** Calendar props a `DatePicker` forwards: everything but the selection it owns. */
export type DatePickerCalendarProps = Omit<
  Extract<CalendarProps, { mode: "single"; required?: false }>,
  "mode" | "selected" | "onSelect" | "required"
>;

export interface DatePickerProps extends PickerBaseProps {
  /** The selected date (controlled). Pass `null` for no date. */
  value?: Date | null;
  /** The initially selected date (uncontrolled). */
  defaultValue?: Date | null;
  /** Called with the picked date, or `null` when it is cleared. */
  onValueChange?: (value: Date | null) => void;
  /** Props for the calendar, e.g. `disabled` days, `captionLayout` or `locale`. */
  calendarProps?: DatePickerCalendarProps;
}

/**
 * A button that opens a calendar in a popover to pick one date.
 *
 * The trigger reports `aria-haspopup="dialog"` and `aria-expanded`, and its
 * text is the formatted value. Opening moves focus to the selected day (or
 * today); the grid is navigated with the arrow keys, picking a day closes the
 * popover and returns focus to the trigger, and picking the selected day
 * again clears it. With `name`, the value submits as `yyyy-mm-dd`.
 */
const DatePicker = React.forwardRef<HTMLButtonElement, DatePickerProps>(
  (
    {
      value: valueProp,
      defaultValue,
      onValueChange,
      placeholder = "Pick a date",
      formatDate = defaultFormatDate,
      name,
      form,
      disabled,
      calendarProps,
      align = "start",
      className,
      ...props
    },
    forwardedRef
  ) => {
    const [value, setValue] = useControllableState<Date | null>(
      valueProp,
      defaultValue ?? null,
      onValueChange
    );
    const [open, setOpen] = React.useState(false);
    const [triggerRef, setTriggerRef] = useTriggerRef(forwardedRef);

    const initialValue = React.useRef(value);
    useFormReset(triggerRef, () => setValue(initialValue.current));

    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            ref={setTriggerRef}
            type="button"
            data-slot="date-picker"
            data-empty={value ? undefined : ""}
            disabled={disabled}
            form={form}
            className={cn(triggerClassName, className)}
            {...props}
          >
            <HugeiconsIcon
              icon={Calendar03Icon}
              strokeWidth={2}
              aria-hidden="true"
              className="text-muted-foreground"
            />
            <span className={cn("truncate", !value && "text-muted-foreground")}>
              {value ? formatDate(value) : placeholder}
            </span>
            {name === undefined ? null : (
              <input
                type="hidden"
                name={name}
                value={value ? toISODate(value) : ""}
                form={form}
                disabled={disabled}
              />
            )}
          </button>
        </PopoverTrigger>
        <PopoverContent align={align} aria-label={placeholder} className="w-auto p-0">
          <Calendar
            autoFocus
            defaultMonth={value ?? undefined}
            {...calendarProps}
            mode="single"
            selected={value ?? undefined}
            onSelect={(date) => {
              setValue(date ?? null);
              if (date) setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
    );
  }
);
DatePicker.displayName = "DatePicker";

/** Calendar props a `DateRangePicker` forwards: everything but the selection it owns. */
export type DateRangePickerCalendarProps = Omit<
  Extract<CalendarProps, { mode: "range"; required?: false }>,
  "mode" | "selected" | "onSelect" | "required"
>;

export interface DateRangePickerProps extends PickerBaseProps {
  /** The selected range (controlled). Pass `null` for no range. */
  value?: DateRange | null;
  /** The initially selected range (uncontrolled). */
  defaultValue?: DateRange | null;
  /** Called once both ends are chosen, or with `null` when the range is cleared. */
  onValueChange?: (value: DateRange | null) => void;
  /** Props for the calendar, e.g. `disabled` days, `min`, `max` or `numberOfMonths`. */
  calendarProps?: DateRangePickerCalendarProps;
}

/**
 * A button that opens a calendar in a popover to pick a start and an end date.
 *
 * The first pick starts a new range and the second completes it: only then
 * does the value change and the popover close, so closing early keeps the
 * previous range. Two months are shown on screens 768px and wider. Keyboard
 * and ARIA behavior match `DatePicker`. With `name`, the value submits as an
 * ISO 8601 interval, `yyyy-mm-dd/yyyy-mm-dd`.
 */
const DateRangePicker = React.forwardRef<HTMLButtonElement, DateRangePickerProps>(
  (
    {
      value: valueProp,
      defaultValue,
      onValueChange,
      placeholder = "Pick a date range",
      formatDate = defaultFormatDate,
      name,
      form,
      disabled,
      calendarProps,
      align = "start",
      className,
      ...props
    },
    forwardedRef
  ) => {
    const [value, setValue] = useControllableState<DateRange | null>(
      valueProp,
      defaultValue ?? null,
      onValueChange
    );
    const [draft, setDraft] = React.useState<DateRange>();
    const [open, setOpen] = React.useState(false);
    const [triggerRef, setTriggerRef] = useTriggerRef(forwardedRef);
    const isWide = useMediaQuery("(min-width: 768px)");

    const initialValue = React.useRef(value);
    useFormReset(triggerRef, () => {
      setDraft(undefined);
      setValue(initialValue.current);
    });

    const selected = draft ?? value ?? undefined;
    const from = value?.from;
    const to = value?.to;
    const text = from
      ? [formatDate(from), to ? formatDate(to) : ""].join(" – ").trimEnd()
      : placeholder;
    const isoValue = from ? [toISODate(from), to ? toISODate(to) : ""].join("/") : "";

    return (
      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          setDraft(undefined);
        }}
      >
        <PopoverTrigger asChild>
          <button
            ref={setTriggerRef}
            type="button"
            data-slot="date-range-picker"
            data-empty={from ? undefined : ""}
            disabled={disabled}
            form={form}
            className={cn(triggerClassName, className)}
            {...props}
          >
            <HugeiconsIcon
              icon={Calendar03Icon}
              strokeWidth={2}
              aria-hidden="true"
              className="text-muted-foreground"
            />
            <span className={cn("truncate", !from && "text-muted-foreground")}>{text}</span>
            {name === undefined ? null : (
              <input type="hidden" name={name} value={isoValue} form={form} disabled={disabled} />
            )}
          </button>
        </PopoverTrigger>
        <PopoverContent align={align} aria-label={placeholder} className="w-auto p-0">
          <Calendar
            autoFocus
            resetOnSelect
            numberOfMonths={isWide ? 2 : 1}
            defaultMonth={selected?.from}
            {...calendarProps}
            mode="range"
            selected={selected}
            onSelect={(range) => {
              if (!range?.from) {
                setDraft(undefined);
                setValue(null);
              } else if (!range.to) {
                setDraft(range);
              } else {
                setDraft(undefined);
                setValue(range);
                setOpen(false);
              }
            }}
          />
        </PopoverContent>
      </Popover>
    );
  }
);
DateRangePicker.displayName = "DateRangePicker";

export { DatePicker, DateRangePicker, type DateRange };
