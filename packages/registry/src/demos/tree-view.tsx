"use client";

import { Building03Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { type TreeItem, TreeView } from "@/components/ui/tree-view";
import { cn } from "@/lib/utils";

import type { DemoMap } from "./types";

const added = <span className="text-emerald-700 dark:text-emerald-400">Added</span>;
const edited = <span className="text-amber-700 dark:text-amber-400">Edited</span>;

const files: TreeItem[] = [
  {
    id: "app",
    label: "app",
    children: [
      {
        id: "app/harbor",
        label: "harbor",
        children: [
          { id: "app/harbor/page.tsx", label: "page.tsx", trailing: edited },
          { id: "app/harbor/loading.tsx", label: "loading.tsx" },
        ],
      },
      { id: "app/globals.css", label: "globals.css", trailing: edited },
      { id: "app/layout.tsx", label: "layout.tsx" },
    ],
  },
  {
    id: "components",
    label: "components",
    children: [
      {
        id: "components/ui",
        label: "ui",
        children: [
          { id: "components/ui/dock.tsx", label: "dock.tsx" },
          { id: "components/ui/terminal.tsx", label: "terminal.tsx", trailing: added },
          { id: "components/ui/tree-view.tsx", label: "tree-view.tsx", trailing: added },
        ],
      },
      { id: "components/tide-table.tsx", label: "tide-table.tsx" },
    ],
  },
  { id: "node_modules", label: "node_modules", children: [], disabled: true },
  { id: "components.json", label: "components.json" },
  { id: "package.json", label: "package.json" },
];

function TreeViewDemo() {
  const [selected, setSelected] = React.useState<string | null>("components/ui/tree-view.tsx");
  return (
    <div className="w-full max-w-xs overflow-hidden rounded-xl border bg-card shadow-sm">
      <p id="tree-view-demo-title" className="border-b px-4 py-3 font-medium text-sm">
        harbor
      </p>
      <TreeView
        aria-labelledby="tree-view-demo-title"
        className="h-[27rem] overflow-y-auto p-2"
        items={files}
        defaultExpanded={["app", "components", "components/ui"]}
        selected={selected}
        onSelectedChange={setSelected}
      />
      <p className="truncate border-t px-4 py-2.5 font-mono text-muted-foreground text-xs">
        {selected}
      </p>
    </div>
  );
}

const guides: TreeItem[] = [
  {
    id: "start",
    label: "Getting started",
    children: [
      { id: "install", label: "Installation" },
      { id: "theme", label: "Theming" },
    ],
  },
  {
    id: "motion",
    label: "Motion",
    children: [
      { id: "reduced", label: "Reduced motion" },
      { id: "springs", label: "Springs" },
      { id: "scroll", label: "Scroll-linked effects" },
    ],
  },
  { id: "forms", label: "Forms", children: [{ id: "validation", label: "Validation" }] },
];

function TreeViewControlledDemo() {
  const [expanded, setExpanded] = React.useState(["motion"]);
  const all = guides.map((guide) => guide.id);
  return (
    <div className="w-full max-w-xs">
      <div className="mb-3 flex items-center gap-2">
        <h3 id="tree-view-demo-guides" className="me-auto font-medium text-sm">
          Guides
        </h3>
        <Button size="sm" variant="outline" onClick={() => setExpanded(all)}>
          Open all
        </Button>
        <Button size="sm" variant="outline" onClick={() => setExpanded([])}>
          Close all
        </Button>
      </div>
      <TreeView
        aria-labelledby="tree-view-demo-guides"
        className="min-h-72"
        items={guides}
        expanded={expanded}
        onExpandedChange={setExpanded}
      />
    </div>
  );
}

const people: TreeItem[] = [
  {
    id: "studio",
    label: "Harbor Studio",
    trailing: "12 people",
    children: [
      {
        id: "design",
        label: "Design",
        trailing: "3",
        children: [
          { id: "ada", label: "Ada Lovelace", trailing: "Lead" },
          { id: "hedy", label: "Hedy Lamarr" },
        ],
      },
      {
        id: "engineering",
        label: "Engineering",
        trailing: "7",
        children: [
          { id: "grace", label: "Grace Hopper", trailing: "Lead" },
          { id: "katherine", label: "Katherine Johnson" },
        ],
      },
    ],
  },
];

function TreeViewCustomDemo() {
  return (
    <TreeView
      aria-label="Organization"
      className="max-w-sm [--tree-indent:1.375rem]"
      items={people}
      defaultExpanded={["studio", "design", "engineering"]}
      defaultSelected="grace"
      renderItem={(item, { level, branch }) => (
        <>
          <span
            aria-hidden="true"
            className={cn(
              "grid size-5 shrink-0 place-items-center rounded-full font-medium text-[0.5625rem]",
              branch ? "text-muted-foreground" : "bg-primary/15 text-primary"
            )}
          >
            {branch ? (
              <HugeiconsIcon
                icon={level === 1 ? Building03Icon : UserGroupIcon}
                strokeWidth={1.75}
              />
            ) : (
              item.label
                .split(" ")
                .map((part) => part[0])
                .join("")
            )}
          </span>
          <span className={cn("truncate", branch && "font-medium")}>{item.label}</span>
        </>
      )}
    />
  );
}

const demos: DemoMap = {
  "tree-view": TreeViewDemo,
  "tree-view-controlled": TreeViewControlledDemo,
  "tree-view-custom": TreeViewCustomDemo,
};

export default demos;
