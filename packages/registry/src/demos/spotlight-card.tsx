"use client";

import {
  ArrowUpRight01Icon,
  ComputerTerminal01Icon,
  DatabaseIcon,
  FlashIcon,
  GitBranchIcon,
  KeyboardIcon,
  Shield01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { SpotlightCard, SpotlightGroup } from "@/components/ui/spotlight-card";

import type { DemoMap } from "./types";

const features = [
  {
    icon: KeyboardIcon,
    title: "Keyboard first",
    text: "Every action has a shortcut, and every shortcut can be changed.",
  },
  {
    icon: GitBranchIcon,
    title: "Branch previews",
    text: "Open a pull request and get a link to the running app.",
  },
  {
    icon: Shield01Icon,
    title: "Scoped keys",
    text: "Each key sees only the data it needs, and expires on its own.",
  },
  {
    icon: FlashIcon,
    title: "Warm everywhere",
    text: "Pages are cached close to readers and refreshed in the background.",
  },
  {
    icon: DatabaseIcon,
    title: "Point-in-time restore",
    text: "Go back to any minute of the last thirty days.",
  },
  {
    icon: ComputerTerminal01Icon,
    title: "One command",
    text: "The same CLI on your laptop, in CI, and on call.",
  },
];

function SpotlightCardDemo() {
  return (
    <SpotlightGroup className="grid w-full max-w-4xl gap-3 @lg:grid-cols-2 @4xl:grid-cols-3">
      {features.map((feature) => (
        <SpotlightCard key={feature.title} className="p-5">
          <span className="grid size-9 place-items-center rounded-lg border bg-background text-foreground">
            <HugeiconsIcon icon={feature.icon} strokeWidth={1.8} className="size-4.5" />
          </span>
          <h3 className="mt-8 font-medium">{feature.title}</h3>
          <p className="mt-1 text-pretty text-muted-foreground text-sm">{feature.text}</p>
        </SpotlightCard>
      ))}
    </SpotlightGroup>
  );
}

function SpotlightCardLinkDemo() {
  return (
    <SpotlightCard asChild className="group block w-full max-w-sm">
      <a href="#spotlight-card-demo-field-guide" id="spotlight-card-demo-field-guide">
        <span className="flex items-start justify-between gap-4">
          <span className="text-muted-foreground text-sm">Guide, 8 minutes</span>
          <HugeiconsIcon
            icon={ArrowUpRight01Icon}
            strokeWidth={2}
            className="size-4 text-muted-foreground transition-colors group-hover:text-foreground"
          />
        </span>
        <span className="mt-10 block font-display font-semibold text-2xl leading-tight tracking-tight">
          Motion that survives a design review
        </span>
        <span className="mt-2 block text-muted-foreground text-sm">
          Durations, easings, and when to leave things alone.
        </span>
      </a>
    </SpotlightCard>
  );
}

const plans = [
  {
    name: "Solo",
    price: "0",
    color: "var(--chart-2)",
    text: "For side projects and trying things out.",
  },
  {
    name: "Team",
    price: "24",
    color: "var(--chart-1)",
    text: "Shared previews, roles, and a year of history.",
  },
  {
    name: "Studio",
    price: "96",
    color: "var(--chart-5)",
    text: "Every client in a workspace of its own.",
  },
];

function SpotlightCardColorDemo() {
  return (
    <SpotlightGroup
      size={460}
      intensity={1.3}
      className="grid w-full max-w-3xl gap-3 @lg:grid-cols-3"
    >
      {plans.map((plan) => (
        <SpotlightCard key={plan.name} color={plan.color}>
          <h3 className="font-medium text-sm">{plan.name}</h3>
          <p className="mt-6 font-display font-semibold text-4xl tracking-tight">
            ${plan.price}
            <span className="ms-1.5 font-normal font-sans text-muted-foreground text-sm tracking-normal">
              per seat
            </span>
          </p>
          <p className="mt-3 text-muted-foreground text-sm">{plan.text}</p>
        </SpotlightCard>
      ))}
    </SpotlightGroup>
  );
}

const demos: DemoMap = {
  "spotlight-card": SpotlightCardDemo,
  "spotlight-card-link": SpotlightCardLinkDemo,
  "spotlight-card-color": SpotlightCardColorDemo,
};

export default demos;
