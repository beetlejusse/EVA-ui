"use client";

import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group";
import type { VariantProps } from "class-variance-authority";
import * as React from "react";

import { toggleVariants } from "@/components/ui/toggle";
import { cn } from "@/lib/utils";

type ToggleGroupContextValue = VariantProps<typeof toggleVariants> & {
  orientation?: "horizontal" | "vertical";
};

const ToggleGroupContext = React.createContext<ToggleGroupContextValue>({});

export type ToggleGroupProps = React.ComponentPropsWithoutRef<typeof ToggleGroupPrimitive.Root> &
  VariantProps<typeof toggleVariants>;

/**
 * A set of toggles joined into one segmented control, built on Radix
 * ToggleGroup.
 *
 * `type="single"` behaves like a radio group (one item on, or none);
 * `type="multiple"` lets any number be on. Tab reaches the group once and
 * the arrow keys move between items (mirrored in RTL). `variant` and `size`
 * set here apply to every item. Name the group with `aria-label` or
 * `aria-labelledby`.
 */
const ToggleGroup = React.forwardRef<
  React.ComponentRef<typeof ToggleGroupPrimitive.Root>,
  ToggleGroupProps
>(({ className, variant, size, orientation, children, ...props }, ref) => {
  const context = React.useMemo(
    () => ({ variant, size, orientation }),
    [variant, size, orientation]
  );

  return (
    <ToggleGroupPrimitive.Root
      ref={ref}
      data-slot="toggle-group"
      data-variant={variant ?? "default"}
      data-size={size ?? "default"}
      orientation={orientation}
      className={cn(
        "flex w-fit items-center rounded-md data-[variant=outline]:shadow-xs",
        orientation === "vertical" && "flex-col items-stretch",
        className
      )}
      {...props}
    >
      <ToggleGroupContext.Provider value={context}>{children}</ToggleGroupContext.Provider>
    </ToggleGroupPrimitive.Root>
  );
});
ToggleGroup.displayName = "ToggleGroup";

export type ToggleGroupItemProps = React.ComponentPropsWithoutRef<
  typeof ToggleGroupPrimitive.Item
> &
  VariantProps<typeof toggleVariants>;

/**
 * One toggle of a `ToggleGroup`, identified by its `value`.
 *
 * It takes `variant` and `size` from the group, so the segments always match;
 * its own `variant` / `size` only apply when the group sets none. An
 * icon-only item needs an `aria-label`.
 */
const ToggleGroupItem = React.forwardRef<
  React.ComponentRef<typeof ToggleGroupPrimitive.Item>,
  ToggleGroupItemProps
>(({ className, variant, size, ...props }, ref) => {
  const context = React.useContext(ToggleGroupContext);
  const resolvedVariant = context.variant ?? variant;
  const resolvedSize = context.size ?? size;

  return (
    <ToggleGroupPrimitive.Item
      ref={ref}
      data-slot="toggle-group-item"
      data-variant={resolvedVariant ?? "default"}
      data-size={resolvedSize ?? "default"}
      className={cn(
        toggleVariants({ variant: resolvedVariant, size: resolvedSize }),
        "flex-auto rounded-none shadow-none focus:z-10 focus-visible:z-10",
        context.orientation === "vertical"
          ? "first:rounded-t-md last:rounded-b-md data-[variant=outline]:border-t-0 data-[variant=outline]:first:border-t"
          : "first:rounded-s-md last:rounded-e-md data-[variant=outline]:border-s-0 data-[variant=outline]:first:border-s",
        className
      )}
      {...props}
    />
  );
});
ToggleGroupItem.displayName = "ToggleGroupItem";

export { ToggleGroup, ToggleGroupItem };
