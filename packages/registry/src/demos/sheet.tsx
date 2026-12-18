"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import type { DemoMap } from "./types";

function SheetDemo() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Workspace settings</Button>
      </SheetTrigger>
      <SheetContent>
        <form
          className="flex min-h-0 flex-1 flex-col gap-4"
          onSubmit={(event) => event.preventDefault()}
        >
          <SheetHeader>
            <SheetTitle>Workspace settings</SheetTitle>
            <SheetDescription>Changes apply to everyone in the workspace.</SheetDescription>
          </SheetHeader>
          <div className="grid flex-1 auto-rows-min gap-4 overflow-y-auto px-4 py-1">
            <div className="grid gap-2">
              <Label htmlFor="sheet-demo-name">Name</Label>
              <Input id="sheet-demo-name" name="name" defaultValue="Analytical Engines" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="sheet-demo-url">URL</Label>
              <Input id="sheet-demo-url" name="url" defaultValue="evaui.dev/analytical-engines" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="sheet-demo-email">Billing email</Label>
              <Input
                id="sheet-demo-email"
                name="email"
                type="email"
                defaultValue="ada@evaui.dev"
                aria-describedby="sheet-demo-email-hint"
              />
              <p id="sheet-demo-email-hint" className="text-muted-foreground text-xs">
                Invoices and payment receipts are sent here.
              </p>
            </div>
          </div>
          <SheetFooter>
            <SheetClose asChild>
              <Button type="submit">Save changes</Button>
            </SheetClose>
            <SheetClose asChild>
              <Button variant="outline">Cancel</Button>
            </SheetClose>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}

const sides = ["top", "right", "bottom", "left"] as const;

function SheetSidesDemo() {
  return (
    <div className="grid grid-cols-2 gap-2">
      {sides.map((side) => (
        <Sheet key={side}>
          <SheetTrigger asChild>
            <Button variant="outline" className="capitalize">
              {side}
            </Button>
          </SheetTrigger>
          <SheetContent side={side}>
            <SheetHeader>
              <SheetTitle>Share feedback</SheetTitle>
              <SheetDescription>
                This panel is attached to the {side} edge of the screen.
              </SheetDescription>
            </SheetHeader>
            <SheetFooter>
              <SheetClose asChild>
                <Button variant="outline">Close</Button>
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      ))}
    </div>
  );
}

const activity = [
  { id: 1, who: "Ada Lovelace", what: "merged", target: "Add the drawer component", when: "2m" },
  {
    id: 2,
    who: "Grace Hopper",
    what: "commented on",
    target: "Tooltip delay defaults",
    when: "14m",
  },
  {
    id: 3,
    who: "Ada Lovelace",
    what: "opened",
    target: "Sheet ignores reduced motion",
    when: "1h",
  },
  {
    id: 4,
    who: "Grace Hopper",
    what: "approved",
    target: "Menubar keyboard navigation",
    when: "2h",
  },
  { id: 5, who: "Ada Lovelace", what: "deployed", target: "docs to production", when: "3h" },
  { id: 6, who: "Grace Hopper", what: "closed", target: "Context menu long-press", when: "5h" },
  { id: 7, who: "Ada Lovelace", what: "requested changes on", target: "RTL sub-menus", when: "8h" },
  { id: 8, who: "Grace Hopper", what: "merged", target: "Hover card open delay", when: "1d" },
  { id: 9, who: "Ada Lovelace", what: "released", target: "v2.4.0", when: "1d" },
  { id: 10, who: "Grace Hopper", what: "opened", target: "Alert dialog focus order", when: "2d" },
  {
    id: 11,
    who: "Ada Lovelace",
    what: "commented on",
    target: "Dropdown scroll height",
    when: "3d",
  },
  { id: 12, who: "Grace Hopper", what: "merged", target: "Registry build cache", when: "4d" },
];

function SheetScrollDemo() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">View activity</Button>
      </SheetTrigger>
      <SheetContent className="gap-0">
        <SheetHeader>
          <SheetTitle>Activity</SheetTitle>
          <SheetDescription>What happened in this project over the last week.</SheetDescription>
        </SheetHeader>
        <ul className="flex-1 divide-y overflow-y-auto border-y">
          {activity.map((event) => (
            <li key={event.id} className="flex items-baseline justify-between gap-4 px-4 py-3">
              <p className="text-sm">
                <span className="font-medium">{event.who}</span>{" "}
                <span className="text-muted-foreground">{event.what}</span>{" "}
                <a
                  href={`#activity-${event.id}`}
                  className="rounded-sm underline underline-offset-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  {event.target}
                </a>
              </p>
              <span className="shrink-0 text-muted-foreground text-xs tabular-nums">
                {event.when}
              </span>
            </li>
          ))}
        </ul>
        <SheetFooter>
          <SheetClose asChild>
            <Button>Mark all as read</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

const demos: DemoMap = {
  sheet: SheetDemo,
  "sheet-sides": SheetSidesDemo,
  "sheet-scroll": SheetScrollDemo,
};

export default demos;
