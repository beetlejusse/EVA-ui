"use client";

import * as React from "react";

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  getPaginationRange,
} from "@/components/ui/pagination";

import type { DemoMap } from "./types";

function PaginationDemo() {
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="#page-1" />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#page-1">1</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#page-2" isActive>
            2
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#page-3">3</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#page-12">12</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href="#page-3" />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

const PAGE_COUNT = 24;

function PaginationControlledDemo() {
  const [page, setPage] = React.useState(1);
  const range = getPaginationRange({ page, pageCount: PAGE_COUNT });
  const isFirst = page === 1;
  const isLast = page === PAGE_COUNT;

  const goTo = (next: number) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setPage(Math.min(Math.max(1, next), PAGE_COUNT));
  };

  return (
    <div className="grid w-full gap-3">
      <Pagination aria-label="Search results pages">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href={`?page=${page - 1}`}
              aria-disabled={isFirst || undefined}
              tabIndex={isFirst ? -1 : undefined}
              onClick={goTo(page - 1)}
            />
          </PaginationItem>
          {range.map((item, index) =>
            item === "ellipsis" ? (
              <PaginationItem key={index < range.length / 2 ? "ellipsis-start" : "ellipsis-end"}>
                <PaginationEllipsis />
              </PaginationItem>
            ) : (
              <PaginationItem key={item}>
                <PaginationLink
                  href={`?page=${item}`}
                  aria-label={`Page ${item}`}
                  isActive={item === page}
                  onClick={goTo(item)}
                >
                  {item}
                </PaginationLink>
              </PaginationItem>
            )
          )}
          <PaginationItem>
            <PaginationNext
              href={`?page=${page + 1}`}
              aria-disabled={isLast || undefined}
              tabIndex={isLast ? -1 : undefined}
              onClick={goTo(page + 1)}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
      <p className="text-center text-muted-foreground text-sm" aria-live="polite">
        Showing results {(page - 1) * 10 + 1} to {page * 10} of {PAGE_COUNT * 10}
      </p>
    </div>
  );
}

const SIMPLE_PAGE_COUNT = 5;

function PaginationSimpleDemo() {
  const [page, setPage] = React.useState(2);
  const isFirst = page === 1;
  const isLast = page === SIMPLE_PAGE_COUNT;

  return (
    <Pagination aria-label="Changelog pages" className="max-w-sm">
      <PaginationContent className="w-full justify-between">
        <PaginationItem>
          <PaginationPrevious
            href={`?page=${page - 1}`}
            aria-label="Go to newer entries"
            aria-disabled={isFirst || undefined}
            tabIndex={isFirst ? -1 : undefined}
            className="border border-input shadow-xs"
            onClick={(event) => {
              event.preventDefault();
              setPage((current) => Math.max(1, current - 1));
            }}
          >
            Newer
          </PaginationPrevious>
        </PaginationItem>
        <PaginationItem className="text-muted-foreground text-sm tabular-nums" aria-live="polite">
          Page {page} of {SIMPLE_PAGE_COUNT}
        </PaginationItem>
        <PaginationItem>
          <PaginationNext
            href={`?page=${page + 1}`}
            aria-label="Go to older entries"
            aria-disabled={isLast || undefined}
            tabIndex={isLast ? -1 : undefined}
            className="border border-input shadow-xs"
            onClick={(event) => {
              event.preventDefault();
              setPage((current) => Math.min(SIMPLE_PAGE_COUNT, current + 1));
            }}
          >
            Older
          </PaginationNext>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

const demos: DemoMap = {
  pagination: PaginationDemo,
  "pagination-controlled": PaginationControlledDemo,
  "pagination-simple": PaginationSimpleDemo,
};

export default demos;
