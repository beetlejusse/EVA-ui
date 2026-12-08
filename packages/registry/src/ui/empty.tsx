import { Slot } from "@radix-ui/react-slot";
import { type VariantProps, cva } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils";

export type EmptyProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * A placeholder for a view with nothing to show yet: no results, no data, a
 * first run.
 *
 * Pure markup with no role, so it renders in server components. Say what is
 * missing in `EmptyTitle`, why or what to do next in `EmptyDescription`, and
 * put the way forward in `EmptyContent`. Add `border` for the dashed outline.
 * When it replaces results after a search or filter, announce the change
 * through a live region (`role="status"`) that is already on the page.
 */
const Empty = React.forwardRef<HTMLDivElement, EmptyProps>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-slot="empty"
    className={cn(
      "flex min-w-0 flex-1 flex-col items-center justify-center gap-6 text-balance rounded-lg border-dashed p-6 text-center md:p-12",
      className
    )}
    {...props}
  />
));
Empty.displayName = "Empty";

const EmptyHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="empty-header"
      className={cn("flex max-w-sm flex-col items-center gap-2 text-center", className)}
      {...props}
    />
  )
);
EmptyHeader.displayName = "EmptyHeader";

const emptyMediaVariants = cva(
  "mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "size-10 rounded-lg bg-muted text-foreground [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface EmptyMediaProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof emptyMediaVariants> {}

/**
 * The visual above the title: an illustration, avatars, or, with
 * `variant="icon"`, a single icon on a muted tile. Usually decorative; mark
 * the icon or image inside as such (`aria-hidden`, empty `alt`).
 */
const EmptyMedia = React.forwardRef<HTMLDivElement, EmptyMediaProps>(
  ({ className, variant = "default", ...props }, ref) => (
    <div
      ref={ref}
      data-slot="empty-media"
      data-variant={variant}
      className={cn(emptyMediaVariants({ variant }), className)}
      {...props}
    />
  )
);
EmptyMedia.displayName = "EmptyMedia";

export interface EmptyTitleProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Render as the child element (Radix `Slot`), e.g. an `<h2>` at the right level for the page. */
  asChild?: boolean;
}

/**
 * The headline of the empty state. A `<div>` by default because the right
 * heading level depends on the page; pass a heading through `asChild`.
 */
const EmptyTitle = React.forwardRef<HTMLDivElement, EmptyTitleProps>(
  ({ className, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "div";
    return (
      <Comp
        ref={ref}
        data-slot="empty-title"
        className={cn("font-medium text-lg tracking-tight", className)}
        {...props}
      />
    );
  }
);
EmptyTitle.displayName = "EmptyTitle";

const EmptyDescription = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="empty-description"
      className={cn(
        "text-muted-foreground text-sm/relaxed [&>a:hover]:text-primary [&>a]:underline [&>a]:underline-offset-4",
        className
      )}
      {...props}
    />
  )
);
EmptyDescription.displayName = "EmptyDescription";

/** The way forward, below the header: buttons, a search field, a link. */
const EmptyContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="empty-content"
      className={cn(
        "flex w-full min-w-0 max-w-sm flex-col items-center gap-4 text-balance text-sm",
        className
      )}
      {...props}
    />
  )
);
EmptyContent.displayName = "EmptyContent";

export {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  emptyMediaVariants,
};
