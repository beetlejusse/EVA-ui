"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { AppearanceMenu } from "@/components/appearance-menu";
import { GlobalNav } from "@/components/site/global-nav";
import { LandingActions, LandingMenu } from "@/components/site/landing-nav";
import { MobileNav } from "@/components/site/mobile-nav";

type SiteHeaderVariant = "global" | "hero";

interface SiteHeaderProps {
  variant?: SiteHeaderVariant;
  /** Number of published components, shown beside the Components link. */
  componentCount?: number;
}

function Wordmark({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="EvaUI home"
      className={`rounded-md font-display font-extrabold tracking-tight outline-none transition-opacity duration-200 hover:opacity-80 focus-visible:ring-[3px] focus-visible:ring-ring/50 ${className ?? ""}`}
    >
      Eva<span className="text-brand">UI</span>
    </Link>
  );
}

/**
 * The landing page's header, a design of its own (the other pages use the
 * ruled bar in global-nav.tsx).
 *
 * On large screens the hero panel's top edge is notched: a raised tab runs
 * across the middle, leaving a cut-out on the left and another on the right.
 * The wordmark and the menu stand in the left cut-out, divided by a hairline,
 * and GitHub and the primary action take the right one. The menu's panels
 * drop from the header onto the hero.
 *
 * The percentages mirror the notch path in hero.tsx: the tab spans 33.9% to
 * 83% of the width, and the cut-outs are 8% of the height.
 */
function HeroHeader() {
  return (
    <>
      {/* small screens: a plain row over the rounded panel */}
      <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-4 py-4 sm:px-5 lg:hidden">
        <Wordmark className="text-xl" />
        <div className="flex items-center gap-2">
          <AppearanceMenu />
          <MobileNav />
        </div>
      </div>

      {/* left cut-out: wordmark, a separator, then the menu */}
      <div className="absolute top-0 left-0 z-20 hidden h-[8%] w-[32.6%] items-center gap-3 pb-[0.3%] pl-[0.5%] lg:flex xl:gap-4">
        <Wordmark className="text-2xl xl:text-3xl 2xl:text-4xl" />
        <span aria-hidden className="h-6 w-px shrink-0 bg-border" />
        <LandingMenu compact />
      </div>

      {/* right cut-out: GitHub and the primary action */}
      <div className="absolute top-0 right-0 z-20 hidden h-[8%] w-[15.7%] items-center justify-end pb-[0.3%] lg:flex">
        <LandingActions githubClassName="hidden min-[1440px]:inline-flex" />
      </div>
    </>
  );
}

/**
 * The landing header's second state. The hero carries the header while it is
 * on screen; once the visitor has scrolled past most of it, the same wordmark,
 * menu, and actions return in the same order inside a framed bar. The bar keeps
 * the hero panel's insets, border, and corners, so it reads as the top edge of
 * that panel following the visitor down the page.
 */
function LandingStickyHeader() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setVisible(window.scrollY > window.innerHeight * 0.7);
        ticking = false;
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {visible ? (
          <motion.header
            key="landing-sticky"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-2 top-2 z-50 flex h-14 items-center justify-between gap-4 rounded-2xl border border-border bg-background/80 ps-5 pe-3 shadow-black/20 shadow-lg backdrop-blur-xl backdrop-saturate-150 sm:inset-x-[1.2%]"
          >
            {/* The same order as the hero: wordmark, hairline, menu; actions at the far end. */}
            <div className="flex min-w-0 items-center gap-4">
              <Wordmark className="text-2xl" />
              <span aria-hidden className="hidden h-6 w-px shrink-0 bg-border lg:block" />
              <LandingMenu className="hidden lg:flex" />
            </div>
            <div className="flex items-center gap-1.5">
              <LandingActions className="hidden md:flex" githubClassName="hidden lg:inline-flex" />
              <div className="lg:hidden">
                <MobileNav />
              </div>
            </div>
          </motion.header>
        ) : null}
      </AnimatePresence>
    </MotionConfig>
  );
}

export function SiteHeader({ variant = "global", componentCount }: SiteHeaderProps) {
  const pathname = usePathname();

  if (variant === "hero") return <HeroHeader />;
  if (pathname === "/") return <LandingStickyHeader />;

  return <GlobalNav componentCount={componentCount} />;
}
