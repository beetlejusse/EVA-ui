"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cva } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils";

export type TabsProps = React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root>;

/**
 * A set of panels shown one at a time, switched by a list of tabs. Built on
 * Radix Tabs.
 *
 * Arrow keys move between tabs (Home and End jump to the ends) and the panel
 * follows focus; set `activationMode="manual"` to require Enter or Space.
 * `orientation="vertical"` puts the list beside the panels and switches the
 * arrow keys to Up and Down. Honors `dir="rtl"`.
 */
const Tabs = React.forwardRef<React.ComponentRef<typeof TabsPrimitive.Root>, TabsProps>(
  ({ className, ...props }, ref) => (
    <TabsPrimitive.Root
      ref={ref}
      data-slot="tabs"
      className={cn(
        "flex flex-col gap-2 data-[orientation=vertical]:flex-row data-[orientation=vertical]:gap-4",
        className
      )}
      {...props}
    />
  )
);
Tabs.displayName = "Tabs";

const tabsListVariants = cva(
  [
    "group/tabs-list inline-flex shrink-0 items-center text-muted-foreground",
    "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
    "data-[orientation=horizontal]:max-w-full data-[orientation=horizontal]:overflow-x-auto data-[orientation=horizontal]:overflow-y-hidden",
    "data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
  ],
  {
    variants: {
      variant: {
        default: "w-fit rounded-lg bg-muted p-[3px]",
        line: "gap-1 data-[orientation=horizontal]:w-full data-[orientation=vertical]:border-e data-[orientation=horizontal]:shadow-[inset_0_-1px_0_0_var(--border)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface TabsListProps extends React.ComponentPropsWithoutRef<typeof TabsPrimitive.List> {
  /** `default` is a segmented pill list; `line` is an underlined list on a baseline. */
  variant?: "default" | "line";
}

/**
 * The row (or column) of tab triggers, exposed as a `tablist`.
 *
 * A horizontal list scrolls sideways instead of overflowing when it runs out
 * of room, so long lists stay usable on small screens; focusing a tab scrolls
 * it into view. Give the list an `aria-label` when the tabs have no visible
 * heading.
 */
const TabsList = React.forwardRef<React.ComponentRef<typeof TabsPrimitive.List>, TabsListProps>(
  ({ className, variant = "default", ...props }, ref) => (
    <TabsPrimitive.List
      ref={ref}
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    />
  )
);
TabsList.displayName = "TabsList";

export type TabsTriggerProps = React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>;

/**
 * A single tab. Styles follow `data-state` (`active` or `inactive`) and the
 * variant of the enclosing `TabsList`.
 *
 * Icons placed next to the label are sized automatically. A `disabled` tab is
 * skipped by the arrow keys.
 */
const TabsTrigger = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.Trigger>,
  TabsTriggerProps
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    data-slot="tabs-trigger"
    className={cn(
      "relative inline-flex h-7.5 items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-transparent px-2.5 font-medium text-muted-foreground text-sm outline-none transition-[color,background-color,border-color,box-shadow]",
      "hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
      "disabled:pointer-events-none disabled:opacity-50 data-[state=active]:text-foreground",
      "data-[orientation=vertical]:w-full data-[orientation=vertical]:justify-start",
      "[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
      // Segmented list: the active tab is a raised pill.
      "group-data-[variant=default]/tabs-list:data-[orientation=horizontal]:flex-1",
      "group-data-[variant=default]/tabs-list:data-[state=active]:bg-background group-data-[variant=default]/tabs-list:data-[state=active]:shadow-sm",
      "dark:group-data-[variant=default]/tabs-list:data-[state=active]:border-input dark:group-data-[variant=default]/tabs-list:data-[state=active]:bg-input/30",
      // Underlined list: the active tab draws a bar over the baseline.
      "group-data-[variant=line]/tabs-list:h-9 group-data-[variant=line]/tabs-list:focus-visible:ring-inset",
      "after:pointer-events-none after:absolute after:bg-primary after:opacity-0 after:transition-opacity group-data-[variant=line]/tabs-list:data-[state=active]:after:opacity-100",
      "data-[orientation=horizontal]:after:inset-x-0 data-[orientation=horizontal]:after:-bottom-px data-[orientation=horizontal]:after:h-0.5",
      "data-[orientation=vertical]:after:inset-y-0 data-[orientation=vertical]:after:-end-0.5 data-[orientation=vertical]:after:w-0.5",
      className
    )}
    {...props}
  />
));
TabsTrigger.displayName = "TabsTrigger";

export type TabsContentProps = React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>;

/**
 * The panel for one tab, labelled by its trigger. Only the active panel is
 * mounted unless `forceMount` is set.
 *
 * The panel itself is focusable so keyboard users can reach content that has
 * no focusable element of its own.
 */
const TabsContent = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.Content>,
  TabsContentProps
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    data-slot="tabs-content"
    className={cn(
      "min-w-0 flex-1 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
      className
    )}
    {...props}
  />
));
TabsContent.displayName = "TabsContent";

export { Tabs, TabsContent, TabsList, TabsTrigger, tabsListVariants };
