import { Slot } from "@radix-ui/react-slot";
import * as React from "react";

import { cn } from "@/lib/utils";

export interface BentoGridProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Columns at full width. Below that the grid has two, then one. */
  columns?: number;
}

/**
 * The layout for a mosaic of features: cards of different sizes on one grid.
 *
 * It answers to its own width, not to the viewport: one column when narrow,
 * two from 32rem, and `columns` from 48rem. Rows share one height. Set the
 * gap or the row height through `className` (`gap-6`, `auto-rows-[18rem]`).
 * Pure CSS, so it works in server components.
 */
const BentoGrid = React.forwardRef<HTMLDivElement, BentoGridProps>(
  ({ className, style, children, columns = 3, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="bento-grid"
      className={cn("@container/bento w-full auto-rows-fr gap-4", className)}
      style={
        {
          "--bento-columns": `repeat(${columns}, minmax(0, 1fr))`,
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      {/* An element cannot query its own width, so the grid sits one level
          down and takes its gap and row height from the root. */}
      <div className="grid @3xl/bento:grid-cols-(--bento-columns) @lg/bento:grid-cols-2 grid-cols-1 @lg/bento:[grid-auto-rows:inherit] [gap:inherit]">
        {children}
      </div>
    </div>
  )
);
BentoGrid.displayName = "BentoGrid";

export interface BentoCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Columns to cover. At most two while the grid has two. */
  colSpan?: number;
  /** Rows to cover, once there is more than one column. */
  rowSpan?: number;
  /** Render as the child element (Radix `Slot`), for example a link over the whole card. */
  asChild?: boolean;
}

/**
 * One cell of a `BentoGrid`. Order the parts as you like: graphic first, or
 * text first. A card that is a link gets hover and focus styles by itself.
 */
const BentoCard = React.forwardRef<HTMLDivElement, BentoCardProps>(
  ({ className, style, colSpan = 1, rowSpan = 1, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "div";
    return (
      <Comp
        ref={ref}
        data-slot="bento-card"
        className={cn(
          "relative flex min-w-0 flex-col overflow-hidden rounded-xl border bg-card text-card-foreground",
          "@3xl/bento:col-span-(--bento-span) @lg/bento:col-span-(--bento-span-narrow) @lg/bento:row-span-(--bento-rows)",
          "outline-none transition-[border-color,box-shadow,background-color] duration-200 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 [a&]:hover:border-foreground/25 [a&]:hover:bg-accent/30",
          className
        )}
        style={
          {
            "--bento-span": colSpan,
            "--bento-span-narrow": Math.min(colSpan, 2),
            "--bento-rows": rowSpan,
            ...style,
          } as React.CSSProperties
        }
        {...props}
      />
    );
  }
);
BentoCard.displayName = "BentoCard";

/**
 * The picture of a card. It takes the height the text leaves. Hide it from
 * assistive tech with `aria-hidden` when it only decorates.
 */
const BentoCardMedia = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="bento-card-media"
      className={cn("relative min-h-44 flex-1 overflow-hidden", className)}
      {...props}
    />
  )
);
BentoCardMedia.displayName = "BentoCardMedia";

/** Holds the title and the description of a card. */
const BentoCardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="bento-card-header"
      className={cn("flex flex-col gap-1.5 p-6", className)}
      {...props}
    />
  )
);
BentoCardHeader.displayName = "BentoCardHeader";

export interface BentoCardTitleProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Render as the child element (Radix `Slot`), for example an `<h3>` at the right level. */
  asChild?: boolean;
}

/** What the card is about. Pass a heading through `asChild` to add it to the outline. */
const BentoCardTitle = React.forwardRef<HTMLDivElement, BentoCardTitleProps>(
  ({ className, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "div";
    return (
      <Comp
        ref={ref}
        data-slot="bento-card-title"
        className={cn("font-semibold leading-tight tracking-tight", className)}
        {...props}
      />
    );
  }
);
BentoCardTitle.displayName = "BentoCardTitle";

/** A sentence or two under the title. */
const BentoCardDescription = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="bento-card-description"
      className={cn("text-pretty text-muted-foreground text-sm", className)}
      {...props}
    />
  )
);
BentoCardDescription.displayName = "BentoCardDescription";

export {
  BentoCard,
  BentoCardDescription,
  BentoCardHeader,
  BentoCardMedia,
  BentoCardTitle,
  BentoGrid,
};
