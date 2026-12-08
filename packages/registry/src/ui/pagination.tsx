import { ArrowLeft01Icon, ArrowRight01Icon, MoreHorizontalIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { type ButtonProps, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface PaginationRangeOptions {
  /** The current page, counted from 1. Clamped into `1..pageCount`. */
  page: number;
  /** Total number of pages. */
  pageCount: number;
  /** Pages shown on each side of the current page. */
  siblingCount?: number;
  /** Pages always shown at the start and at the end. */
  boundaryCount?: number;
}

export type PaginationRangeItem = number | "ellipsis";

function toInteger(value: number, fallback: number) {
  return Number.isFinite(value) ? Math.floor(value) : fallback;
}

function pageSpan(start: number, end: number) {
  return Array.from({ length: Math.max(0, end - start + 1) }, (_, offset) => start + offset);
}

/**
 * Compute the windowed list of pages to render: the boundary pages, the
 * current page with its siblings, and an `"ellipsis"` wherever pages are
 * skipped.
 *
 * The list keeps a constant length as the current page moves (an ellipsis is
 * swapped for the single page it would hide), so the controls do not shift
 * under the pointer. A pure function with no hooks: call it on the server or
 * the client.
 */
function getPaginationRange({
  page,
  pageCount,
  siblingCount = 1,
  boundaryCount = 1,
}: PaginationRangeOptions): PaginationRangeItem[] {
  const count = Math.max(0, toInteger(pageCount, 0));
  if (count === 0) return [];

  const siblings = Math.max(0, toInteger(siblingCount, 1));
  const boundaries = Math.max(0, toInteger(boundaryCount, 1));
  const current = Math.min(Math.max(1, toInteger(page, 1)), count);

  const startPages = pageSpan(1, Math.min(boundaries, count));
  const endPages = pageSpan(Math.max(count - boundaries + 1, boundaries + 1), count);

  const siblingsStart = Math.max(
    Math.min(current - siblings, count - boundaries - siblings * 2 - 1),
    boundaries + 2
  );
  const siblingsEnd = Math.min(
    Math.max(current + siblings, boundaries + siblings * 2 + 2),
    count - boundaries - 1
  );

  const range: PaginationRangeItem[] = [...startPages];

  if (siblingsStart > boundaries + 2) range.push("ellipsis");
  else if (boundaries + 1 < count - boundaries) range.push(boundaries + 1);

  range.push(...pageSpan(siblingsStart, siblingsEnd));

  if (siblingsEnd < count - boundaries - 1) range.push("ellipsis");
  else if (count - boundaries > boundaries) range.push(count - boundaries);

  range.push(...endPages);
  return range;
}

export type PaginationProps = React.ComponentPropsWithoutRef<"nav">;

/**
 * Page navigation: previous, next, and numbered links.
 *
 * Renders a `<nav>` landmark labelled "Pagination" around a list of links
 * styled as buttons. Pure markup with no client JavaScript, so it works in
 * server components; pair it with `getPaginationRange` to decide which pages
 * to show. Pass `aria-label` to translate the label or to tell two
 * paginations on one page apart.
 */
const Pagination = React.forwardRef<HTMLElement, PaginationProps>(
  ({ className, ...props }, ref) => (
    <nav
      ref={ref}
      aria-label="Pagination"
      data-slot="pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    />
  )
);
Pagination.displayName = "Pagination";

export type PaginationContentProps = React.ComponentPropsWithoutRef<"ul">;

/** The list of pagination items. Wraps onto a second line on narrow screens. */
const PaginationContent = React.forwardRef<HTMLUListElement, PaginationContentProps>(
  ({ className, ...props }, ref) => (
    <ul
      ref={ref}
      data-slot="pagination-content"
      className={cn("flex flex-wrap items-center justify-center gap-1", className)}
      {...props}
    />
  )
);
PaginationContent.displayName = "PaginationContent";

export type PaginationItemProps = React.ComponentPropsWithoutRef<"li">;

const PaginationItem = React.forwardRef<HTMLLIElement, PaginationItemProps>(
  ({ className, ...props }, ref) => (
    <li ref={ref} data-slot="pagination-item" className={cn(className)} {...props} />
  )
);
PaginationItem.displayName = "PaginationItem";

export interface PaginationLinkProps extends React.ComponentPropsWithoutRef<"a"> {
  /** Marks the link as the current page: outlined, and announced through `aria-current="page"`. */
  isActive?: boolean;
  /** Button size preset. `icon` is a square for a page number. */
  size?: ButtonProps["size"];
}

/**
 * A link to one page, styled as a button.
 *
 * To disable a link (previous on the first page, next on the last), set
 * `aria-disabled="true"` and `tabIndex={-1}`: it dims, ignores the pointer,
 * and leaves the tab order.
 */
const PaginationLink = React.forwardRef<HTMLAnchorElement, PaginationLinkProps>(
  ({ children, className, href, isActive = false, size = "icon", ...props }, ref) => (
    <a
      ref={ref}
      href={href}
      aria-current={isActive ? "page" : undefined}
      data-slot="pagination-link"
      data-active={isActive ? "" : undefined}
      className={cn(
        buttonVariants({ variant: isActive ? "outline" : "ghost", size }),
        "tabular-nums aria-disabled:pointer-events-none aria-disabled:opacity-50",
        className
      )}
      {...props}
    >
      {children}
    </a>
  )
);
PaginationLink.displayName = "PaginationLink";

/**
 * The link to the previous page. The label collapses to the arrow on small
 * screens and the arrow flips in right-to-left layouts. Children replace the
 * "Previous" text; translate `aria-label` along with it.
 */
const PaginationPrevious = React.forwardRef<HTMLAnchorElement, PaginationLinkProps>(
  ({ children, className, ...props }, ref) => (
    <PaginationLink
      ref={ref}
      aria-label="Go to previous page"
      size="default"
      className={cn("gap-1", className)}
      {...props}
    >
      <HugeiconsIcon
        icon={ArrowLeft01Icon}
        strokeWidth={2}
        aria-hidden="true"
        className="rtl:rotate-180"
      />
      <span className="hidden sm:block">{children ?? "Previous"}</span>
    </PaginationLink>
  )
);
PaginationPrevious.displayName = "PaginationPrevious";

/**
 * The link to the next page. The label collapses to the arrow on small
 * screens and the arrow flips in right-to-left layouts. Children replace the
 * "Next" text; translate `aria-label` along with it.
 */
const PaginationNext = React.forwardRef<HTMLAnchorElement, PaginationLinkProps>(
  ({ children, className, ...props }, ref) => (
    <PaginationLink
      ref={ref}
      aria-label="Go to next page"
      size="default"
      className={cn("gap-1", className)}
      {...props}
    >
      <span className="hidden sm:block">{children ?? "Next"}</span>
      <HugeiconsIcon
        icon={ArrowRight01Icon}
        strokeWidth={2}
        aria-hidden="true"
        className="rtl:rotate-180"
      />
    </PaginationLink>
  )
);
PaginationNext.displayName = "PaginationNext";

export type PaginationEllipsisProps = React.ComponentPropsWithoutRef<"span">;

/**
 * Marks a run of skipped pages. The dots are decorative; the visually hidden
 * "More pages" is what screen readers announce.
 */
const PaginationEllipsis = React.forwardRef<HTMLSpanElement, PaginationEllipsisProps>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      data-slot="pagination-ellipsis"
      className={cn("flex size-9 items-center justify-center text-muted-foreground", className)}
      {...props}
    >
      <HugeiconsIcon
        icon={MoreHorizontalIcon}
        strokeWidth={2}
        aria-hidden="true"
        className="size-4"
      />
      <span className="sr-only">More pages</span>
    </span>
  )
);
PaginationEllipsis.displayName = "PaginationEllipsis";

export {
  getPaginationRange,
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
};
