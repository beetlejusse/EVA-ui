"use client";

import { CircleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import * as React from "react";

import { cn } from "@/lib/utils";

export type RadioGroupProps = React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>;

/**
 * A set of options where exactly one can be chosen, built on Radix
 * RadioGroup.
 *
 * Renders a `role="radiogroup"` with roving focus: Tab reaches the checked
 * item, the arrow keys move and select (mirrored in RTL), and `name` submits
 * the value with native forms. Name the group with `aria-label` or
 * `aria-labelledby`, and give every item a `Label`.
 */
const RadioGroup = React.forwardRef<
  React.ComponentRef<typeof RadioGroupPrimitive.Root>,
  RadioGroupProps
>(({ className, ...props }, ref) => (
  <RadioGroupPrimitive.Root
    ref={ref}
    data-slot="radio-group"
    className={cn("grid gap-3", className)}
    {...props}
  />
));
RadioGroup.displayName = "RadioGroup";

export type RadioGroupItemProps = React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item>;

/**
 * One option of a `RadioGroup`: a `role="radio"` button with a dot indicator.
 *
 * Pair it with a `Label` through `id` / `htmlFor`, or wrap both in a label
 * for a larger click target. Set `aria-invalid` to show the error state.
 */
const RadioGroupItem = React.forwardRef<
  React.ComponentRef<typeof RadioGroupPrimitive.Item>,
  RadioGroupItemProps
>(({ className, ...props }, ref) => (
  <RadioGroupPrimitive.Item
    ref={ref}
    data-slot="radio-group-item"
    className={cn(
      "peer aspect-square size-4 shrink-0 rounded-full border border-input bg-transparent text-primary shadow-xs outline-none transition-[color,box-shadow,border-color] dark:bg-input/30",
      "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
      "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
      "aria-invalid:border-destructive aria-invalid:ring-destructive/20",
      "data-[state=checked]:border-primary",
      className
    )}
    {...props}
  >
    <RadioGroupPrimitive.Indicator
      data-slot="radio-group-indicator"
      className="flex size-full items-center justify-center"
    >
      <HugeiconsIcon
        icon={CircleIcon}
        aria-hidden="true"
        className="pointer-events-none size-2 shrink-0 fill-current"
      />
    </RadioGroupPrimitive.Indicator>
  </RadioGroupPrimitive.Item>
));
RadioGroupItem.displayName = "RadioGroupItem";

export { RadioGroup, RadioGroupItem };
