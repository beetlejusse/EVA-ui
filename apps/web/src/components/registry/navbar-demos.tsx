"use client";

import { Button } from "@evaui/registry/ui/button";
import { Navbar, type NavbarGroup } from "@evaui/registry/ui/navbar";
import { ShimmerButton } from "@evaui/registry/ui/shimmer-button";
import type { ReactNode } from "react";

/*
 * Navbar demos. The component overlays its expanded cards rather than pushing
 * content, so each demo frames it over a mock hero — the same way a landing
 * page would — and stays fully interactive (click the hamburger).
 *
 * The page already wraps these in <PreviewStage>, so no extra stage here.
 */

/** A skeleton hero, so the floating bar has something to float over. */
function LandingMock({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-border/50 bg-linear-to-b from-muted/50 to-transparent">
      <div className="flex justify-center px-3 pt-3">{children}</div>
      <div aria-hidden className="flex flex-col items-center gap-4 px-6 pt-16 pb-12">
        <div className="h-2 w-28 rounded-full bg-foreground/10" />
        <div className="h-7 w-[70%] max-w-md rounded-lg bg-foreground/10" />
        <div className="h-7 w-[45%] max-w-sm rounded-lg bg-foreground/7" />
        <div className="mt-2 flex gap-3">
          <div className="h-8 w-24 rounded-full bg-foreground/10" />
          <div className="h-8 w-24 rounded-full bg-foreground/6" />
        </div>
      </div>
    </div>
  );
}

export function NavbarDemo() {
  return (
    <LandingMock>
      <Navbar cta={<Button size="sm">Get started</Button>} />
    </LandingMock>
  );
}

const darkGroups: NavbarGroup[] = [
  {
    id: "resources",
    label: "Resources",
    bgColor: "#171717",
    textColor: "#fafafa",
    links: [
      { id: "docs", label: "Documentation", href: "/docs" },
      { id: "guides", label: "Guides", href: "/guides" },
      { id: "api", label: "API reference", href: "/api" },
    ],
  },
  {
    id: "community",
    label: "Community",
    bgColor: "#4338ca",
    textColor: "#ffffff",
    links: [
      { id: "github", label: "GitHub", href: "https://github.com" },
      { id: "discord", label: "Discord", href: "#discord" },
    ],
  },
];

export function NavbarCustomGroupsDemo() {
  return (
    <LandingMock>
      <Navbar
        baseColor="#0a0a0a"
        menuColor="#fafafa"
        groups={darkGroups}
        logo={<span className="font-bold text-sm tracking-[0.2em]">ACME</span>}
        cta={<ShimmerButton size="sm">Sign up</ShimmerButton>}
      />
    </LandingMock>
  );
}
