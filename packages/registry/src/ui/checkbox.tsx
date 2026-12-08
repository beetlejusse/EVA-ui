"use client";

import { MinusSignIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import * as React from "react";

import { cn } from "@/lib/utils";

export type CheckboxProps = React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>;

/**
 * A control that is on, off, or partially on, built on Radix Checkbox.
 *
 * Renders a `role="checkbox"` button that toggles with Space and submits with
 * native forms through `name` / `value`. Pass `checked="indeterminate"` for
 * the mixed state of a parent whose children are only partly selected. Give
 * it a `Label` (matching `htmlFor` / `id`) or an `aria-label`, and set
 * `aria-invalid` to show the error state.
 */
const Checkbox = React.forwardRef<React.ComponentRef<typeof CheckboxPrimitive.Root>, CheckboxProps>(
  ({ className, ...props }, ref) => (
    <CheckboxPrimitive.Root
      ref={ref}
      data-slot="checkbox"
      className={cn(
        "peer group/checkbox size-4 shrink-0 rounded-[4px] border border-input bg-transparent shadow-xs outline-none transition-[color,box-shadow,background-color,border-color] dark:bg-input/30",
        "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        "aria-invalid:border-destructive aria-invalid:ring-destructive/20",
        "data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground dark:data-[state=checked]:bg-primary",
        "data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground dark:data-[state=indeterminate]:bg-primary",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="flex items-center justify-center text-current [&_svg]:pointer-events-none [&_svg]:size-3 [&_svg]:shrink-0"
      >
        <HugeiconsIcon
          icon={Tick02Icon}
          strokeWidth={3}
          aria-hidden="true"
          className="group-data-[state=indeterminate]/checkbox:hidden"
        />
        <HugeiconsIcon
          icon={MinusSignIcon}
          strokeWidth={3}
          aria-hidden="true"
          className="hidden group-data-[state=indeterminate]/checkbox:block"
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
);
Checkbox.displayName = "Checkbox";

export { Checkbox };
