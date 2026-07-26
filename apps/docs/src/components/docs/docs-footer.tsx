import Link from "next/link";

import { Logo } from "@/components/site/logo";
import { siteConfig, siteUrl } from "@/config/site";

export function DocsFooter() {
  return (
    <footer className="mt-16 border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-10 text-sm text-muted-foreground sm:flex-row sm:px-6">
        <div className="flex items-center gap-3">
          <a href={siteUrl("/")} className="group">
            <Logo />
          </a>
          <span className="text-muted-foreground/60">· Docs</span>
        </div>
        <div className="flex items-center gap-5">
          <a href={siteUrl("/")} className="transition-colors hover:text-foreground">
            Home
          </a>
          <a href={siteUrl("/components")} className="transition-colors hover:text-foreground">
            Components
          </a>
          <Link
            href={siteConfig.links.github}
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-foreground"
          >
            GitHub
          </Link>
        </div>
        <p>© {new Date().getFullYear()} EvaUI · MIT</p>
      </div>
    </footer>
  );
}
