"use client";

import { ArrowLeft, ArrowRight } from "@/components/icons";
import Link from "next/link";
import { usePathname } from "next/navigation";

import type { DocsNavItem } from "@/config/docs";

export function DocsPager({ items }: { items: DocsNavItem[] }) {
  const pathname = usePathname();
  const index = items.findIndex((item) => item.href === pathname);
  if (index === -1) return null;

  const prev = index > 0 ? items[index - 1] : undefined;
  const next = index < items.length - 1 ? items[index + 1] : undefined;

  return (
    <div className="mt-14 flex items-center justify-between gap-4 border-t border-border pt-6">
      {prev ? (
        <Link
          href={prev.href}
          className="group flex flex-col items-start gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <span className="inline-flex items-center gap-1 text-xs">
            <ArrowLeft className="size-3" /> Previous
          </span>
          <span className="font-medium text-foreground">{prev.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link
          href={next.href}
          className="group flex flex-col items-end gap-1 text-right text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <span className="inline-flex items-center gap-1 text-xs">
            Next <ArrowRight className="size-3" />
          </span>
          <span className="font-medium text-foreground">{next.title}</span>
        </Link>
      ) : (
        <span />
      )}
    </div>
  );
}
