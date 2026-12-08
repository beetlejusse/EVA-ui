import { Loading03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { cn } from "@/lib/utils";

export type SpinnerProps = Omit<
  React.ComponentPropsWithoutRef<typeof HugeiconsIcon>,
  "icon" | "altIcon" | "showAlt"
>;

/**
 * An indeterminate loading indicator: a spinning icon that inherits the text
 * color and is sized with a `size-*` class.
 *
 * Announced as a status named "Loading"; override `aria-label` to say what is
 * loading. When visible text next to it already says so, pass
 * `aria-hidden="true"` so it is not announced twice. With reduced motion the
 * rotation is swapped for a gentle fade, so it still reads as busy.
 */
const Spinner = React.forwardRef<SVGSVGElement, SpinnerProps>(
  (
    { className, strokeWidth = 2, role = "status", "aria-label": ariaLabel = "Loading", ...props },
    ref
  ) => (
    <HugeiconsIcon
      ref={ref}
      icon={Loading03Icon}
      strokeWidth={strokeWidth}
      role={role}
      aria-label={ariaLabel}
      data-slot="spinner"
      className={cn("size-4 shrink-0 animate-spin motion-reduce:animate-pulse", className)}
      {...props}
    />
  )
);
Spinner.displayName = "Spinner";

export { Spinner };
