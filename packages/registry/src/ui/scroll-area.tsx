"use client";

import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area";
import * as React from "react";

import { cn } from "@/lib/utils";

export type ScrollBarProps = React.ComponentPropsWithoutRef<
  typeof ScrollAreaPrimitive.ScrollAreaScrollbar
>;

/**
 * A styled scrollbar with a draggable thumb. `ScrollArea` renders the
 * vertical one; add `<ScrollBar orientation="horizontal" />` as a child for
 * content that scrolls sideways. Sits on the left in right-to-left layouts.
 */
const ScrollBar = React.forwardRef<
  React.ComponentRef<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>,
  ScrollBarProps
>(({ className, orientation = "vertical", ...props }, ref) => (
  <ScrollAreaPrimitive.ScrollAreaScrollbar
    ref={ref}
    data-slot="scroll-area-scrollbar"
    orientation={orientation}
    className={cn(
      "flex touch-none select-none p-px transition-colors",
      "data-[orientation=vertical]:h-full data-[orientation=vertical]:w-2.5 data-[orientation=vertical]:border-s data-[orientation=vertical]:border-s-transparent",
      "data-[orientation=horizontal]:h-2.5 data-[orientation=horizontal]:flex-col data-[orientation=horizontal]:border-t data-[orientation=horizontal]:border-t-transparent",
      "data-[state=hidden]:animate-out data-[state=visible]:animate-in",
      "data-[state=hidden]:fade-out-0 data-[state=visible]:fade-in-0",
      className
    )}
    {...props}
  >
    <ScrollAreaPrimitive.ScrollAreaThumb
      data-slot="scroll-area-thumb"
      className="relative flex-1 rounded-full bg-border transition-colors hover:bg-muted-foreground/50"
    />
  </ScrollAreaPrimitive.ScrollAreaScrollbar>
));
ScrollBar.displayName = "ScrollBar";

export interface ScrollAreaProps
  extends React.ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.Root> {
  /**
   * Props for the scrolling viewport element: `ref`, `onScroll`, `tabIndex`,
   * `role`, `aria-label`, and so on.
   */
  viewportProps?: React.ComponentPropsWithRef<typeof ScrollAreaPrimitive.Viewport>;
}

/**
 * A scrollable region with custom scrollbars drawn over the content. Built
 * on Radix Scroll Area.
 *
 * Scrolling stays native, so wheel, touch, and keyboard scrolling behave as
 * usual. Give the area a height (or a width for sideways content) to make it
 * scroll. The viewport shows a focus ring when it is focused from the
 * keyboard. Chrome and Firefox make an overflowing viewport focusable on
 * their own; when the content has nothing focusable inside, pass
 * `viewportProps={{ tabIndex: 0, role: "region", "aria-label": "..." }}` so
 * it can be scrolled from the keyboard in every browser.
 */
const ScrollArea = React.forwardRef<
  React.ComponentRef<typeof ScrollAreaPrimitive.Root>,
  ScrollAreaProps
>(({ className, children, viewportProps, ...props }, ref) => (
  <ScrollAreaPrimitive.Root
    ref={ref}
    data-slot="scroll-area"
    className={cn("relative", className)}
    {...props}
  >
    <ScrollAreaPrimitive.Viewport
      data-slot="scroll-area-viewport"
      disableImplicitContentElement
      {...viewportProps}
      className={cn(
        "size-full rounded-[inherit] outline-none transition-[color,box-shadow] focus-visible:ring-[3px] focus-visible:ring-ring/50",
        viewportProps?.className
      )}
    >
      <ScrollAreaPrimitive.Content data-slot="scroll-area-content">
        {children}
      </ScrollAreaPrimitive.Content>
    </ScrollAreaPrimitive.Viewport>
    <ScrollBar />
    <ScrollAreaPrimitive.Corner data-slot="scroll-area-corner" />
  </ScrollAreaPrimitive.Root>
));
ScrollArea.displayName = "ScrollArea";

export { ScrollArea, ScrollBar };
