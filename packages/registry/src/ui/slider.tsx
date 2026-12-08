"use client";

import * as SliderPrimitive from "@radix-ui/react-slider";
import * as React from "react";

import { cn } from "@/lib/utils";

export interface SliderProps extends React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root> {
  /**
   * Accessible name of each thumb, in order. Defaults to the slider's own
   * `aria-label` for a single thumb, and to "Minimum" / "Maximum" for a range.
   */
  thumbLabels?: readonly string[];
}

/**
 * Picks a number, or a range of numbers, along a track. Built on Radix
 * Slider.
 *
 * One thumb is rendered per entry in `value` / `defaultValue`, so a two-item
 * array is a range slider. Each thumb is a `role="slider"` that moves with
 * the arrow keys (Shift or Page Up/Down for bigger steps, Home/End for the
 * limits), mirrors in RTL, and submits through `name`.
 *
 * Every thumb needs an accessible name. With one thumb, `aria-label` /
 * `aria-labelledby` on the slider name the thumb. With several, they name
 * the group and each thumb takes its name from `thumbLabels`.
 */
const Slider = React.forwardRef<React.ComponentRef<typeof SliderPrimitive.Root>, SliderProps>(
  (
    {
      className,
      value,
      defaultValue,
      min = 0,
      thumbLabels,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledby,
      ...props
    },
    ref
  ) => {
    const thumbCount = (value ?? defaultValue ?? [min]).length;
    const isRange = thumbCount > 1;
    const hasGroupName = Boolean(ariaLabel || ariaLabelledby);

    return (
      <SliderPrimitive.Root
        ref={ref}
        data-slot="slider"
        value={value}
        defaultValue={defaultValue}
        min={min}
        role={isRange && hasGroupName ? "group" : undefined}
        aria-label={isRange ? ariaLabel : undefined}
        aria-labelledby={isRange ? ariaLabelledby : undefined}
        className={cn(
          "relative flex w-full touch-none select-none items-center data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
          "data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-44 data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col",
          className
        )}
        {...props}
      >
        <SliderPrimitive.Track
          data-slot="slider-track"
          className="relative grow overflow-hidden rounded-full bg-muted data-[orientation=horizontal]:h-1.5 data-[orientation=vertical]:h-full data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-1.5"
        >
          <SliderPrimitive.Range
            data-slot="slider-range"
            className="absolute bg-primary data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full"
          />
        </SliderPrimitive.Track>
        {Array.from({ length: thumbCount }, (_, index) => (
          <SliderPrimitive.Thumb
            // biome-ignore lint/suspicious/noArrayIndexKey: thumbs have no identity other than their position in the value array
            key={index}
            data-slot="slider-thumb"
            aria-label={thumbLabels?.[index] ?? (isRange ? undefined : ariaLabel)}
            aria-labelledby={isRange ? undefined : ariaLabelledby}
            className="relative block size-4 shrink-0 rounded-full border border-primary bg-background shadow-sm outline-none ring-ring/50 transition-[color,box-shadow] after:absolute after:-inset-2 hover:ring-[3px] focus-visible:ring-[3px] data-[disabled]:pointer-events-none"
          />
        ))}
      </SliderPrimitive.Root>
    );
  }
);
Slider.displayName = "Slider";

export { Slider };
