"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

import type { DemoMap } from "./types";

function PopoverDemo() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">Edit dimensions</Button>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="grid gap-4">
          <div className="space-y-1">
            <h4 className="font-medium text-sm leading-none">Dimensions</h4>
            <p className="text-muted-foreground text-sm">Set the size of the layer.</p>
          </div>
          <div className="grid gap-2">
            <div className="grid grid-cols-3 items-center gap-4">
              <Label htmlFor="popover-demo-width">Width</Label>
              <Input id="popover-demo-width" defaultValue="100%" className="col-span-2 h-8" />
            </div>
            <div className="grid grid-cols-3 items-center gap-4">
              <Label htmlFor="popover-demo-height">Height</Label>
              <Input id="popover-demo-height" defaultValue="25px" className="col-span-2 h-8" />
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

const sides = ["top", "right", "bottom", "left"] as const;

function PopoverSidesDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {sides.map((side) => (
        <Popover key={side}>
          <PopoverTrigger asChild>
            <Button variant="outline" className="capitalize">
              {side}
            </Button>
          </PopoverTrigger>
          <PopoverContent side={side} className="w-auto px-3 py-2 text-sm">
            Opens on the {side}.
          </PopoverContent>
        </Popover>
      ))}
    </div>
  );
}

function PopoverCloseDemo() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button>Invite teammate</Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80">
        <form className="grid gap-3" onSubmit={(event) => event.preventDefault()}>
          <div className="grid gap-2">
            <Label htmlFor="popover-demo-invite">Email</Label>
            <Input id="popover-demo-invite" type="email" placeholder="grace@evaui.dev" />
          </div>
          <div className="flex justify-end gap-2">
            <PopoverClose asChild>
              <Button variant="ghost" size="sm">
                Cancel
              </Button>
            </PopoverClose>
            <PopoverClose asChild>
              <Button size="sm" type="submit">
                Send invite
              </Button>
            </PopoverClose>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}

const demos: DemoMap = {
  popover: PopoverDemo,
  "popover-sides": PopoverSidesDemo,
  "popover-close": PopoverCloseDemo,
};

export default demos;
