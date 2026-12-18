"use client";

import Link from "next/link";

import { ArrowUpRight } from "@/components/icons";
import { RevealGroup } from "@/components/motion/reveal";
import { SplitHeading } from "@/components/motion/split-heading";
import { RegistryDemo } from "@/components/registry/registry-demo";

export interface ShowcaseItem {
  name: string;
  title: string;
  category: string;
}

export interface ShowcaseCategory {
  category: string;
  count: number;
  /** First component of the category: where its chip links to. */
  href: string;
}

interface ShowcaseSectionProps {
  /** Components whose live demos fill the wall, in display order. */
  items: ShowcaseItem[];
  categories: ShowcaseCategory[];
  /** Total number of published components. */
  total: number;
}

/**
 * The landing page's component wall: a masonry of real, interactive demos,
 * each lazy-loaded from the shared demo modules (the same ones the component
 * pages use), so nothing here is a screenshot and nothing can drift from the
 * library. The data is picked on the server and passed in.
 */
export function ShowcaseSection({ items, categories, total }: ShowcaseSectionProps) {
  return (
    <section id="components" className="relative w-full px-2 sm:px-3">
      <div className="relative overflow-hidden rounded-[2rem] border border-border bg-linear-to-b from-card to-background px-5 py-20 sm:px-8 md:px-12 md:py-28">
        <div className="pointer-events-none absolute inset-0 bg-grid mask-fade-radial" />
        <div className="pointer-events-none absolute -left-32 top-0 size-[26rem] rounded-full bg-primary/10 blur-[130px]" />

        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="mb-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <span className="mb-4 inline-flex items-center gap-3 font-medium text-brand text-xs uppercase tracking-[0.3em]">
                <span className="h-px w-8 bg-brand" />
                Components / 01
              </span>
              <SplitHeading
                as="h2"
                className="font-semibold text-4xl leading-[1.02] tracking-[-0.015em] sm:text-5xl md:text-6xl"
                segments={[
                  { text: `${total} components.` },
                  { break: true },
                  { text: "Try them right here.", accent: true },
                ]}
              />
              <p className="mt-5 max-w-xl text-base text-muted-foreground leading-relaxed">
                Nothing below is a screenshot. Every card is the real component, running the same
                code you get when you install it.
              </p>
            </div>
            <Link
              href="/components"
              className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-foreground px-6 py-3 font-semibold text-background text-sm transition-colors duration-300 hover:bg-brand hover:text-brand-foreground"
            >
              Browse all {total}
              <ArrowUpRight
                size={16}
                className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
          </div>

          {/* categories */}
          <ul className="mb-10 flex flex-wrap gap-2 font-mono text-[0.7rem] uppercase tracking-[0.14em]">
            {categories.map(({ category, count, href }) => (
              <li key={category}>
                <Link
                  href={href}
                  className="inline-flex items-center gap-2 rounded-md border border-border/70 bg-background/50 px-3 py-1.5 text-muted-foreground transition-colors duration-200 hover:border-border hover:bg-accent/50 hover:text-foreground"
                >
                  {category}
                  <span className="text-brand tabular-nums">{count}</span>
                </Link>
              </li>
            ))}
          </ul>

          {/* the wall */}
          <RevealGroup stagger={0.05} className="columns-1 gap-4 md:columns-2 xl:columns-3">
            {items.map((item) => (
              <article
                key={item.name}
                className="mb-4 break-inside-avoid overflow-hidden rounded-2xl border border-border bg-card/70 transition-colors duration-300 hover:border-primary/40"
              >
                <header className="flex items-center justify-between gap-4 border-border/70 border-b px-4 py-2.5 font-mono text-[0.68rem] uppercase tracking-[0.14em]">
                  <span className="truncate text-muted-foreground">
                    {item.category} <span className="text-muted-foreground/40">/</span>{" "}
                    <span className="text-foreground">{item.title}</span>
                  </span>
                  <Link
                    href={`/components/${item.name}`}
                    aria-label={`View ${item.title}`}
                    className="group/link inline-flex shrink-0 items-center gap-1 text-muted-foreground transition-colors duration-200 hover:text-brand"
                  >
                    View
                    <ArrowUpRight
                      size={12}
                      className="transition-transform duration-200 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
                    />
                  </Link>
                </header>
                <div className="flex min-h-40 items-center justify-center p-6">
                  <RegistryDemo component={item.name} name={item.name} />
                </div>
              </article>
            ))}
          </RevealGroup>
        </div>
      </div>
    </section>
  );
}
