"use client";

import { ArrowRight } from "@/components/icons";
import { Button } from "@evaui/registry/ui/button";
import { ShimmerButton } from "@evaui/registry/ui/shimmer-button";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { InstallCommand } from "@/components/registry/install-command";
import { GradientBars } from "@/components/site/backdrops/gradient-bars";
import { SiteHeader } from "@/components/site/site-header";
import { docsHref } from "@/config/site";
import { usePauseOffscreen } from "@/hooks/use-pause-offscreen";

/*
 * The headline, tagline, install command and buttons rise in one after
 * another. `animate-rise-in` is a CSS animation (globals.css), so the
 * sequence starts with the first paint instead of waiting for hydration, and
 * the largest text on the page is never server-rendered invisible. Each
 * `--rise-delay` below is 0.1s plus 0.09s per step.
 */

const NOTCH_PATH =
  "M0 0.096 V0.982 C0 0.992 0.004 0.9985 0.012 0.9985 H0.988 C0.996 0.9985 1 0.992 1 0.982 V0.096 C1 0.086 0.996 0.08 0.988 0.08 H0.843 C0.835 0.08 0.83 0.073 0.83 0.06 V0.026 C0.83 0.018 0.826 0.012 0.818 0.012 L0.352 0.012 C0.344 0.012 0.339 0.018 0.339 0.026 V0.06 C0.339 0.073 0.334 0.08 0.326 0.08 H0.012 C0.004 0.08 0 0.086 0 0.096 Z";

export function Hero({ componentCount }: { componentCount?: number }) {
  const router = useRouter();
  const panelRef = usePauseOffscreen<HTMLDivElement>();

  return (
    <section className="relative -mt-20 w-full bg-background p-2 sm:p-[1.2%]">
      {/* mask definition (shapes the panel's notched top edge on md+) */}
      <svg width="0" height="0" className="absolute" aria-hidden="true" role="presentation">
        <defs>
          <mask id="heroNotch" maskContentUnits="objectBoundingBox">
            <rect width="1" height="1" fill="black" />
            <path d={NOTCH_PATH} fill="white" />
          </mask>
        </defs>
      </svg>

      <div className="relative isolate min-h-[calc(100svh-1.2rem)] w-full sm:min-h-[calc(100svh-2.4vw)]">
        {/* ---------- panel: rounded card on mobile, notched on md+ ---------- */}
        <div
          ref={panelRef}
          className="absolute inset-0 overflow-hidden rounded-3xl border border-border lg:rounded-none lg:border-0 lg:[-webkit-mask:url(#heroNotch)] lg:[mask:url(#heroNotch)]"
        >
          <div className="absolute inset-0 opacity-55">
            <GradientBars bars={26} />
          </div>
          <div className="pointer-events-none absolute inset-0 bg-grid mask-fade-radial" />
          {/* Drifting glows: transform-only CSS loops, so each blurred disc is
              rasterized once and then moved by the compositor. */}
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 -left-24 size-[26rem] animate-drift rounded-full bg-primary/25 blur-[120px] [--drift-scale:1.1] [--drift-x:60px] [--drift-y:40px] sm:size-[34rem]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute right-0 -bottom-20 size-[24rem] animate-drift rounded-full bg-primary/15 blur-[120px] [--drift-duration:26s] [--drift-scale:1.14] [--drift-x:-50px] [--drift-y:-30px] sm:size-[32rem]"
          />
          <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-background/40 via-transparent to-background/70" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_38%,var(--background)_100%)] opacity-70" />
        </div>

        {/* ---------- notch outline (border) — md+ only ---------- */}
        <svg
          className="pointer-events-none absolute inset-0 z-10 hidden h-full w-full lg:block"
          viewBox="0 0 1 1"
          preserveAspectRatio="none"
          aria-hidden="true"
          role="presentation"
        >
          <path
            d={NOTCH_PATH}
            fill="none"
            stroke="var(--border)"
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <SiteHeader variant="hero" componentCount={componentCount} />

        {/* ---------- content ---------- */}
        <div className="relative z-10 flex min-h-[calc(100svh-1.2rem)] flex-col items-center justify-center px-5 py-24 text-center sm:min-h-[calc(100svh-2.4vw)] sm:px-8">
          <h1 className="animate-rise-in font-display font-bold text-[2.75rem] leading-[0.92] tracking-[-0.02em] [--rise-delay:0.1s] sm:text-6xl md:text-7xl lg:text-8xl xl:text-[8.5rem]">
            <span className="block text-foreground">Own your</span>
            <span className="block text-brand">components.</span>
          </h1>

          <p className="mt-6 animate-rise-in text-pretty font-display font-medium text-base text-muted-foreground tracking-tight [--rise-delay:0.19s] sm:mt-7 sm:text-xl md:text-2xl lg:text-3xl">
            Copy the source. <span className="text-foreground">Own the components.</span>
          </p>

          <div className="mt-8 w-full max-w-md animate-rise-in [--rise-delay:0.28s] sm:mt-10">
            <InstallCommand name="button" />
          </div>

          <div className="mt-6 flex w-full max-w-md animate-rise-in flex-col items-stretch gap-3 [--rise-delay:0.37s] sm:w-auto sm:flex-row sm:items-center sm:justify-center">
            <ShimmerButton size="lg" onClick={() => router.push("/components")}>
              Browse components <ArrowRight className="size-4" />
            </ShimmerButton>
            <Button size="lg" variant="outline" asChild>
              <Link href={docsHref()}>Read the docs</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
