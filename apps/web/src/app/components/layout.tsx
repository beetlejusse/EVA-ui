import type { ReactNode } from "react";

import { ComponentNav, MobileComponentNav } from "@/components/registry/component-nav";
import { buildNavGroups } from "@/lib/component-nav";

/**
 * Shared frame for every component page: the catalog navigation on the left,
 * the page on the right.
 *
 * The navigation lives here, in the layout, rather than in the page: a layout
 * stays mounted while you move between components, so the sidebar keeps its
 * scroll position and only the content column is replaced.
 */
export default function ComponentsLayout({ children }: { children: ReactNode }) {
  const groups = buildNavGroups();

  return (
    <div className="w-full px-4 py-8 sm:px-6 lg:px-10">
      <div className="lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10 xl:gap-14">
        <aside className="hidden lg:block">
          <div className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto py-2 pr-2">
            <ComponentNav groups={groups} />
          </div>
        </aside>

        {/* Centered measure inside the remaining width — filled, never stretched.
            A plain <div>: the page's one <main> landmark is in the root layout. */}
        <div className="mx-auto w-full min-w-0 max-w-6xl">
          <div className="mb-6 lg:hidden">
            <MobileComponentNav groups={groups} />
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
