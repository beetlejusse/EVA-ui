"use client";

import {
  ArrowDown01Icon,
  ArrowRight01Icon,
  File01Icon,
  Folder01Icon,
  UnfoldMoreIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

import type { DemoMap } from "./types";

function CollapsibleDemo() {
  return (
    <Collapsible className="grid w-full max-w-xs gap-2">
      <div className="flex items-center justify-between gap-4">
        <h4 className="font-medium text-sm">Ada Lovelace starred 3 repositories</h4>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="icon" className="size-8">
            <HugeiconsIcon icon={UnfoldMoreIcon} strokeWidth={2} aria-hidden="true" />
            <span className="sr-only">Toggle repositories</span>
          </Button>
        </CollapsibleTrigger>
      </div>
      <div className="rounded-md border px-3 py-2 font-mono text-sm">evaui/registry</div>
      <CollapsibleContent>
        <div className="grid gap-2">
          <div className="rounded-md border px-3 py-2 font-mono text-sm">evaui/schema</div>
          <div className="rounded-md border px-3 py-2 font-mono text-sm">evaui/docs</div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

const lines = [
  { label: "Team plan, 5 seats", amount: "$100.00" },
  { label: "Extra build minutes", amount: "$12.50" },
  { label: "Annual discount", amount: "-$22.50" },
];

function CollapsibleControlledDemo() {
  const [open, setOpen] = React.useState(false);

  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className="w-full max-w-xs rounded-lg border bg-card text-card-foreground"
    >
      <div className="flex items-center justify-between gap-4 p-4">
        <div>
          <p className="text-muted-foreground text-sm">Due on 1 July</p>
          <p className="font-semibold text-lg tabular-nums">$90.00</p>
        </div>
        <CollapsibleTrigger asChild>
          <Button variant="outline" size="sm" className="group">
            {open ? "Hide details" : "Show details"}
            <HugeiconsIcon
              icon={ArrowDown01Icon}
              strokeWidth={2}
              aria-hidden="true"
              className="transition-transform duration-200 group-data-[state=open]:rotate-180 motion-reduce:transition-none"
            />
          </Button>
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent>
        <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 border-t p-4 text-sm">
          {lines.map((line) => (
            <React.Fragment key={line.label}>
              <dt className="text-muted-foreground">{line.label}</dt>
              <dd className="text-end tabular-nums">{line.amount}</dd>
            </React.Fragment>
          ))}
        </dl>
      </CollapsibleContent>
    </Collapsible>
  );
}

interface TreeNode {
  name: string;
  children?: TreeNode[];
}

const tree: TreeNode[] = [
  {
    name: "src",
    children: [
      {
        name: "components",
        children: [{ name: "button.tsx" }, { name: "collapsible.tsx" }, { name: "dialog.tsx" }],
      },
      { name: "lib", children: [{ name: "utils.ts" }] },
      { name: "index.ts" },
    ],
  },
  { name: "package.json" },
  { name: "README.md" },
];

const rowClassName =
  "flex w-full items-center gap-2 rounded-sm px-2 py-1 text-start text-sm outline-none [&_svg]:size-4 [&_svg]:shrink-0";

function TreeItem({ node, defaultOpen = false }: { node: TreeNode; defaultOpen?: boolean }) {
  if (!node.children) {
    return (
      <li className={rowClassName}>
        <span className="size-4 shrink-0" />
        <HugeiconsIcon
          icon={File01Icon}
          strokeWidth={2}
          aria-hidden="true"
          className="text-muted-foreground"
        />
        {node.name}
      </li>
    );
  }

  return (
    <li>
      <Collapsible defaultOpen={defaultOpen}>
        <CollapsibleTrigger
          className={`${rowClassName} group hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50`}
        >
          <HugeiconsIcon
            icon={ArrowRight01Icon}
            strokeWidth={2}
            aria-hidden="true"
            className="text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-90 motion-reduce:transition-none rtl:rotate-180"
          />
          <HugeiconsIcon
            icon={Folder01Icon}
            strokeWidth={2}
            aria-hidden="true"
            className="text-muted-foreground"
          />
          {node.name}
        </CollapsibleTrigger>
        <CollapsibleContent>
          <ul className="ms-4 border-s ps-1">
            {node.children.map((child) => (
              <TreeItem key={child.name} node={child} />
            ))}
          </ul>
        </CollapsibleContent>
      </Collapsible>
    </li>
  );
}

function CollapsibleTreeDemo() {
  return (
    <ul className="w-full max-w-xs rounded-lg border bg-card p-2 font-mono text-card-foreground">
      {tree.map((node) => (
        <TreeItem key={node.name} node={node} defaultOpen />
      ))}
    </ul>
  );
}

const demos: DemoMap = {
  collapsible: CollapsibleDemo,
  "collapsible-controlled": CollapsibleControlledDemo,
  "collapsible-tree": CollapsibleTreeDemo,
};

export default demos;
