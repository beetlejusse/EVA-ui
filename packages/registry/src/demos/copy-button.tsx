"use client";

import { CopyButton } from "@/components/ui/copy-button";

import type { DemoMap } from "./types";

const command = "npx shadcn@latest add @evaui/copy-button";

function CopyButtonDemo() {
  return (
    <div className="w-full max-w-md">
      <p className="font-medium text-sm">Add it to your project</p>
      <div className="mt-3 flex items-center gap-3 rounded-lg border bg-card py-1.5 ps-4 pe-1.5 shadow-xs">
        <span aria-hidden="true" className="select-none font-mono text-primary text-sm">
          $
        </span>
        <code className="min-w-0 flex-1 truncate font-mono text-sm">{command}</code>
        <CopyButton value={command} label="Copy the install command" size="sm" />
      </div>
      <p className="mt-3 text-muted-foreground text-sm">
        One file lands in your components folder. It is yours from there.
      </p>
    </div>
  );
}

const link = "https://evaui.dev/r/4f2c9e";

function CopyButtonTextDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <div className="flex gap-2">
        <div className="flex h-9 min-w-0 flex-1 items-center rounded-md border border-input bg-background px-3 text-muted-foreground text-sm shadow-xs">
          <span className="truncate">{link}</span>
        </div>
        <CopyButton value={link} variant="default">
          Copy link
        </CopyButton>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <CopyButton value={link} variant="outline" size="sm">
          Copy as text
        </CopyButton>
        <CopyButton value={`[Release 4f2c9e](${link})`} variant="secondary">
          Copy as Markdown
        </CopyButton>
        <CopyButton value={link} label="Copy link" variant="outline" size="lg" />
      </div>
    </div>
  );
}

const tokens = [
  { name: "--primary", use: "Actions, links, focus" },
  { name: "--foreground", use: "Text and icons" },
  { name: "--border", use: "Hairlines" },
];

function CopyButtonComputedDemo() {
  return (
    <ul className="w-full max-w-sm divide-y rounded-lg border bg-card">
      {tokens.map((token) => (
        <li key={token.name} className="flex items-center gap-3 py-2.5 ps-4 pe-2.5">
          <span
            aria-hidden="true"
            className="size-8 shrink-0 rounded-md border"
            style={{ background: `var(${token.name})` }}
          />
          <span className="min-w-0 flex-1">
            <span className="block truncate font-mono text-sm">{token.name}</span>
            <span className="block truncate text-muted-foreground text-xs">{token.use}</span>
          </span>
          <CopyButton
            size="sm"
            label={`Copy the value of ${token.name}`}
            value={() =>
              getComputedStyle(document.documentElement).getPropertyValue(token.name).trim()
            }
          />
        </li>
      ))}
    </ul>
  );
}

const demos: DemoMap = {
  "copy-button": CopyButtonDemo,
  "copy-button-text": CopyButtonTextDemo,
  "copy-button-computed": CopyButtonComputedDemo,
};

export default demos;
