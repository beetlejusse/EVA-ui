"use client";

import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import * as React from "react";

import { cn } from "@/lib/utils";

/** True below an explicit `TooltipProvider`, so `Tooltip` knows not to add its own. */
const TooltipProviderContext = React.createContext(false);

export type TooltipProviderProps = React.ComponentProps<typeof TooltipPrimitive.Provider>;

/**
 * Shares timing between the tooltips inside it: they all wait `delayDuration`
 * before opening, and once one has been shown the next opens instantly until
 * the pointer has been away for `skipDelayDuration`.
 *
 * Optional. A `Tooltip` outside any provider creates its own, so wrap a
 * toolbar (or the whole app) only when its tooltips should share delays.
 */
const TooltipProvider = ({ delayDuration = 200, ...props }: TooltipProviderProps) => (
  <TooltipProviderContext.Provider value={true}>
    <TooltipPrimitive.Provider delayDuration={delayDuration} {...props} />
  </TooltipProviderContext.Provider>
);
TooltipProvider.displayName = "TooltipProvider";

export type TooltipProps = React.ComponentProps<typeof TooltipPrimitive.Root>;

/**
 * A short text hint for the control it is attached to, shown on hover and on
 * keyboard focus. Works with no app-level setup.
 *
 * The hint is exposed to assistive tech as the description of the trigger,
 * not its name: an icon-only trigger still needs its own `aria-label`.
 * Escape dismisses it, and the pointer can move onto the hint without it
 * closing. Tooltips do not open on touch screens, so never put essential
 * information or interactive content in one.
 */
const Tooltip = (props: TooltipProps) => {
  const hasProvider = React.useContext(TooltipProviderContext);
  const root = <TooltipPrimitive.Root {...props} />;
  return hasProvider ? root : <TooltipProvider>{root}</TooltipProvider>;
};
Tooltip.displayName = "Tooltip";

const TooltipTrigger = TooltipPrimitive.Trigger;

export interface TooltipContentProps
  extends React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content> {
  /** Render the small arrow that points at the trigger. */
  showArrow?: boolean;
}

/**
 * The floating hint. Rendered in a portal on an inverted surface, positioned
 * against the trigger, and flipped/shifted to stay inside the viewport. The
 * entry animation is skipped when it opens instantly (on focus, or right
 * after another tooltip).
 */
const TooltipContent = React.forwardRef<
  React.ComponentRef<typeof TooltipPrimitive.Content>,
  TooltipContentProps
>(({ className, children, sideOffset = 4, showArrow = true, ...props }, ref) => (
  <TooltipPrimitive.Portal>
    <TooltipPrimitive.Content
      ref={ref}
      data-slot="tooltip-content"
      sideOffset={sideOffset}
      className={cn(
        "z-50 w-fit max-w-xs origin-(--radix-tooltip-content-transform-origin) text-balance rounded-md bg-foreground px-3 py-1.5 text-background text-xs",
        "data-[state=closed]:animate-out data-[state=delayed-open]:animate-in",
        "data-[state=closed]:fade-out-0 data-[state=delayed-open]:fade-in-0",
        "data-[state=closed]:zoom-out-95 data-[state=delayed-open]:zoom-in-95",
        "data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
        className
      )}
      {...props}
    >
      {children}
      {showArrow ? (
        <TooltipPrimitive.Arrow
          data-slot="tooltip-arrow"
          width={10}
          height={5}
          className="fill-foreground"
        />
      ) : null}
    </TooltipPrimitive.Content>
  </TooltipPrimitive.Portal>
));
TooltipContent.displayName = "TooltipContent";

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger };
