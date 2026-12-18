"use client";

import { Separator } from "@/components/ui/separator";

import type { DemoMap } from "./types";

function SeparatorDemo() {
  return (
    <div className="w-full max-w-sm">
      <div className="space-y-1">
        <h4 className="font-medium text-sm leading-none">evaui</h4>
        <p className="text-muted-foreground text-sm">Components you copy, own, and edit.</p>
      </div>
      <Separator className="my-4" />
      <div className="flex h-5 items-center gap-4 text-sm">
        <span>Docs</span>
        <Separator orientation="vertical" />
        <span>Components</span>
        <Separator orientation="vertical" />
        <span>Themes</span>
      </div>
    </div>
  );
}

function SeparatorLabelDemo() {
  return (
    <div className="flex w-full max-w-sm items-center gap-3">
      <Separator className="flex-1" />
      <span className="text-muted-foreground text-xs uppercase tracking-wider">
        or continue with
      </span>
      <Separator className="flex-1" />
    </div>
  );
}

function SeparatorVerticalDemo() {
  return (
    <div className="flex h-5 items-center gap-4 text-sm">
      <span>Docs</span>
      <Separator orientation="vertical" />
      <span>Components</span>
      <Separator orientation="vertical" />
      <span>Themes</span>
    </div>
  );
}

const demos: DemoMap = {
  separator: SeparatorDemo,
  "separator-vertical": SeparatorVerticalDemo,
  "separator-label": SeparatorLabelDemo,
};

export default demos;
