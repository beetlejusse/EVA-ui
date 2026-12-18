"use client";

import { Mail01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import type { DemoMap } from "./types";

function InputDemo() {
  return <Input className="max-w-xs" type="email" placeholder="ada@evaui.dev" aria-label="Email" />;
}

function InputTypesDemo() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <div className="grid gap-2">
        <Label htmlFor="input-demo-password">Password</Label>
        <Input id="input-demo-password" type="password" defaultValue="correct-horse" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="input-demo-file">Avatar</Label>
        <Input id="input-demo-file" type="file" accept="image/*" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="input-demo-date">Start date</Label>
        <Input id="input-demo-date" type="date" />
      </div>
    </div>
  );
}

function InputStatesDemo() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <Input placeholder="Disabled" disabled aria-label="Disabled input" />
      <Input defaultValue="Read only" readOnly aria-label="Read-only input" />
      <div className="grid gap-2">
        <Input
          id="input-demo-invalid"
          type="email"
          defaultValue="ada@evaui"
          aria-invalid="true"
          aria-describedby="input-demo-invalid-message"
          aria-label="Email"
        />
        <p id="input-demo-invalid-message" className="text-destructive text-sm">
          Enter a complete email address.
        </p>
      </div>
    </div>
  );
}

function InputWithIconDemo() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <div className="relative">
        <HugeiconsIcon
          icon={Search01Icon}
          strokeWidth={2}
          className="-translate-y-1/2 pointer-events-none absolute top-1/2 left-3 size-4 text-muted-foreground"
        />
        <Input type="search" placeholder="Search components" aria-label="Search" className="pl-9" />
      </div>
      <form className="flex gap-2" onSubmit={(event) => event.preventDefault()}>
        <div className="relative flex-1">
          <HugeiconsIcon
            icon={Mail01Icon}
            strokeWidth={2}
            className="-translate-y-1/2 pointer-events-none absolute top-1/2 left-3 size-4 text-muted-foreground"
          />
          <Input type="email" placeholder="you@company.com" aria-label="Email" className="pl-9" />
        </div>
        <Button type="submit">Subscribe</Button>
      </form>
    </div>
  );
}

const demos: DemoMap = {
  input: InputDemo,
  "input-types": InputTypesDemo,
  "input-states": InputStatesDemo,
  "input-with-icon": InputWithIconDemo,
};

export default demos;
