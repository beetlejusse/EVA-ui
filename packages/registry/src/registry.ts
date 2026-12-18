import type { RegistryItem, RegistryItemType } from "@evaui/schema";

import { aiEntries } from "./manifest/ai";
import { backgroundEntries } from "./manifest/backgrounds";
import { chartEntries } from "./manifest/charts";
import { controlEntries } from "./manifest/controls";
import { coreEntries } from "./manifest/core";
import { HUGEICONS_DEPS, type RegistryEntry, withSchema } from "./manifest/define";
import { displayEntries } from "./manifest/display";
import { effectEntries } from "./manifest/effects";
import { feedbackEntries } from "./manifest/feedback";
import { inputEntries } from "./manifest/inputs";
import { navigationEntries } from "./manifest/navigation";
import { overlayEntries } from "./manifest/overlays";
import { pickerEntries } from "./manifest/pickers";
import { referenceEntries } from "./manifest/reference";
import { textEntries } from "./manifest/text";

export type { EntryKind, ExampleDef, PropDef, RegistryEntry } from "./manifest/define";

/**
 * The registry manifest. The original components are declared inline below;
 * everything else lives in `./manifest/*`, one module per group, and is
 * appended in the order the component navigation should list it.
 */
export const registry: RegistryEntry[] = [
  {
    category: "utilities",
    hidden: true,
    item: withSchema({
      name: "utils",
      type: "registry:lib" satisfies RegistryItemType,
      title: "cn() utility",
      description:
        "The class-name merge helper every evaui component depends on (clsx + tailwind-merge).",
      dependencies: ["clsx", "tailwind-merge"],
      files: [{ path: "lib/utils.ts", type: "registry:lib" }],
    }),
  },
  {
    category: "buttons",
    featured: true,
    item: withSchema({
      name: "button",
      type: "registry:ui",
      title: "Button",
      description:
        "A versatile, accessible button with six variants and four sizes, built on Radix Slot and class-variance-authority.",
      dependencies: ["@radix-ui/react-slot", "class-variance-authority"],
      registryDependencies: ["@evaui/utils"],
      files: [{ path: "ui/button.tsx", type: "registry:ui" }],
    }),
    props: [
      {
        name: "variant",
        type: '"default" | "destructive" | "outline" | "secondary" | "ghost" | "link"',
        default: '"default"',
        description: "Visual style of the button.",
      },
      {
        name: "size",
        type: '"default" | "sm" | "lg" | "icon"',
        default: '"default"',
        description: "Size preset. `icon` renders a square icon-only button.",
      },
      {
        name: "asChild",
        type: "boolean",
        default: "false",
        description:
          "Merge props onto the child element (Radix Slot) instead of rendering a <button>.",
      },
      {
        name: "...props",
        type: "React.ButtonHTMLAttributes<HTMLButtonElement>",
        description: "All native button attributes are forwarded.",
      },
    ],
    examples: [
      {
        name: "button-variants",
        title: "Variants",
        description: "The six built-in variants.",
        code: `<div className="flex flex-wrap gap-3">
  <Button>Default</Button>
  <Button variant="secondary">Secondary</Button>
  <Button variant="destructive">Destructive</Button>
  <Button variant="outline">Outline</Button>
  <Button variant="ghost">Ghost</Button>
  <Button variant="link">Link</Button>
</div>`,
      },
      {
        name: "button-sizes",
        title: "Sizes",
        code: `<div className="flex items-center gap-3">
  <Button size="sm">Small</Button>
  <Button size="default">Default</Button>
  <Button size="lg">Large</Button>
</div>`,
      },
      {
        name: "button-as-child",
        title: "As a link",
        description: "Use asChild to render a semantic anchor styled as a button.",
        code: `<Button asChild>
  <a href="/docs">Read the docs</a>
</Button>`,
      },
    ],
  },
  {
    category: "buttons",
    featured: true,
    item: withSchema({
      name: "shimmer-button",
      type: "registry:ui",
      title: "Shimmer Button",
      description:
        "A button with a continuously sweeping shimmer, animated with Motion. Composes the base Button.",
      dependencies: ["motion"],
      registryDependencies: ["@evaui/button"],
      files: [{ path: "ui/shimmer-button.tsx", type: "registry:ui" }],
      cssVars: { theme: { "shimmer-color": "oklch(1 0 0 / 0.55)" } },
      css: {
        "@keyframes shimmer-sweep": {
          from: { transform: "translateX(-130%)" },
          to: { transform: "translateX(130%)" },
        },
      },
    }),
    props: [
      {
        name: "shimmerColor",
        type: "string",
        default: "var(--shimmer-color)",
        description: "Color of the sweeping highlight. Overrides the CSS variable when set.",
      },
      {
        name: "shimmerDuration",
        type: "number",
        default: "2.5",
        description: "Seconds for one full shimmer sweep.",
      },
      {
        name: "variant",
        type: "ButtonProps['variant']",
        default: '"default"',
        description: "Inherited from Button — same six variants.",
      },
      {
        name: "...props",
        type: 'HTMLMotionProps<"button">',
        description: "Motion button props (whileHover, onClick, etc.) are forwarded.",
      },
    ],
    examples: [
      {
        name: "shimmer-button-default",
        title: "Default",
        code: "<ShimmerButton>Get started</ShimmerButton>",
      },
      {
        name: "shimmer-button-custom",
        title: "Custom color & speed",
        code: `<ShimmerButton
  variant="secondary"
  shimmerColor="oklch(0.7 0.2 200 / 0.6)"
  shimmerDuration={1.6}
>
  Faster shimmer
</ShimmerButton>`,
      },
    ],
  },
  {
    category: "navigation",
    featured: true,
    item: withSchema({
      name: "navbar",
      type: "registry:ui",
      title: "Navbar",
      description:
        "A floating, expandable card nav for landing pages — a pill bar that opens into a row (desktop) or stack (mobile) of colored link groups. Animated with gsap.",
      dependencies: ["gsap", ...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/utils"],
      files: [{ path: "ui/navbar.tsx", type: "registry:ui" }],
    }),
    props: [
      {
        name: "groups",
        type: "NavbarGroup[]",
        default: "defaultNavbarGroups",
        description: "Expandable menu content — each group renders as a colored card of links.",
      },
      {
        name: "logo / logoHref",
        type: "ReactNode / string",
        default: 'undefined / "/"',
        description: "Brand mark — centered on desktop, leading edge on mobile.",
      },
      {
        name: "cta",
        type: "ReactNode",
        description: "Trailing call-to-action slot — drop in a Button, ShimmerButton, or link.",
      },
      {
        name: "baseColor / menuColor",
        type: "string",
        default: '"#ffffff" / "#132347"',
        description: "Collapsed bar background, and the hamburger + logo color.",
      },
      {
        name: "barHeight / expandedHeight",
        type: "number",
        default: "60 / 244",
        description:
          "Collapsed and desktop-expanded heights in pixels. Mobile measures its stacked cards instead.",
      },
      {
        name: "ease",
        type: "string",
        default: '"power3.out"',
        description:
          "gsap ease for the expand/collapse timeline. Ignored when the user prefers reduced motion.",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "Fires when the menu opens or closes — useful for locking page scroll.",
      },
    ],
    examples: [
      {
        name: "navbar-default",
        title: "Default",
        description:
          "Click the hamburger to expand. The wrapper reserves only the collapsed height, so the cards overlay the page instead of pushing it down.",
        code: `<Navbar cta={<Button size="sm">Get started</Button>} />`,
      },
      {
        name: "navbar-custom-groups",
        title: "Custom groups & colors",
        description: "Groups, card colors, logo, and CTA are all data-driven.",
        code: `<Navbar
  baseColor="#0a0a0a"
  menuColor="#fafafa"
  logo={<span className="font-bold text-sm tracking-[0.2em]">ACME</span>}
  groups={[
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
  ]}
  cta={<ShimmerButton size="sm">Sign up</ShimmerButton>}
/>`,
      },
    ],
  },
  {
    category: "navigation",
    featured: true,
    item: withSchema({
      name: "sidebar",
      type: "registry:ui",
      title: "Sidebar",
      description:
        "A collapsible app sidebar with nested groups, badges, a sliding active pill, a rail (icon-only) mode, tooltips, a user card, and a mobile drawer. Animated with Motion.",
      dependencies: ["motion", ...HUGEICONS_DEPS],
      files: [{ path: "ui/sidebar.tsx", type: "registry:ui" }],
    }),
    props: [
      {
        name: "items",
        type: "NavItem[]",
        default: "defaultNavItems",
        description:
          "Nav content — links and collapsible groups, each with an optional icon/badge.",
      },
      {
        name: "activeId / defaultActiveId",
        type: "string",
        description: "Controlled / uncontrolled id of the active link.",
      },
      {
        name: "onSelect",
        type: "(id: string) => void",
        description: "Fires with the link id on every selection — wire routing here.",
      },
      {
        name: "user",
        type: "SidebarUser",
        description: "Signed-in user card pinned at the bottom (avatar + name + email).",
      },
      {
        name: "collapsible",
        type: "boolean",
        default: "true",
        description: "Allow collapsing to an icon rail on desktop.",
      },
      {
        name: "width / railWidth",
        type: "number",
        default: "272 / 76",
        description: "Expanded and collapsed-rail widths, in pixels.",
      },
    ],
    examples: [
      {
        name: "sidebar-preview",
        title: "Full layout",
        description:
          "Wrap the app in <SidebarProvider>, then place <Sidebar> beside your content. Collapse it to a rail from the header toggle.",
        code: `<SidebarProvider>
  <div className="flex">
    <Sidebar
      user={{ name: "Ada Lovelace", email: "ada@evaui.dev" }}
      onSelect={(id) => router.push(\`/\${id}\`)}
    />
    <main className="flex-1">{/* page */}</main>
  </div>
</SidebarProvider>`,
      },
    ],
  },
  {
    category: "navigation",
    featured: true,
    item: withSchema({
      name: "sidebar-v2",
      type: "registry:ui",
      title: "Rail Sidebar",
      description:
        "A two-column navigation: a fixed icon rail plus an expandable panel that swaps its sections per rail item, with animated count badges, a built-in theme toggle, and a mobile drawer.",
      dependencies: ["motion", ...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/utils"],
      files: [{ path: "ui/sidebar-v2.tsx", type: "registry:ui" }],
    }),
    props: [
      {
        name: "items / footerItems",
        type: "SidebarRailItem[]",
        default: "defaultSidebarItems",
        description: "Rail entries; each carries an icon and an optional panel of sections/items.",
      },
      {
        name: "defaultRailId / defaultItemId",
        type: "string",
        description: "Initial active rail and selected panel item.",
      },
      {
        name: "showThemeToggle",
        type: "boolean",
        default: "true",
        description: "Render the built-in light/dark/system toggle at the bottom of the rail.",
      },
      {
        name: "collapsible",
        type: "boolean",
        default: "true",
        description: "Allow collapsing the panel to a rail-only view on desktop.",
      },
      {
        name: "onRailSelect / onItemSelect / onAddClick",
        type: "(id: string, ...) => void",
        description: "Selection and add-button callbacks — wire routing / mutations here.",
      },
    ],
    examples: [
      {
        name: "sidebar-v2-preview",
        title: "Rail + panel",
        description:
          "Drop <Sidebar> at the edge of your layout. The panel expands per rail item and collapses on tablet automatically.",
        code: `<div className="flex h-dvh">
  <Sidebar
    showThemeToggle={false}
    onItemSelect={(rail, item) => router.push(\`/\${rail}/\${item}\`)}
  />
  <main className="flex-1">{/* page */}</main>
</div>`,
      },
    ],
  },
  {
    category: "motion",
    featured: true,
    item: withSchema({
      name: "marquee",
      type: "registry:ui",
      title: "Marquee",
      description:
        "An infinite, seamlessly looping scroller for text, logos, or cards — horizontal or vertical, with edge fades, separators, and pause-on-hover. Pure CSS, so it works in server components.",
      registryDependencies: ["@evaui/utils"],
      files: [{ path: "ui/marquee.tsx", type: "registry:ui" }],
      css: {
        "@keyframes marquee": {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-100%)" },
        },
        "@keyframes marquee-vertical": {
          from: { transform: "translateY(0)" },
          to: { transform: "translateY(-100%)" },
        },
      },
    }),
    props: [
      {
        name: "duration",
        type: "number",
        default: "40",
        description: "Seconds for the content to travel its own length once. Lower is faster.",
      },
      {
        name: "gap",
        type: "string",
        default: '"2rem"',
        description: "Space between items and between the looped copies. Any CSS length.",
      },
      {
        name: "reverse",
        type: "boolean",
        default: "false",
        description: "Scroll the other way — left-to-right, or top-to-bottom when vertical.",
      },
      {
        name: "vertical",
        type: "boolean",
        default: "false",
        description: "Scroll along the vertical axis. Give the marquee a height.",
      },
      {
        name: "pauseOnHover",
        type: "boolean",
        default: "false",
        description: "Pause while the pointer is over the marquee or focus is inside it.",
      },
      {
        name: "paused",
        type: "boolean",
        default: "false",
        description:
          "Stop where it is. Pair it with Motion Toggle so people can stop the loop (WCAG 2.2.2).",
      },
      {
        name: "fade",
        type: "boolean",
        default: "true",
        description: "Dissolve the leading and trailing edges instead of hard-cutting.",
      },
      {
        name: "separator",
        type: "ReactNode",
        description: "Rendered after every item — a dot, a star, a slash.",
      },
      {
        name: "repeat",
        type: "number",
        default: "4",
        description:
          "Copies of the content laid end to end. Raise it when short content leaves a gap in a wide container.",
      },
      {
        name: "...props",
        type: "React.HTMLAttributes<HTMLDivElement>",
        description: "All native div attributes are forwarded to the root.",
      },
    ],
    examples: [
      {
        name: "marquee-rows",
        title: "Opposing rows",
        description:
          "Stack two marquees, then reverse and slow the second. `separator` is placed after every item.",
        code: `const star = <Star className="size-4 fill-primary text-primary" />;
const items = ["Copy, don't install", "Yours to edit", "Zero lock-in"].map((label) => (
  <span key={label}>{label}</span>
));

<div className="space-y-4 font-semibold text-2xl">
  <Marquee separator={star}>{items}</Marquee>
  <Marquee reverse duration={65} separator={star}>
    {items}
  </Marquee>
</div>`,
      },
      {
        name: "marquee-cards",
        title: "Cards, paused on hover",
        description:
          "Any content works. `pauseOnHover` stops the scroll under the pointer, and for keyboard focus.",
        code: `<Marquee pauseOnHover duration={30} gap="1rem">
  {features.map((feature) => (
    <article key={feature.title} className="w-64 rounded-xl border bg-card p-4">
      <h3 className="font-medium text-sm">{feature.title}</h3>
      <p className="mt-1 text-muted-foreground text-sm">{feature.body}</p>
    </article>
  ))}
</Marquee>`,
      },
      {
        name: "marquee-vertical",
        title: "Vertical",
        description:
          "Set `vertical` and give the marquee a height. The second column is hidden on small screens.",
        code: `<div className="flex justify-center gap-4">
  <Marquee vertical duration={30} gap="1rem" className="h-72">
    {cards}
  </Marquee>
  <Marquee vertical reverse duration={30} gap="1rem" className="hidden h-72 sm:flex">
    {cards}
  </Marquee>
</div>`,
      },
    ],
  },
  ...coreEntries,
  ...inputEntries,
  ...pickerEntries,
  ...overlayEntries,
  ...navigationEntries,
  ...displayEntries,
  ...feedbackEntries,
  ...controlEntries,
  ...textEntries,
  ...effectEntries,
  ...referenceEntries,
  ...backgroundEntries,
  ...aiEntries,
  ...chartEntries,
];

/** All shadcn-spec items, in dependency-friendly order (libs first). */
export function getRegistryItems(): RegistryItem[] {
  return registry.map((entry) => entry.item);
}

/** Publicly listed components. Excludes hidden libs, blocks, and templates. */
export function getPublicEntries(): RegistryEntry[] {
  return registry.filter((entry) => !entry.hidden && (entry.kind ?? "component") === "component");
}

/** Page sections, listed at `/blocks`. */
export function getBlockEntries(): RegistryEntry[] {
  return registry.filter((entry) => !entry.hidden && entry.kind === "block");
}

/** Whole pages, listed at `/templates`. */
export function getTemplateEntries(): RegistryEntry[] {
  return registry.filter((entry) => !entry.hidden && entry.kind === "template");
}

export function getEntryByName(name: string): RegistryEntry | undefined {
  return registry.find((entry) => entry.item.name === name);
}

/** Distinct categories present in the public entries. */
export function getCategories(): string[] {
  return [...new Set(getPublicEntries().map((e) => e.category))].sort();
}
