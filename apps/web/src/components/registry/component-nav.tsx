"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

export interface ComponentNavGroup {
  category: string;
  items: { name: string; title: string; isNew?: boolean }[];
}

/**
 * Horizontal component switcher for small screens (the sidebar is hidden there).
 * A scrolling row of pills, active one filled.
 */
export function MobileComponentNav({ groups }: { groups: ComponentNavGroup[] }) {
  const pathname = usePathname();
  const items = groups.flatMap((g) => g.items);

  return (
    <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden">
      {items.map((item) => {
        const href = `/components/${item.name}`;
        const active = pathname === href;
        return (
          <Link
            key={item.name}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-sm transition-colors",
              active
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card/60 text-muted-foreground hover:text-foreground"
            )}
          >
            {item.title}
          </Link>
        );
      })}
    </div>
  );
}

/**
 * Docs-style component navigation for the detail pages — grouped by category
 * with the current component highlighted (reactbits/canvasui pattern).
 */
export function ComponentNav({ groups }: { groups: ComponentNavGroup[] }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Components" className="space-y-7 text-sm">
      {groups.map((group) => (
        <div key={group.category}>
          <p className="mb-2 font-medium text-[0.7rem] text-muted-foreground/70 uppercase tracking-[0.18em]">
            {group.category}
          </p>
          <ul className="space-y-0.5 border-border/60 border-l">
            {group.items.map((item) => {
              const href = `/components/${item.name}`;
              const active = pathname === href;
              return (
                <li key={item.name}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "-ml-px block border-l-2 py-1.5 pl-4 transition-colors",
                      active
                        ? "border-primary font-medium text-foreground"
                        : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
                    )}
                  >
                    {item.title}
                    {item.isNew ? (
                      <span className="ml-2 inline-block size-1.5 rounded-full bg-brand align-middle">
                        <span className="sr-only">, new</span>
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
