import * as React from "react";

import { cn } from "@/lib/utils";

export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  /** Props for the scrollable wrapper around the table, e.g. a `className` that caps its height. */
  containerProps?: React.HTMLAttributes<HTMLDivElement>;
}

/**
 * A styled native `<table>` inside a wrapper that scrolls horizontally when
 * the columns do not fit, so wide tables never break the page layout.
 *
 * Native semantics are untouched: use `TableCaption` to name the table,
 * `scope` on header cells, and `aria-sort` on sortable columns. A table of
 * plain text has nothing to focus, so when it can overflow make the wrapper
 * keyboard-scrollable through `containerProps` (`tabIndex={0}`, `role="region"`
 * and an `aria-label`); it shows a focus outline when focused.
 */
const Table = React.forwardRef<HTMLTableElement, TableProps>(
  ({ className, containerProps, ...props }, ref) => (
    <div
      data-slot="table-container"
      {...containerProps}
      className={cn(
        "focus-visible:-outline-offset-2 relative w-full overflow-x-auto focus-visible:outline-2 focus-visible:outline-ring/50",
        containerProps?.className
      )}
    >
      <table
        ref={ref}
        data-slot="table"
        className={cn("w-full caption-bottom text-sm", className)}
        {...props}
      />
    </div>
  )
);
Table.displayName = "Table";

const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <thead
    ref={ref}
    data-slot="table-header"
    className={cn("[&_tr]:border-b [&_tr]:hover:bg-transparent", className)}
    {...props}
  />
));
TableHeader.displayName = "TableHeader";

const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tbody
    ref={ref}
    data-slot="table-body"
    className={cn("[&_tr:last-child]:border-0", className)}
    {...props}
  />
));
TableBody.displayName = "TableBody";

const TableFooter = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tfoot
    ref={ref}
    data-slot="table-footer"
    className={cn("border-t bg-muted/50 font-medium [&>tr]:last:border-b-0", className)}
    {...props}
  />
));
TableFooter.displayName = "TableFooter";

/**
 * A table row. Highlights on hover, and takes the selected background when
 * `data-state="selected"` is set on it.
 */
const TableRow = React.forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement>>(
  ({ className, ...props }, ref) => (
    <tr
      ref={ref}
      data-slot="table-row"
      className={cn(
        "border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted",
        className
      )}
      {...props}
    />
  )
);
TableRow.displayName = "TableRow";

/**
 * A header cell (`<th>`). Text is aligned to the start of the line, so it
 * mirrors in RTL. Set `aria-sort` on it when its column is the sorted one.
 */
const TableHead = React.forwardRef<
  HTMLTableCellElement,
  React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <th
    ref={ref}
    data-slot="table-head"
    className={cn(
      "h-10 whitespace-nowrap px-2 text-start align-middle font-medium text-foreground has-[[role=checkbox],input[type=checkbox]]:pe-0 [&>[role=checkbox]]:translate-y-0.5",
      className
    )}
    {...props}
  />
));
TableHead.displayName = "TableHead";

/**
 * A data cell (`<td>`). Content stays on one line, which is what lets the
 * table scroll instead of squashing its columns; add `max-w-*` and `truncate`
 * to a cell to cut long text with an ellipsis, or `whitespace-normal` to wrap.
 */
const TableCell = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <td
    ref={ref}
    data-slot="table-cell"
    className={cn(
      "whitespace-nowrap p-2 align-middle has-[[role=checkbox],input[type=checkbox]]:pe-0 [&>[role=checkbox]]:translate-y-0.5",
      className
    )}
    {...props}
  />
));
TableCell.displayName = "TableCell";

const TableCaption = React.forwardRef<
  HTMLTableCaptionElement,
  React.HTMLAttributes<HTMLTableCaptionElement>
>(({ className, ...props }, ref) => (
  <caption
    ref={ref}
    data-slot="table-caption"
    className={cn("mt-4 text-muted-foreground text-sm", className)}
    {...props}
  />
));
TableCaption.displayName = "TableCaption";

export { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow };
