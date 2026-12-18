"use client";

import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { RouteProgressProvider } from "@/components/providers/route-progress-provider";
import { SearchProvider } from "@/components/site/site-search";
import type { SearchIndex } from "@/lib/search-index";

interface SiteChromeProps {
  header: ReactNode;
  footer: ReactNode;
  searchIndex: SearchIndex;
  children: ReactNode;
}

/**
 * Everything around a page: header, footer, search, and analytics.
 *
 * Pages under `/view/` are the exception. They show one block or template on
 * its own, usually inside a preview frame, so they get no chrome at all: no
 * second header, no search shortcut competing with the parent page, and no
 * page views recorded for a preview.
 */
export function SiteChrome({ header, footer, searchIndex, children }: SiteChromeProps) {
  const pathname = usePathname();
  if (pathname.startsWith("/view/")) return <>{children}</>;

  return (
    <SearchProvider index={searchIndex}>
      <RouteProgressProvider />
      <div className="relative flex min-h-dvh flex-col">
        {header}
        <main id="main" className="flex-1 pt-20">
          {children}
        </main>
        {footer}
      </div>
      <Analytics />
      <SpeedInsights />
    </SearchProvider>
  );
}
