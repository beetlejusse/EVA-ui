"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { preloadDemos } from "@/components/registry/registry-demo";
import { cn } from "@/lib/utils";

export interface ComponentNavGroup {
  category: string;
  items: { name: string; title: string; isNew?: boolean }[];
}

/** Start fetching a component's demos as soon as the visitor reaches for its link. */
function preloadProps(name: string) {
  const preload = () => void preloadDemos(name);
  return { onPointerEnter: preload, onFocus: preload, onTouchStart: preload };
}

/**
 * Once the current page has settled, fetch the demos of the components either
 * side of it, so stepping through the catalog in order never waits.
 */
function usePreloadNeighbors(groups: ComponentNavGroup[], pathname: string) {
  useEffect(() => {
    const items = groups.flatMap((g) => g.items);
    const index = items.findIndex((item) => pathname === `/components/${item.name}`);
    if (index === -1) return;
    const neighbors = [items[index + 1], items[index - 1]].filter(
      (item): item is (typeof items)[number] => item !== undefined
    );
    const run = () => {
      for (const item of neighbors) void preloadDemos(item.name);
    };
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(run, { timeout: 3000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(run, 1200);
    return () => clearTimeout(id);
  }, [groups, pathname]);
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
            {...preloadProps(item.name)}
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
  usePreloadNeighbors(groups, pathname);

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
                    {...preloadProps(item.name)}
                    className={cn(
                      "-ml-px block border-l-2 py-1.5 pl-4 transition-colors",
                      active
                        ? "border-primary font-medium text-foreground"
                        : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
                    )}
                  >
                    {item.title}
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
