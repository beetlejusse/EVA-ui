"use client";

import { StarIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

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

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function defaultItemLabel(value: number) {
  return value === 1 ? "1 star" : `${value} stars`;
}

const sizeClasses = {
  sm: "[--rating-size:1rem]",
  default: "[--rating-size:1.25rem]",
  lg: "[--rating-size:1.75rem]",
} as const;

export interface RatingProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue"> {
  /** The controlled rating, from 0 (empty) to `max`. */
  value?: number;
  /** The initial rating when uncontrolled. */
  defaultValue?: number;
  /** Called with the new rating when the user picks or clears one. */
  onValueChange?: (value: number) => void;
  /** Number of icons. */
  max?: number;
  /** Let the user pick half steps (0.5, 1, 1.5, and so on). */
  allowHalf?: boolean;
  /** Let the user reset to 0 by activating the current rating again. */
  allowClear?: boolean;
  /** Display the rating without interaction, as a single labelled image. */
  readOnly?: boolean;
  /** Prevent interaction and exclude the value from form submission. */
  disabled?: boolean;
  /** Size of the icons. */
  size?: "sm" | "default" | "lg";
  /** Field name. Renders a hidden input so the value submits with a native form. */
  name?: string;
  /** Replaces the star. An SVG that draws with `currentColor` works best. */
  icon?: React.ReactNode;
  /** Accessible name of each option, for translation. Defaults to "1 star", "2 stars", and so on. */
  getItemLabel?: (value: number) => string;
}

/**
 * A star rating that can be picked or just displayed.
 *
 * Interactive, it follows the WAI-ARIA radio group pattern: a
 * `role="radiogroup"` whose options are `role="radio"` buttons named
 * "1 star", "2 stars", and so on (two per icon with `allowHalf`). Tab reaches
 * the checked option, the arrow keys move and select (Left and Right swap in
 * RTL, and the ends wrap), Home and End jump to the lowest and highest
 * rating, and Space or Enter selects, or clears with `allowClear`. Hovering
 * previews a rating without changing it. Name the group with `aria-label`
 * or `aria-labelledby`.
 *
 * With `readOnly` it is a single `role="img"` labelled like "4 out of 5
 * stars" (pass `aria-label` to override or translate) and may show any
 * fraction, such as an average of 4.3.
 */
