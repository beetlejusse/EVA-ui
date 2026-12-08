"use client";

import { DragDropVerticalIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";
import * as ResizablePrimitive from "react-resizable-panels";

import { cn } from "@/lib/utils";

export type ResizablePanelGroupProps = Omit<ResizablePrimitive.GroupProps, "elementRef">;

/**
 * A row or column of panels that can be resized by dragging the handles
 * between them. Built on react-resizable-panels (version 4).
 *
 * The group always fills its parent (the library sets `width` and `height`
 * to 100% inline), so give the parent a size: a height class on a wrapper, or
 * a `min-h-*` class on the group. Set `orientation="vertical"` to stack the
 * panels. Groups can be nested inside panels.
 */
const ResizablePanelGroup = React.forwardRef<HTMLDivElement, ResizablePanelGroupProps>(
  ({ className, orientation = "horizontal", ...props }, ref) => (
    <ResizablePrimitive.Group
      elementRef={ref}
      data-slot="resizable-panel-group"
      data-orientation={orientation}
      orientation={orientation}
      className={cn("min-h-0 min-w-0", className)}
      {...props}
    />
  )
);
ResizablePanelGroup.displayName = "ResizablePanelGroup";

export type ResizablePanelProps = Omit<ResizablePrimitive.PanelProps, "elementRef">;

/**
 * One resizable region. Sizes (`defaultSize`, `minSize`, `maxSize`,
 * `collapsedSize`) follow the library rules: a number is pixels, a string is
 * a percentage of the group unless it carries a unit (`"30%"`, `"240px"`,
 * `"20rem"`).
 *
 * `className` and `style` apply to the inner element that holds your
 * content; other attributes and the ref go to the outer flex item.
 */
const ResizablePanel = React.forwardRef<HTMLDivElement, ResizablePanelProps>(
  ({ className, ...props }, ref) => (
    <ResizablePrimitive.Panel
      elementRef={ref}
      data-slot="resizable-panel"
      className={cn(className)}
      {...props}
    />
  )
);
ResizablePanel.displayName = "ResizablePanel";

export interface ResizableHandleProps
  extends Omit<ResizablePrimitive.SeparatorProps, "elementRef"> {
  /** Show a visible grip in the middle of the handle. */
  withHandle?: boolean;
}

/**
 * The draggable divider between two panels: a focusable `separator` that
 * reports the size of the panel before it.
 *
 * Drag it, or focus it and use the arrow keys to resize; Home and End jump to
 * the minimum and maximum, Enter collapses or expands a collapsible panel,
 * and F6 moves to the next handle. Double-click resets the panel to its
 * default size. The pointer target is wider than the visible line. Labelled
 * "Resize panels" unless you pass `aria-label`.
 */
const ResizableHandle = React.forwardRef<HTMLDivElement, ResizableHandleProps>(
  ({ className, withHandle = false, children, ...props }, ref) => (
    <ResizablePrimitive.Separator
      elementRef={ref}
      aria-label="Resize panels"
      data-slot="resizable-handle"
      className={cn(
        "group/resizable-handle relative flex shrink-0 items-center justify-center bg-border outline-none transition-[background-color,box-shadow]",
        "aria-[orientation=horizontal]:h-px aria-[orientation=vertical]:w-px",
        "focus-visible:z-10 focus-visible:bg-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "data-[separator=active]:bg-ring data-[separator=hover]:bg-ring/60",
        "data-[separator=disabled]:bg-border",
        className
      )}
      {...props}
    >
      {withHandle ? (
        <div
          data-slot="resizable-handle-grip"
          className="z-10 flex h-4 w-3 items-center justify-center rounded-xs border bg-background text-muted-foreground shadow-xs group-aria-[orientation=horizontal]/resizable-handle:rotate-90 group-data-[separator=disabled]/resizable-handle:hidden"
        >
          <HugeiconsIcon
            icon={DragDropVerticalIcon}
            strokeWidth={2}
            aria-hidden="true"
            className="size-2.5 shrink-0"
          />
        </div>
      ) : null}
      {children}
    </ResizablePrimitive.Separator>
  )
);
ResizableHandle.displayName = "ResizableHandle";

export { ResizableHandle, ResizablePanel, ResizablePanelGroup };
