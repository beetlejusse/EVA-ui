"use client";

import {
  BookOpen01Icon,
  Layers01Icon,
  PackageIcon,
  PaintBoardIcon,
  Rocket01Icon,
  SourceCodeIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";

import type { DemoMap } from "./types";

const products = [
  {
    href: "#components",
    icon: Layers01Icon,
    title: "Components",
    description: "Accessible building blocks you copy into your app.",
  },
  {
    href: "#themes",
    icon: PaintBoardIcon,
    title: "Themes",
    description: "Token sets for light and dark mode.",
  },
  {
    href: "#registry",
    icon: PackageIcon,
    title: "Registry",
    description: "Host your own components behind a namespace.",
  },
];

const resources = [
  {
    href: "#getting-started",
    icon: Rocket01Icon,
    title: "Getting started",
    description: "Install the CLI and add your first component.",
  },
  {
    href: "#guides",
    icon: BookOpen01Icon,
    title: "Guides",
    description: "Forms, theming, and server components.",
  },
  {
    href: "#source",
    icon: SourceCodeIcon,
    title: "Source",
    description: "Read the code and open an issue.",
  },
];

type MenuEntry = (typeof products)[number];

function MenuEntries({ entries }: { entries: MenuEntry[] }) {
  return (
    <ul className="grid w-64 gap-1 @lg:w-80">
      {entries.map((entry) => (
        <li key={entry.href}>
          <NavigationMenuLink asChild>
            <a href={entry.href} className="flex-row items-start gap-3">
              <HugeiconsIcon
                icon={entry.icon}
                strokeWidth={2}
                aria-hidden="true"
                className="mt-0.5"
              />
              <span className="grid gap-0.5">
                <span className="font-medium leading-none">{entry.title}</span>
                <span className="text-muted-foreground text-xs leading-snug">
                  {entry.description}
                </span>
              </span>
            </a>
          </NavigationMenuLink>
        </li>
      ))}
    </ul>
  );
}

function NavigationMenuDemo() {
  return (
    <div className="flex min-h-72 w-full items-start justify-center">
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Products</NavigationMenuTrigger>
            <NavigationMenuContent>
              <MenuEntries entries={products} />
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
            <NavigationMenuContent>
              <MenuEntries entries={resources} />
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink asChild className={navigationMenuTriggerStyle()}>
              <a href="#pricing">Pricing</a>
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  );
}

function NavigationMenuNoViewportDemo() {
  return (
    <div className="flex min-h-64 w-full items-start justify-center">
      <NavigationMenu viewport={false} aria-label="Documentation">
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Docs</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-44 gap-1">
                <li>
                  <NavigationMenuLink asChild>
                    <a href="#introduction">Introduction</a>
                  </NavigationMenuLink>
                </li>
                <li>
                  <NavigationMenuLink asChild>
                    <a href="#installation">Installation</a>
                  </NavigationMenuLink>
                </li>
                <li>
                  <NavigationMenuLink asChild>
                    <a href="#theming">Theming</a>
                  </NavigationMenuLink>
                </li>
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Community</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-44 gap-1">
                <li>
                  <NavigationMenuLink asChild>
                    <a href="#discussions">Discussions</a>
                  </NavigationMenuLink>
                </li>
                <li>
                  <NavigationMenuLink asChild>
                    <a href="#showcase">Showcase</a>
                  </NavigationMenuLink>
                </li>
                <li>
                  <NavigationMenuLink asChild>
                    <a href="#contributing">Contributing</a>
                  </NavigationMenuLink>
                </li>
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  );
}

function NavigationMenuIndicatorDemo() {
  return (
    <div className="flex min-h-72 w-full items-start justify-center">
      <NavigationMenu aria-label="Site">
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuLink asChild active className={navigationMenuTriggerStyle()}>
              <a href="#overview">Overview</a>
            </NavigationMenuLink>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Products</NavigationMenuTrigger>
            <NavigationMenuContent>
              <MenuEntries entries={products} />
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
            <NavigationMenuContent>
              <MenuEntries entries={resources} />
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuIndicator />
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  );
}

const demos: DemoMap = {
  "navigation-menu": NavigationMenuDemo,
  "navigation-menu-no-viewport": NavigationMenuNoViewportDemo,
  "navigation-menu-indicator": NavigationMenuIndicatorDemo,
};

export default demos;
