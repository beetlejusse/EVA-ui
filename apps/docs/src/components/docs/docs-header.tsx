"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { AppearanceMenu } from "@/components/appearance-menu";
import { ArrowUpLeft, Github } from "@/components/icons";
import { Logo } from "@/components/site/logo";
import { siteConfig, siteUrl } from "@/config/site";
import { cn } from "@/lib/utils";

export function DocsHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setScrolled(window.scrollY > 8);
        ticking = false;
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300",
        scrolled
          ? "border-border bg-background/70 backdrop-blur-xl"
          : "border-transparent bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-4 sm:px-6">
        <a href={siteUrl("/")} aria-label="EvaUI home" className="flex shrink-0 items-center gap-2">
          <Logo className="text-lg" />
          <span className="hidden rounded border border-border px-1.5 py-0.5 text-[0.6rem] font-medium uppercase tracking-wider text-muted-foreground sm:inline">
            Docs
          </span>
        </a>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Site">
          <Link href="/" className="text-sm font-medium text-foreground">
            Documentation
          </Link>
          <a
            href={siteUrl("/components")}
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Components
          </a>
          <a
            href={siteUrl("/themes")}
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Themes
          </a>
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <AppearanceMenu />
          <Link
            href={siteConfig.links.github}
            target="_blank"
            rel="noreferrer"
            aria-label="EvaUI on GitHub"
            className="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <Github className="size-4" />
          </Link>
          <a
            href={siteUrl("/")}
            className="ml-1.5 hidden items-center gap-1.5 rounded-md border border-border px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent sm:inline-flex"
          >
            <ArrowUpLeft className="size-4" />
            Back to site
          </a>
        </div>
      </div>
    </header>
  );
}