const Rating = React.forwardRef<HTMLDivElement, RatingProps>(
  (
    {
      className,
      value: valueProp,
      defaultValue = 0,
      onValueChange,
      max: maxProp = 5,
      allowHalf = false,
      allowClear = false,
      readOnly = false,
      disabled = false,
      size = "default",
      name,
      icon,
      getItemLabel = defaultItemLabel,
      onPointerLeave,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledby,
      ...props
    },
    ref
  ) => {
    const max = Number.isFinite(maxProp) ? Math.max(1, Math.floor(maxProp)) : 5;
    const step = allowHalf ? 0.5 : 1;
    const [rawValue, setValue] = useControllableState(valueProp, defaultValue, onValueChange);
    const value = Number.isFinite(rawValue) ? clamp(rawValue, 0, max) : 0;
    const [hoverValue, setHoverValue] = React.useState<number | null>(null);
    const itemRefs = React.useRef(new Map<number, HTMLButtonElement>());
    const inputRef = React.useRef<HTMLInputElement>(null);

    const interactive = !readOnly && !disabled;
    const shownValue = interactive && hoverValue !== null ? hoverValue : value;
    const checkedValue = Math.round(value / step) * step;
    const tabbableValue = checkedValue > 0 ? checkedValue : step;

    React.useEffect(() => {
      const form = name ? inputRef.current?.form : null;
      if (!form) return;
      const handleReset = () => setValue(defaultValue);
      form.addEventListener("reset", handleReset);
      return () => form.removeEventListener("reset", handleReset);
    }, [name, defaultValue, setValue]);

    const select = (next: number) => {
      if (next !== checkedValue) {
        setValue(next);
      } else if (allowClear) {
        setValue(0);
        setHoverValue(null);
      }
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, itemValue: number) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const isRtl = getComputedStyle(event.currentTarget).direction === "rtl";
      let next: number;
      switch (event.key) {
        case "ArrowRight":
          next = itemValue + (isRtl ? -step : step);
          break;
        case "ArrowLeft":
          next = itemValue + (isRtl ? step : -step);
          break;
        case "ArrowDown":
          next = itemValue + step;
          break;
        case "ArrowUp":
          next = itemValue - step;
          break;
        case "Home":
          next = step;
          break;
        case "End":
          next = max;
          break;
        default:
          return;
      }
      event.preventDefault();
      if (next > max) next = step;
      else if (next < step) next = max;
      if (next !== checkedValue) setValue(next);
      itemRefs.current.get(next)?.focus();
    };

    const renderRadio = (itemValue: number, half?: "start" | "end") => (
      <button
        key={itemValue}
        ref={(node) => {
          if (node) itemRefs.current.set(itemValue, node);
          else itemRefs.current.delete(itemValue);
        }}
        type="button"
        role="radio"
        data-slot="rating-radio"
        aria-checked={checkedValue === itemValue}
        aria-label={getItemLabel(itemValue)}
        tabIndex={tabbableValue === itemValue ? 0 : -1}
        disabled={disabled}
        className={cn(
          "absolute inset-y-0 cursor-pointer outline-none disabled:pointer-events-none",
          half === "start" && "start-0 w-1/2",
          half === "end" && "end-0 w-1/2",
          half === undefined && "inset-x-0"
        )}
        onClick={() => select(itemValue)}
        onKeyDown={(event) => handleKeyDown(event, itemValue)}
        onPointerEnter={(event) => {
          if (event.pointerType !== "touch") setHoverValue(itemValue);
        }}
      />
    );

    const iconNode = icon ?? <HugeiconsIcon icon={StarIcon} strokeWidth={1.5} />;
    const stars = Array.from({ length: max }, (_, index) => index + 1);
    const readOnlyLabel = `${Math.round(value * 10) / 10} out of ${max} stars`;

    return (
      <div
        ref={ref}
        role={readOnly ? "img" : "radiogroup"}
        aria-label={
          readOnly
            ? (ariaLabel ?? readOnlyLabel)
            : (ariaLabel ?? (ariaLabelledby ? undefined : "Rating"))
        }
        aria-labelledby={ariaLabelledby}
        aria-disabled={!readOnly && disabled ? true : undefined}
        data-slot="rating"
        data-size={size}
        data-disabled={disabled ? "" : undefined}
        data-readonly={readOnly ? "" : undefined}
        className={cn(
          "inline-flex w-fit items-center text-primary data-[disabled]:opacity-50",
          sizeClasses[size],
          className
        )}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          setHoverValue(null);
        }}
        {...props}
      >
        {stars.map((star) => {
          const fill = clamp(shownValue - (star - 1), 0, 1);
          return (
            <span
              key={star}
              data-slot="rating-item"
              data-state={fill >= 1 ? "full" : fill > 0 ? "partial" : "empty"}
              className="relative flex shrink-0 rounded-sm p-0.5 transition-shadow has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50"
            >
              <span aria-hidden="true" className="relative block size-(--rating-size)">
                <span className="block size-full text-muted-foreground/40 [&_svg]:pointer-events-none [&_svg]:size-full">
                  {iconNode}
                </span>
                {fill > 0 ? (
                  <span
                    className="absolute inset-y-0 start-0 overflow-hidden"
                    style={{ width: `${fill * 100}%` }}
                  >
                    <span className="block h-full w-(--rating-size) [&_svg]:pointer-events-none [&_svg]:size-full [&_svg]:fill-current">
                      {iconNode}
                    </span>
                  </span>
                ) : null}
              </span>
              {readOnly ? null : allowHalf ? (
                <>
                  {renderRadio(star - 0.5, "start")}
                  {renderRadio(star, "end")}
                </>
              ) : (
                renderRadio(star)
              )}
            </span>
          );
        })}
        {name ? (
          <input ref={inputRef} type="hidden" name={name} value={value} disabled={disabled} />
        ) : null}
      </div>
    );
  }
);
Rating.displayName = "Rating";

export { Rating };
