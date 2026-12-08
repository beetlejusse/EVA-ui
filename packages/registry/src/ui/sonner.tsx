"use client";

import {
  Alert02Icon,
  CancelCircleIcon,
  CheckmarkCircle02Icon,
  InformationCircleIcon,
  Loading03Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";
import { Toaster as Sonner, toast } from "sonner";

import { cn } from "@/lib/utils";

export type ToasterProps = React.ComponentPropsWithoutRef<typeof Sonner>;

type ToastClassNames = NonNullable<NonNullable<ToasterProps["toastOptions"]>["classNames"]>;

const focusRing = "focus-visible:ring-[3px]! focus-visible:ring-ring/50";

/**
 * Token classes for the parts Sonner colors without a CSS variable: the
 * description, the buttons, and the focus rings (dark rings that vanish on a
 * dark surface). Sonner injects an unlayered stylesheet, which beats Tailwind's
 * layered utilities whatever their specificity, so each one needs `!`. The
 * caller's `toastOptions.classNames` are merged on top.
 */
function themedClassNames(overrides: ToastClassNames = {}): ToastClassNames {
  return {
    ...overrides,
    toast: cn("data-[styled=true]:shadow-lg!", focusRing, overrides.toast),
    description: cn("text-muted-foreground!", overrides.description),
    actionButton: cn("bg-primary! text-primary-foreground!", focusRing, overrides.actionButton),
    cancelButton: cn("bg-secondary! text-secondary-foreground!", focusRing, overrides.cancelButton),
    closeButton: cn(
      "hover:border-border! hover:bg-accent! hover:text-accent-foreground!",
      focusRing,
      overrides.closeButton
    ),
  };
}

/**
 * The toast viewport, a themed wrapper around Sonner. Render it once, near
 * the root of the app, then call `toast()` from anywhere.
 *
 * Toasts take their surface, text, border, and radius from the theme tokens,
 * so they follow light and dark mode on their own. `theme` only steers what
 * Sonner colors itself (`richColors`, `invert`); it defaults to the OS
 * setting, so pass the resolved theme when your app switches themes with a
 * class. Toasts are announced politely through a live region, Alt+T moves
 * focus into the stack, and Sonner mirrors the layout in RTL and skips its
 * transitions under reduced motion.
 */
const Toaster = React.forwardRef<React.ComponentRef<typeof Sonner>, ToasterProps>(
  ({ className, style, theme = "system", icons, toastOptions, ...props }, ref) => (
    <Sonner
      ref={ref}
      theme={theme}
      className={cn("toaster [font-family:inherit]!", className)}
      icons={{
        success: (
          <HugeiconsIcon
            icon={CheckmarkCircle02Icon}
            strokeWidth={2}
            aria-hidden="true"
            className="size-4 text-emerald-700 dark:text-emerald-400"
          />
        ),
        info: (
          <HugeiconsIcon
            icon={InformationCircleIcon}
            strokeWidth={2}
            aria-hidden="true"
            className="size-4 text-sky-700 dark:text-sky-400"
          />
        ),
        warning: (
          <HugeiconsIcon
            icon={Alert02Icon}
            strokeWidth={2}
            aria-hidden="true"
            className="size-4 text-amber-700 dark:text-amber-400"
          />
        ),
        error: (
          <HugeiconsIcon
            icon={CancelCircleIcon}
            strokeWidth={2}
            aria-hidden="true"
            className="size-4 text-destructive"
          />
        ),
        loading: (
          <HugeiconsIcon
            icon={Loading03Icon}
            strokeWidth={2}
            aria-hidden="true"
            className="size-4 animate-spin motion-reduce:animate-pulse"
          />
        ),
        ...icons,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
          ...style,
        } as React.CSSProperties
      }
      toastOptions={{ ...toastOptions, classNames: themedClassNames(toastOptions?.classNames) }}
      {...props}
    />
  )
);
Toaster.displayName = "Toaster";

export { Toaster, toast };
