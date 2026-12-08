import * as React from "react";

import { cn } from "@/lib/utils";

export type KbdProps = React.HTMLAttributes<HTMLElement>;

/**
 * A single keyboard key, rendered as a native `<kbd>`.
 *
 * Presentational and not focusable. Screen readers read symbol keys
 * inconsistently, so spell them out: hide the glyph with `aria-hidden` and
 * put the key name beside it in an `sr-only` span, or write the name instead
 * of the symbol. Inverts itself inside a tooltip.
 */
const Kbd = React.forwardRef<HTMLElement, KbdProps>(({ className, ...props }, ref) => (
  <kbd
    ref={ref}
    data-slot="kbd"
    className={cn(
      "pointer-events-none inline-flex h-5 w-fit min-w-5 select-none items-center justify-center gap-1 rounded-sm border border-border bg-muted px-1 font-medium font-sans text-muted-foreground text-xs [&_svg:not([class*='size-'])]:size-3 [&_svg]:pointer-events-none [&_svg]:shrink-0",
      "[[data-slot=tooltip-content]_&]:border-background/20 [[data-slot=tooltip-content]_&]:bg-background/20 [[data-slot=tooltip-content]_&]:text-background",
      className
    )}
    {...props}
  />
));
Kbd.displayName = "Kbd";

export type KbdGroupProps = React.HTMLAttributes<HTMLElement>;

/**
 * A key combination or sequence. A `<kbd>` that wraps the `Kbd` keys, which
 * is how HTML marks up one input made of several keys. Put the separator
 * between the keys as plain text, e.g. a plus sign.
 */
const KbdGroup = React.forwardRef<HTMLElement, KbdGroupProps>(({ className, ...props }, ref) => (
  <kbd
    ref={ref}
    data-slot="kbd-group"
    className={cn(
      "inline-flex items-center gap-1 font-sans text-muted-foreground text-xs",
      className
    )}
    {...props}
  />
));
KbdGroup.displayName = "KbdGroup";

export { Kbd, KbdGroup };
