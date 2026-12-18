import { ArrowRight, Download, Heart, Loader2 } from "@/components/icons";
import { Button } from "@evaui/registry/ui/button";
import { ShimmerButton } from "@evaui/registry/ui/shimmer-button";
import type { ReactNode } from "react";

import { MarqueeCardsDemo, MarqueeRowsDemo, MarqueeVerticalDemo } from "./marquee-demos";
import { NavbarCustomGroupsDemo, NavbarDemo } from "./navbar-demos";
import { SidebarDemo, SidebarV2Demo } from "./sidebar-demos";

/**
 * Live demos keyed by the `name` used in the registry manifest's `examples`.
 * These render the *real* components (imported from @evaui/registry), so every
 * preview on the site is genuinely interactive, never a screenshot.
 */
export const demos: Record<string, ReactNode> = {
  // Button -------------------------------------------------------------------
  button: (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button>Button</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">
        <Download /> Download
      </Button>
    </div>
  ),
  "button-variants": (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button>Default</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="destructive">Destructive</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="link">Link</Button>
    </div>
  ),
  "button-sizes": (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button size="sm">Small</Button>
      <Button size="default">Default</Button>
      <Button size="lg">Large</Button>
      <Button size="icon" aria-label="Like">
        <Heart />
      </Button>
    </div>
  ),
  "button-as-child": (
    <Button asChild>
      <a href="/docs">
        Read the docs <ArrowRight />
      </a>
    </Button>
  ),
  "button-loading": (
    <Button disabled>
      <Loader2 className="animate-spin" /> Please wait
    </Button>
  ),

  // Shimmer Button -----------------------------------------------------------
  "shimmer-button": <ShimmerButton>Get started</ShimmerButton>,
  "shimmer-button-default": (
    <ShimmerButton>
      Get started <ArrowRight />
    </ShimmerButton>
  ),
  "shimmer-button-custom": (
    <ShimmerButton
      variant="secondary"
      shimmerColor="oklch(0.7 0.2 200 / 0.6)"
      shimmerDuration={1.6}
    >
      Faster shimmer
    </ShimmerButton>
  ),

  // Navbar -------------------------------------------------------------------
  navbar: <NavbarDemo />,
  "navbar-default": <NavbarDemo />,
  "navbar-custom-groups": <NavbarCustomGroupsDemo />,

  // Sidebars -----------------------------------------------------------------
  sidebar: <SidebarDemo />,
  "sidebar-preview": <SidebarDemo />,
  "sidebar-v2": <SidebarV2Demo />,
  "sidebar-v2-preview": <SidebarV2Demo />,

  // Marquee ------------------------------------------------------------------
  marquee: <MarqueeRowsDemo />,
  "marquee-rows": <MarqueeRowsDemo />,
  "marquee-cards": <MarqueeCardsDemo />,
  "marquee-vertical": <MarqueeVerticalDemo />,
};

export function getDemo(name: string): ReactNode {
  return demos[name] ?? null;
}
