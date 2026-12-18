"use client";

import { Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Kbd, KbdGroup } from "@/components/ui/kbd";

import type { DemoMap } from "./types";

/** A symbol key: the glyph is hidden from screen readers, which get the key name instead. */
function Key({ symbol, name, className }: { symbol: string; name: string; className?: string }) {
  return (
    <Kbd className={className}>
      <span aria-hidden="true">{symbol}</span>
      <span className="sr-only">{name}</span>
    </Kbd>
  );
}

function KbdDemo() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <Key symbol="⌘" name="Command" />
        <Key symbol="⇧" name="Shift" />
        <Key symbol="⌥" name="Option" />
        <Key symbol="⌃" name="Control" />
        <Kbd>Tab</Kbd>
        <Kbd>Esc</Kbd>
        <Kbd>Enter</Kbd>
      </div>
      <p className="text-muted-foreground text-sm">
        Press{" "}
        <KbdGroup>
          <Kbd>Ctrl</Kbd>
          <span>+</span>
          <Kbd>K</Kbd>
        </KbdGroup>{" "}
        to open the command menu.
      </p>
    </div>
  );
}

const shortcuts = [
  { action: "Search components", keys: ["Ctrl", "K"] },
  { action: "Toggle dark mode", keys: ["Ctrl", "Shift", "D"] },
  { action: "Copy install command", keys: ["Ctrl", "Shift", "C"] },
  { action: "Go to next component", keys: ["J"] },
];

function KbdGroupDemo() {
  return (
    <dl className="grid w-full max-w-xs gap-3 text-sm">
      {shortcuts.map((shortcut) => (
        <div key={shortcut.action} className="flex items-center justify-between gap-4">
          <dt className="min-w-0 truncate">{shortcut.action}</dt>
          <dd>
            <KbdGroup>
              {shortcut.keys.map((key, index) => (
                <React.Fragment key={key}>
                  {index > 0 ? <span>+</span> : null}
                  <Kbd>{key}</Kbd>
                </React.Fragment>
              ))}
            </KbdGroup>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function KbdButtonDemo() {
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button variant="outline" className="justify-between gap-6 text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <HugeiconsIcon icon={Search01Icon} strokeWidth={2} aria-hidden="true" />
            Search
          </span>
          <Kbd>/</Kbd>
        </Button>
        <Button>
          Save changes
          <KbdGroup className="text-primary-foreground/80">
            <Key
              symbol="⌘"
              name="Command"
              className="border-primary-foreground/25 bg-primary-foreground/15 text-primary-foreground"
            />
            <Kbd className="border-primary-foreground/25 bg-primary-foreground/15 text-primary-foreground">
              S
            </Kbd>
          </KbdGroup>
        </Button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-md border bg-popover px-3 py-2 text-popover-foreground text-xs shadow-md">
        <span className="inline-flex items-center gap-1.5">
          <KbdGroup>
            <Key symbol="↑" name="Up arrow" />
            <Key symbol="↓" name="Down arrow" />
          </KbdGroup>
          to navigate
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Kbd>Enter</Kbd>
          to select
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Kbd>Esc</Kbd>
          to close
        </span>
      </div>
    </div>
  );
}

const demos: DemoMap = {
  kbd: KbdDemo,
  "kbd-group": KbdGroupDemo,
  "kbd-button": KbdButtonDemo,
};

export default demos;
