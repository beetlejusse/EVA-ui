import { type VariantProps, cva } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils";

const alertVariants = cva(
  "relative grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-start rounded-lg border px-4 py-3 text-sm [&>svg:not([class*='size-'])]:size-4 [&>svg]:pointer-events-none [&>svg]:me-3 [&>svg]:shrink-0 [&>svg]:translate-y-0.5 [&>svg]:text-current",
  {
    variants: {
      variant: {
        default: "bg-card text-card-foreground",
        destructive:
          "border-destructive/30 bg-destructive/10 text-destructive *:data-[slot=alert-description]:text-current/90",
        success:
          "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 *:data-[slot=alert-description]:text-current/90 dark:text-emerald-400",
        warning:
          "border-amber-500/30 bg-amber-500/10 text-amber-700 *:data-[slot=alert-description]:text-current/90 dark:text-amber-400",
        info: "border-sky-500/25 bg-sky-500/10 text-sky-700 *:data-[slot=alert-description]:text-current/90 dark:text-sky-400",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface AlertProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof alertVariants> {}

/**
 * A callout for a message that needs attention: a status, a warning, or the
 * result of an action.
 *
 * Lays out an optional leading icon (any direct `<svg>` child), an
 * `AlertTitle`, an `AlertDescription`, and an optional trailing `AlertAction`.
 * Renders `role="alert"`, which interrupts screen readers when the alert is
 * inserted, so keep that for errors and time-sensitive messages. For a static,
 * non-urgent callout pass `role="status"` or `role="note"` instead. Never rely
 * on the color alone: say what happened in the text.
 */
const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  ({ className, variant, role = "alert", ...props }, ref) => (
    <div
      ref={ref}
      role={role}
      data-slot="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  )
);
Alert.displayName = "Alert";

const AlertTitle = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="alert-title"
      className={cn("col-start-2 min-h-5 font-medium leading-5 tracking-tight", className)}
      {...props}
    />
  )
);
AlertTitle.displayName = "AlertTitle";

const AlertDescription = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="alert-description"
      className={cn(
        "col-start-2 grid justify-items-start gap-1 text-muted-foreground text-sm [&_p]:leading-relaxed",
        "[[data-slot=alert-title]+&]:mt-0.5",
        className
      )}
      {...props}
    />
  )
);
AlertDescription.displayName = "AlertDescription";

/**
 * A trailing slot for a button or link, vertically centered beside the text.
 *
 * It hangs into the alert's padding, so a small button does not make a
 * one-line alert taller. Place it last, after the title and description.
 */
const AlertAction = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="alert-action"
      className={cn(
        "-my-1.5 col-start-3 row-span-2 row-start-1 ms-4 flex shrink-0 items-center gap-2 self-center",
        className
      )}
      {...props}
    />
  )
);
AlertAction.displayName = "AlertAction";

export { Alert, AlertAction, AlertDescription, AlertTitle, alertVariants };
