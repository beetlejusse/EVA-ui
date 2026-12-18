"use client";

import { ArrowUpRight } from "@/components/icons";
import { motion } from "motion/react";
import Link from "next/link";
import type { ReactNode } from "react";

import { SplitHeading } from "@/components/motion/split-heading";
import { Spotlight } from "@/components/motion/spotlight";
import { getDemo } from "@/components/registry/demos";
import { SidebarAppShell, SidebarV2AppShell } from "@/components/registry/sidebar-demos";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Components that need a full row to render at a believable size. */
const WIDE = new Set(["navbar", "marquee"]);

/**
 * Demos with nothing to click that read best edge to edge: they span the card
 * and stay underneath its link.
 */
const BLEED = new Set(["marquee"]);

/**
 * Whole-app components can't fit a card at 1:1, so instead of their docs demo
 * the card shows the real shell zoomed out as a static miniature.
 */
const MINIATURES: Record<string, ReactNode> = {
  sidebar: <SidebarAppShell />,
  "sidebar-v2": <SidebarV2AppShell />,
};

function Stage({ name, wide }: { name: string; wide: boolean }) {
  const miniature = MINIATURES[name];
  const bleed = BLEED.has(name);

  return (
    <div
      className={cn(
        "relative flex items-center justify-center",
        miniature
          ? "h-72 overflow-hidden px-6 pt-6 sm:px-8 sm:pt-8"
          : bleed
            ? "py-14 sm:py-20"
            : wide
              ? "p-4 sm:p-8"
              : "h-72 p-8"
      )}
    >
      <div className="pointer-events-none absolute inset-0 bg-grid mask-fade-radial" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_0%,color-mix(in_oklch,var(--primary)_14%,transparent),transparent)]" />

      {miniature ? (
        <div
          aria-hidden
          inert
          className="relative h-full w-full translate-y-2 overflow-hidden rounded-t-2xl border border-border border-b-0 shadow-2xl shadow-black/20 transition-transform duration-500 ease-out group-hover:translate-y-0"
        >
          {/* `zoom` (unlike a transform) re-lays the shell out on a larger
              virtual canvas, so it keeps its desktop proportions. */}
          <div className="h-full w-full [zoom:0.4] sm:[zoom:0.5]">{miniature}</div>
        </div>
      ) : (
        // Interactive demos sit above the card's stretched link so they stay usable.
        <div
          className={cn(
            "relative",
            bleed ? "w-full min-w-0" : wide ? "z-30 w-full max-w-3xl" : "z-30 scale-110"
          )}
        >
          {getDemo(name)}
        </div>
      )}
    </div>
  );
}

/** The slice of a registry entry a showcase card needs. */
export interface ShowcaseEntry {
  name: string;
  title: string;
  description: string;
  type: string;
  category: string;
}

/**
 * The landing page's component showcase. The entries are picked on the server
 * (see app/page.tsx) and passed in, so the registry manifest itself never
 * ships in this client bundle.
 */
export function ComponentsSection({ entries }: { entries: ShowcaseEntry[] }) {
  return (
    <section id="components" className="relative w-full px-2 sm:px-3">
      <div className="relative overflow-hidden rounded-[2rem] border border-border bg-linear-to-b from-card to-background px-5 py-20 sm:px-8 md:px-12 md:py-28">
        <div className="pointer-events-none absolute inset-0 bg-grid mask-fade-radial" />
        <div className="pointer-events-none absolute -left-32 top-0 size-[26rem] rounded-full bg-primary/10 blur-[130px]" />
        <div className="pointer-events-none absolute -right-32 bottom-0 size-[26rem] rounded-full bg-primary/10 blur-[130px]" />

        <div className="relative z-10 mx-auto max-w-6xl">
          {/* header */}
          <div className="mb-14 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-xl">
              <span className="mb-4 inline-flex items-center gap-3 text-xs font-medium uppercase tracking-[0.3em] text-brand">
                <span className="h-px w-8 bg-brand" />
                Components / 01
              </span>
              <SplitHeading
                as="h2"
                className="text-4xl font-semibold leading-[1.02] tracking-[-0.015em] sm:text-5xl md:text-6xl"
                segments={[{ text: "Built to be" }, { text: "copied.", accent: true }]}
              />
              <p className="mt-5 text-base leading-relaxed text-muted-foreground">
                Real, interactive components — copy any of them in seconds.
              </p>
            </div>
            <Link
              href="/components"
              className="glass group inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              Browse all
              <ArrowUpRight
                size={16}
                className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
          </div>

          {/* cards */}
          <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
            {entries.map((entry, i) => {
              const { name, title, description, type } = entry;
              const wide = WIDE.has(name);

              return (
                <motion.div
                  key={name}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.7, delay: (i % 2) * 0.1, ease: EASE }}
                  className={cn(wide && "md:col-span-2")}
                >
                  <Spotlight className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card transition-colors duration-300 hover:border-primary/40">
                    <Stage name={name} wide={wide} />

                    {/* meta */}
                    <div className="relative flex items-end justify-between gap-6 border-t border-border p-6 sm:p-7">
                      <div className="min-w-0">
                        <div className="mb-2.5 flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                          <span>{entry.category}</span>
                          <span className="size-1 rounded-full bg-brand" />
                          <span>{type.replace("registry:", "")}</span>
                        </div>
                        <h3 className="font-display text-2xl font-semibold tracking-tight">
                          {title}
                        </h3>
                        <p className="mt-2 line-clamp-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
                          {description}
                        </p>
                      </div>
                      <span
                        aria-hidden
                        className="grid size-10 shrink-0 place-items-center rounded-full border border-border text-muted-foreground transition-colors duration-300 group-hover:border-transparent group-hover:bg-brand group-hover:text-brand-foreground"
                      >
                        <ArrowUpRight
                          size={18}
                          className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        />
                      </span>
                    </div>

                    {/* Stretched link: the whole card navigates, without nesting
                        the live demo's buttons inside an anchor. */}
                    <Link
                      href={`/components/${name}`}
                      className="absolute inset-0 z-20 rounded-3xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60 focus-visible:ring-inset"
                    >
                      <span className="sr-only">View {title}</span>
                    </Link>
                  </Spotlight>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
