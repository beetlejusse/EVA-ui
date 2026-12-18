"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { mainNav } from "@/config/site";
import { cn } from "@/lib/utils";

export function MainNav() {
  const pathname = usePathname();

  return (
    <nav className="hidden items-center gap-0.5 md:flex" aria-label="Main">
      {mainNav.map((item) => {
        const active =
          !item.external && (pathname === item.href || pathname.startsWith(`${item.href}/`));
        const className = cn(
          "rounded-lg px-3 py-1.5 font-medium font-nav text-sm transition-colors",
          active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
        );
        return item.external ? (
          <a key={item.href} href={item.href} className={className}>
            {item.title}
          </a>
        ) : (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={className}
          >
            {item.title}
          </Link>
        );
      })}
    </nav>
  );
}
