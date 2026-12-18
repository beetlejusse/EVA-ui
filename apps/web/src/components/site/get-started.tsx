"use client";

import { ArrowUpRight } from "@/components/icons";
import { Button } from "@evaui/registry";
import { motion } from "motion/react";
import Link from "next/link";

import { SplitHeading } from "@/components/motion/split-heading";
import { InstallCommand } from "@/components/registry/install-command";
import { GradientBars } from "@/components/site/backdrops/gradient-bars";
import { docsHref } from "@/config/site";

export function GetStarted() {
  return (
    <section id="get-started" className="relative w-full px-2 sm:px-3">
      <div className="relative overflow-hidden rounded-[2rem] border border-border px-6 py-28 md:py-40">
        {/* backdrop */}
        <div className="absolute inset-0 opacity-45">
          <GradientBars bars={22} />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-grid mask-fade-radial" />
        <div className="pointer-events-none absolute top-1/2 left-1/2 size-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/15 blur-[140px]" />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-background/50 via-transparent to-background/70" />

        <div className="relative z-10 mx-auto max-w-4xl text-center">
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            className="mb-6 inline-flex items-center gap-3 text-xs font-medium uppercase tracking-[0.3em] text-brand"
          >
            <span className="h-px w-8 bg-brand" />
            Get started / 02
            <span className="h-px w-8 bg-brand" />
          </motion.span>

          <SplitHeading
            as="h2"
            className="text-5xl font-bold leading-[0.98] tracking-[-0.015em] sm:text-6xl md:text-7xl"
            segments={[
              { text: "Ship something" },
              { break: true },
              { text: "worth owning.", accent: true },
            ]}
          />

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="mx-auto mt-8 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            One command, and the components are yours to keep.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.8, delay: 0.25 }}
            className="mx-auto mt-10 max-w-md"
          >
            <InstallCommand name="shimmer-button" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.8, delay: 0.35 }}
            className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center"
          >
            <Button size="lg" asChild>
              <Link href="/components">Browse components</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href={docsHref("/installation")} className="inline-flex items-center gap-2">
                Installation guide
                <ArrowUpRight size={16} />
              </Link>
            </Button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
