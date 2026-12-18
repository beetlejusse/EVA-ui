"use client";

import { ArrowDown01Icon, ArrowUp01Icon, UnfoldMoreIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import type { DemoMap } from "./types";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const statusVariant = {
  Paid: "success",
  Pending: "warning",
  Overdue: "destructive",
} as const;

type InvoiceStatus = keyof typeof statusVariant;

const invoices: { id: string; status: InvoiceStatus; method: string; amount: number }[] = [
  { id: "INV-1042", status: "Paid", method: "Credit card", amount: 250 },
  { id: "INV-1043", status: "Pending", method: "Bank transfer", amount: 1150 },
  { id: "INV-1044", status: "Paid", method: "Credit card", amount: 350 },
  { id: "INV-1045", status: "Overdue", method: "Invoice", amount: 4500 },
  { id: "INV-1046", status: "Paid", method: "Bank transfer", amount: 550 },
];

function TableDemo() {
  const total = invoices.reduce((sum, invoice) => sum + invoice.amount, 0);
  return (
    <div className="w-full max-w-xl">
      <Table>
        <TableCaption>Invoices issued in March 2026.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Invoice</TableHead>
            <TableHead scope="col">Status</TableHead>
            <TableHead scope="col">Method</TableHead>
            <TableHead scope="col" className="text-end">
              Amount
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((invoice) => (
            <TableRow key={invoice.id}>
              <TableHead scope="row">{invoice.id}</TableHead>
              <TableCell>
                <Badge variant={statusVariant[invoice.status]}>{invoice.status}</Badge>
              </TableCell>
              <TableCell>{invoice.method}</TableCell>
              <TableCell className="text-end tabular-nums">
                {currency.format(invoice.amount)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableHead scope="row" colSpan={3}>
              Total
            </TableHead>
            <TableCell className="text-end tabular-nums">{currency.format(total)}</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  );
}

type SortColumn = "customer" | "amount";
type SortDirection = "ascending" | "descending";

const orders: { id: string; customer: string; email: string; plan: string; amount: number }[] = [
  { id: "ord-7301", customer: "Ada Lovelace", email: "ada@evaui.dev", plan: "Team", amount: 480 },
  { id: "ord-7302", customer: "Grace Hopper", email: "grace@evaui.dev", plan: "Pro", amount: 96 },
  {
    id: "ord-7303",
    customer: "Katherine Johnson",
    email: "katherine@evaui.dev",
    plan: "Enterprise",
    amount: 2400,
  },
  {
    id: "ord-7304",
    customer: "Margaret Hamilton",
    email: "margaret@evaui.dev",
    plan: "Team",
    amount: 480,
  },
  { id: "ord-7305", customer: "Hedy Lamarr", email: "hedy@evaui.dev", plan: "Pro", amount: 144 },
];

function TableDataTableDemo() {
  const [sort, setSort] = React.useState<{ column: SortColumn; direction: SortDirection }>({
    column: "customer",
    direction: "ascending",
  });
  const [selected, setSelected] = React.useState<ReadonlySet<string>>(() => new Set(["ord-7302"]));

  const rows = React.useMemo(() => {
    const sign = sort.direction === "ascending" ? 1 : -1;
    return [...orders].sort((a, b) =>
      sort.column === "amount"
        ? (a.amount - b.amount) * sign
        : a.customer.localeCompare(b.customer) * sign
    );
  }, [sort]);

  const allSelected = selected.size === orders.length;
  const someSelected = selected.size > 0 && !allSelected;

  const toggleSort = (column: SortColumn) => {
    setSort((current) => ({
      column,
      direction:
        current.column === column && current.direction === "ascending" ? "descending" : "ascending",
    }));
  };

  const toggleRow = (id: string) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const sortIcon = (column: SortColumn) => {
    if (sort.column !== column) return UnfoldMoreIcon;
    return sort.direction === "ascending" ? ArrowUp01Icon : ArrowDown01Icon;
  };

  return (
    <div className="grid w-full max-w-2xl gap-3">
      <div className="overflow-hidden rounded-md border">
        <Table aria-label="Orders">
          <TableHeader>
            <TableRow>
              <TableHead scope="col" className="ps-3">
                <input
                  type="checkbox"
                  className="block size-4 accent-primary"
                  aria-label="Select all orders"
                  checked={allSelected}
                  ref={(input) => {
                    if (input) input.indeterminate = someSelected;
                  }}
                  onChange={() =>
                    setSelected(allSelected ? new Set() : new Set(orders.map((order) => order.id)))
                  }
                />
              </TableHead>
              <TableHead
                scope="col"
                aria-sort={sort.column === "customer" ? sort.direction : undefined}
              >
                <Button
                  variant="ghost"
                  size="sm"
                  className="-ms-3"
                  onClick={() => toggleSort("customer")}
                >
                  Customer
                  <HugeiconsIcon icon={sortIcon("customer")} strokeWidth={2} aria-hidden="true" />
                </Button>
              </TableHead>
              <TableHead scope="col">Email</TableHead>
              <TableHead scope="col">Plan</TableHead>
              <TableHead
                scope="col"
                className="text-end"
                aria-sort={sort.column === "amount" ? sort.direction : undefined}
              >
                <Button
                  variant="ghost"
                  size="sm"
                  className="-me-3"
                  onClick={() => toggleSort("amount")}
                >
                  Amount
                  <HugeiconsIcon icon={sortIcon("amount")} strokeWidth={2} aria-hidden="true" />
                </Button>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((order) => {
              const isSelected = selected.has(order.id);
              return (
                <TableRow key={order.id} data-state={isSelected ? "selected" : undefined}>
                  <TableCell className="ps-3">
                    <input
                      type="checkbox"
                      className="block size-4 accent-primary"
                      aria-label={`Select ${order.customer}`}
                      checked={isSelected}
                      onChange={() => toggleRow(order.id)}
                    />
                  </TableCell>
                  <TableCell className="font-medium">{order.customer}</TableCell>
                  <TableCell className="max-w-40 truncate text-muted-foreground">
                    {order.email}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{order.plan}</Badge>
                  </TableCell>
                  <TableCell className="text-end tabular-nums">
                    {currency.format(order.amount)}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-muted-foreground text-sm" aria-live="polite">
          {selected.size} of {orders.length} orders selected
        </p>
        <Button
          variant="outline"
          size="sm"
          disabled={selected.size === 0}
          onClick={() => setSelected(new Set())}
        >
          Clear selection
        </Button>
      </div>
    </div>
  );
}

const deployStatus = {
  Ready: "success",
  Building: "info",
  Failed: "destructive",
} as const;

const deployments: {
  id: string;
  commit: string;
  branch: string;
  status: keyof typeof deployStatus;
  duration: string;
}[] = [
  {
    id: "dpl-9f31",
    commit: "Add the carousel component with dots and keyboard support",
    branch: "main",
    status: "Building",
    duration: "0m 41s",
  },
  {
    id: "dpl-9f30",
    commit: "Fix avatar group ring color on card surfaces",
    branch: "main",
    status: "Ready",
    duration: "1m 12s",
  },
  {
    id: "dpl-9f2c",
    commit: "Document the timeline orientation prop",
    branch: "docs/timeline",
    status: "Ready",
    duration: "58s",
  },
  {
    id: "dpl-9f29",
    commit: "Upgrade Tailwind CSS and regenerate the registry",
    branch: "chore/deps",
    status: "Failed",
    duration: "2m 04s",
  },
  {
    id: "dpl-9f21",
    commit: "Make table headers sticky inside a capped container",
    branch: "main",
    status: "Ready",
    duration: "1m 09s",
  },
  {
    id: "dpl-9f1e",
    commit: "Add empty states to the search results page",
    branch: "feat/empty",
    status: "Ready",
    duration: "1m 17s",
  },
  {
    id: "dpl-9f18",
    commit: "Tighten kbd spacing inside tooltips",
    branch: "main",
    status: "Ready",
    duration: "1m 02s",
  },
  {
    id: "dpl-9f12",
    commit: "Initial registry build pipeline",
    branch: "main",
    status: "Ready",
    duration: "1m 31s",
  },
];

function TableStickyHeaderDemo() {
  return (
    <Table
      containerProps={{
        className: "max-h-64 max-w-2xl rounded-md border bg-background",
        role: "region",
        "aria-label": "Deployment history",
        tabIndex: 0,
      }}
    >
      <TableHeader className="[&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:bg-background [&_th]:shadow-[inset_0_-1px_0_var(--border)]">
        <TableRow>
          <TableHead scope="col" className="ps-3">
            Commit
          </TableHead>
          <TableHead scope="col">Branch</TableHead>
          <TableHead scope="col">Status</TableHead>
          <TableHead scope="col" className="pe-3 text-end">
            Duration
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {deployments.map((deployment) => (
          <TableRow key={deployment.id}>
            <TableCell className="max-w-56 truncate ps-3 font-medium" title={deployment.commit}>
              {deployment.commit}
            </TableCell>
            <TableCell className="font-mono text-muted-foreground text-xs">
              {deployment.branch}
            </TableCell>
            <TableCell>
              <Badge variant={deployStatus[deployment.status]}>{deployment.status}</Badge>
            </TableCell>
            <TableCell className="pe-3 text-end text-muted-foreground tabular-nums">
              {deployment.duration}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

const demos: DemoMap = {
  table: TableDemo,
  "table-data-table": TableDataTableDemo,
  "table-sticky-header": TableStickyHeaderDemo,
};

export default demos;
