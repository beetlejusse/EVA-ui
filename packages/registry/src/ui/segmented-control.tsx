"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

type SegmentedControlSize = "sm" | "default" | "lg";

interface SegmentedControlContextValue {
  name: string;
  form: string | undefined;
  value: string | undefined;
  size: SegmentedControlSize;
  disabled: boolean;
  fullWidth: boolean;
  select: (value: string) => void;
  watch: (item: HTMLElement) => () => void;
}

const SegmentedControlContext = React.createContext<SegmentedControlContextValue | null>(null);

export interface SegmentedControlProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** Value of the selected item, when you control it. */
  value?: string;
  /** Value of the item selected at first, when you do not. */
  defaultValue?: string;
  /** Called with the value of the item a person picks. */
  onValueChange?: (value: string) => void;
  /** Submits the value with the surrounding form under this name. */
  name?: string;
  /** Height and type size of the control. */
  size?: SegmentedControlSize;
  /** Dim the control and ignore input. */
  disabled?: boolean;
  /** Fill the container with items of equal width. */
  fullWidth?: boolean;
}

/**
 * Pick one of a few options, with a thumb that glides to the choice.
 *
 * The items are native radio buttons: Tab reaches the selected one, the arrow
 * keys move the selection (mirrored in RTL), and `name` submits it with a
 * form, which can also reset it. Name the group with `aria-label` or
 * `aria-labelledby`.
 *
 * The thumb is measured, so it fits labels of any length and follows resizing
 * and late fonts without animating. Before JavaScript runs, the selected item
 * draws the same surface itself. Under reduced motion the thumb jumps.
 */
const SegmentedControl = React.forwardRef<HTMLDivElement, SegmentedControlProps>(
  (
    {
      className,
      children,
      value: valueProp,
      defaultValue,
      onValueChange,
      name,
      size = "default",
      disabled = false,
      fullWidth = false,
      ...props
    },
    ref
  ) => {
    const rootRef = React.useRef<HTMLDivElement>(null);
    const thumbRef = React.useRef<HTMLSpanElement>(null);
    React.useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);

    const id = React.useId();
    const [inner, setInner] = React.useState(defaultValue);
    const value = valueProp === undefined ? inner : valueProp;

    const select = React.useCallback(
      (next: string) => {
        setInner(next);
        onValueChange?.(next);
      },
      [onValueChange]
    );

    const place = React.useCallback((glide: boolean) => {
      const root = rootRef.current;
      const thumb = thumbRef.current;
      if (!root || !thumb) return;
      const item = root.querySelector<HTMLElement>("[data-state=checked]");
      if (!item) {
        delete root.dataset.ready;
        return;
      }
      // The first placement, and any that only follows the layout, must not
      // glide: commit it before transitions come back.
      const jump = !glide || root.dataset.ready === undefined;
      if (jump) thumb.style.transition = "none";
      thumb.style.width = `${item.offsetWidth}px`;
      thumb.style.translate = `${item.offsetLeft}px`;
      if (jump) {
        thumb.getBoundingClientRect();
        thumb.style.transition = "";
      }
      root.dataset.ready = "";
    }, []);

    // After every render: the value, the size, or the labels may have changed.
    React.useLayoutEffect(() => place(true));

    const observer = React.useRef<ResizeObserver | null>(null);
    const watch = React.useCallback(
      (item: HTMLElement) => {
        observer.current ??= new ResizeObserver(() => place(false));
        const current = observer.current;
        current.observe(item);
        return () => current.unobserve(item);
      },
      [place]
    );

    // A form resets its radios by itself; the thumb has to hear about it.
    React.useEffect(() => {
      const form = rootRef.current?.querySelector("input")?.form;
      if (!form) return;
      const onReset = () => setInner(defaultValue);
      form.addEventListener("reset", onReset);
      return () => form.removeEventListener("reset", onReset);
    }, [defaultValue]);

    const context = React.useMemo<SegmentedControlContextValue>(
      () => ({
        // Radios need a shared name to work as a group. One that was made up
        // must not end up in the form data, so it belongs to no form.
        name: name ?? id,
        form: name === undefined ? `${id}-none` : undefined,
        value,
        size,
        disabled,
        fullWidth,
        select,
        watch,
      }),
      [name, id, value, size, disabled, fullWidth, select, watch]
    );

    return (
      <div
        ref={rootRef}
        role="radiogroup"
        data-slot="segmented-control"
        data-size={size}
        data-disabled={disabled ? "" : undefined}
        aria-disabled={disabled || undefined}
        className={cn(
          "group/segmented relative isolate rounded-lg bg-muted p-[3px] data-disabled:opacity-50",
          size === "sm" ? "h-8" : size === "lg" ? "h-10" : "h-9",
          fullWidth ? "flex w-full" : "inline-flex w-fit",
          className
        )}
        {...props}
      >
        <span
          ref={thumbRef}
          aria-hidden="true"
          data-slot="segmented-control-thumb"
          className={cn(
            "-z-10 pointer-events-none absolute inset-y-[3px] left-0 rounded-md border border-transparent bg-background opacity-0 shadow-sm dark:border-input dark:bg-input/30",
            "transition-[translate,width] duration-400 ease-[linear(0,0.077,0.243,0.431,0.604,0.745,0.852,0.926,0.973,1.001,1.015,1.02,1.019,1.017,1.013,1.009,1.006,1.004,1)] motion-reduce:transition-none",
            "group-data-ready/segmented:opacity-100"
          )}
        />
        <SegmentedControlContext.Provider value={context}>
          {children}
        </SegmentedControlContext.Provider>
      </div>
    );
  }
);
SegmentedControl.displayName = "SegmentedControl";

export interface SegmentedControlItemProps
  extends Omit<React.LabelHTMLAttributes<HTMLLabelElement>, "htmlFor"> {
  /** Identifies the option; what `onValueChange` and the form receive. */
  value: string;
  /** Dim this option and skip it. */
  disabled?: boolean;
  /** Accessible name. Needed when the item holds only an icon. */
  "aria-label"?: string;
}

/** One option of a `SegmentedControl`: text, an icon, or both. */
const SegmentedControlItem = React.forwardRef<HTMLLabelElement, SegmentedControlItemProps>(
  ({ className, children, value, disabled = false, "aria-label": ariaLabel, ...props }, ref) => {
    const context = React.useContext(SegmentedControlContext);
    if (!context) throw new Error("SegmentedControlItem must be used inside SegmentedControl");
    const { size, watch } = context;
    const checked = context.value === value;

    const itemRef = React.useRef<HTMLLabelElement>(null);
    React.useImperativeHandle(ref, () => itemRef.current as HTMLLabelElement);
    React.useEffect(() => {
      if (itemRef.current) return watch(itemRef.current);
    }, [watch]);

    return (
      <label
        ref={itemRef}
        data-slot="segmented-control-item"
        data-state={checked ? "checked" : "unchecked"}
        data-disabled={disabled ? "" : undefined}
        className={cn(
          "relative inline-flex min-w-0 select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-md font-medium text-muted-foreground outline-none transition-[color,box-shadow] duration-200",
          "hover:text-foreground has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50 data-[state=checked]:text-foreground",
          "has-disabled:pointer-events-none data-disabled:opacity-50",
          "[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
          // Until the thumb has been measured, the selected item stands in for it.
          "data-[state=checked]:group-not-data-ready/segmented:bg-background data-[state=checked]:group-not-data-ready/segmented:shadow-sm dark:data-[state=checked]:group-not-data-ready/segmented:bg-input/30",
          size === "sm" ? "px-2.5 text-xs" : size === "lg" ? "px-4 text-sm" : "px-3 text-sm",
          context.fullWidth && "flex-1 basis-0",
          className
        )}
        {...props}
      >
        <input
          type="radio"
          name={context.name}
          form={context.form}
          value={value}
          checked={checked}
          disabled={disabled || context.disabled}
          aria-label={ariaLabel}
          onChange={() => context.select(value)}
          className="absolute inset-0 m-0 size-full cursor-pointer appearance-none rounded-[inherit] opacity-0"
        />
        {children}
      </label>
    );
  }
);
SegmentedControlItem.displayName = "SegmentedControlItem";

export { SegmentedControl, SegmentedControlItem };
