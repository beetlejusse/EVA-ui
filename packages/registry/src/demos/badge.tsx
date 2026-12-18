"use client";

import { ArrowUpRight01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { Badge } from "@/components/ui/badge";

import type { DemoMap } from "./types";

function BadgeDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Badge>New</Badge>
      <Badge variant="secondary">Beta</Badge>
      <Badge variant="outline">v0.1.0</Badge>
      <Badge variant="success">
        <HugeiconsIcon icon={Tick02Icon} strokeWidth={2.5} />
        Passing
      </Badge>
    </div>
  );
}

function BadgeVariantsDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Badge>Default</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="destructive">Destructive</Badge>
      <Badge variant="success">Success</Badge>
      <Badge variant="warning">Warning</Badge>
      <Badge variant="info">Info</Badge>
    </div>
  );
}

function BadgeCountDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
      <span className="inline-flex items-center gap-2">
        Inbox
        <Badge className="h-5 min-w-5 px-1 tabular-nums">8</Badge>
      </span>
      <span className="inline-flex items-center gap-2">
        Mentions
        <Badge variant="destructive" className="h-5 min-w-5 px-1 tabular-nums">
          99+
        </Badge>
      </span>
      <span className="inline-flex items-center gap-2">
        Drafts
        <Badge variant="outline" className="h-5 min-w-5 px-1 tabular-nums">
          0
        </Badge>
      </span>
    </div>
  );
}

function BadgeLinkDemo() {
  return (
    <Badge asChild variant="secondary">
      <a href="#changelog">
        Read the changelog
        <HugeiconsIcon icon={ArrowUpRight01Icon} strokeWidth={2} />
      </a>
    </Badge>
  );
}

const demos: DemoMap = {
  badge: BadgeDemo,
  "badge-variants": BadgeVariantsDemo,
  "badge-count": BadgeCountDemo,
  "badge-link": BadgeLinkDemo,
};

export default demos;
