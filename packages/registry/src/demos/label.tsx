"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import type { DemoMap } from "./types";

function LabelDemo() {
  return (
    <div className="grid w-full max-w-xs gap-2">
      <Label htmlFor="label-demo-email">Email address</Label>
      <Input id="label-demo-email" type="email" placeholder="ada@evaui.dev" />
    </div>
  );
}

function LabelDisabledDemo() {
  return (
    <div className="grid w-full max-w-xs gap-2">
      <Input
        id="label-demo-disabled"
        className="peer order-2"
        placeholder="Workspace name"
        disabled
      />
      <Label htmlFor="label-demo-disabled" className="order-1">
        Workspace
      </Label>
    </div>
  );
}

function LabelRequiredDemo() {
  return (
    <div className="grid w-full max-w-xs gap-2">
      <Label htmlFor="label-demo-required">
        Full name
        <span aria-hidden="true" className="text-destructive">
          *
        </span>
      </Label>
      <Input id="label-demo-required" required placeholder="Ada Lovelace" />
    </div>
  );
}

const demos: DemoMap = {
  label: LabelDemo,
  "label-disabled": LabelDisabledDemo,
  "label-required": LabelRequiredDemo,
};

export default demos;
