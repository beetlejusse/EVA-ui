"use client";

import {
  Copy01Icon,
  Delete02Icon,
  File01Icon,
  FolderOpenIcon,
  PencilEdit02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";

import type { DemoMap } from "./types";

const targetClasses =
  "flex h-36 w-full max-w-sm select-none flex-col items-center justify-center gap-1 rounded-lg border border-dashed text-center text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=open]:bg-accent/40";

function ContextMenuDemo() {
  return (
    <ContextMenu>
      <ContextMenuTrigger tabIndex={0} className={targetClasses}>
        <span>Right-click or long-press here</span>
        <span className="text-muted-foreground text-xs">
          With a keyboard, focus the area and press Shift + F10
        </span>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-56">
        <ContextMenuItem>
          Back
          <ContextMenuShortcut>⌘[</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem disabled>
          Forward
          <ContextMenuShortcut>⌘]</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem>
          Reload
          <ContextMenuShortcut>⌘R</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuSub>
          <ContextMenuSubTrigger>More tools</ContextMenuSubTrigger>
          <ContextMenuSubContent className="w-52">
            <ContextMenuItem>
              Save page as…
              <ContextMenuShortcut>⇧⌘S</ContextMenuShortcut>
            </ContextMenuItem>
            <ContextMenuItem>Create shortcut…</ContextMenuItem>
            <ContextMenuItem>Name window…</ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem>Developer tools</ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuSeparator />
        <ContextMenuItem>
          Print…
          <ContextMenuShortcut>⌘P</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem>View page source</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}

function ContextMenuOptionsDemo() {
  const [showGrid, setShowGrid] = React.useState(true);
  const [snapToGrid, setSnapToGrid] = React.useState(false);
  const [zoom, setZoom] = React.useState("100");

  return (
    <ContextMenu>
      <ContextMenuTrigger tabIndex={0} className={targetClasses}>
        <span>Canvas at {zoom}%</span>
        <span className="text-muted-foreground text-xs">
          Grid {showGrid ? "visible" : "hidden"} · Snapping {snapToGrid ? "on" : "off"}
        </span>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-52">
        <ContextMenuCheckboxItem checked={showGrid} onCheckedChange={setShowGrid}>
          Show grid
          <ContextMenuShortcut>⌘G</ContextMenuShortcut>
        </ContextMenuCheckboxItem>
        <ContextMenuCheckboxItem checked={snapToGrid} onCheckedChange={setSnapToGrid}>
          Snap to grid
        </ContextMenuCheckboxItem>
        <ContextMenuSeparator />
        <ContextMenuLabel inset>Zoom</ContextMenuLabel>
        <ContextMenuRadioGroup value={zoom} onValueChange={setZoom}>
          <ContextMenuRadioItem value="50">50%</ContextMenuRadioItem>
          <ContextMenuRadioItem value="100">100%</ContextMenuRadioItem>
          <ContextMenuRadioItem value="200">200%</ContextMenuRadioItem>
        </ContextMenuRadioGroup>
        <ContextMenuSeparator />
        <ContextMenuItem inset onSelect={() => setZoom("100")}>
          Reset zoom
          <ContextMenuShortcut>⌘0</ContextMenuShortcut>
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}

const files = [
  { name: "Q3-roadmap.pdf", size: "2.4 MB" },
  { name: "brand-guidelines.fig", size: "18 MB" },
  { name: "launch-checklist.md", size: "4 KB" },
];

function ContextMenuListDemo() {
  const [status, setStatus] = React.useState("Right-click a file for more actions.");

  return (
    <div className="grid w-full max-w-sm gap-2">
      <ul className="grid gap-1 rounded-lg border p-1">
        {files.map((file) => (
          <li key={file.name}>
            <ContextMenu>
              <ContextMenuTrigger asChild>
                <button
                  type="button"
                  className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-left text-sm outline-none hover:bg-accent/60 focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=open]:bg-accent data-[state=open]:text-accent-foreground"
                  onClick={() => setStatus(`Opened ${file.name}.`)}
                >
                  <HugeiconsIcon
                    icon={File01Icon}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground"
                  />
                  <span className="flex-1 truncate">{file.name}</span>
                  <span className="text-muted-foreground text-xs">{file.size}</span>
                </button>
              </ContextMenuTrigger>
              <ContextMenuContent className="w-48">
                <ContextMenuItem onSelect={() => setStatus(`Opened ${file.name}.`)}>
                  <HugeiconsIcon icon={FolderOpenIcon} strokeWidth={2} aria-hidden="true" />
                  Open
                </ContextMenuItem>
                <ContextMenuItem onSelect={() => setStatus(`Renaming ${file.name}.`)}>
                  <HugeiconsIcon icon={PencilEdit02Icon} strokeWidth={2} aria-hidden="true" />
                  Rename
                </ContextMenuItem>
                <ContextMenuItem onSelect={() => setStatus(`Duplicated ${file.name}.`)}>
                  <HugeiconsIcon icon={Copy01Icon} strokeWidth={2} aria-hidden="true" />
                  Duplicate
                </ContextMenuItem>
                <ContextMenuSeparator />
                <ContextMenuItem
                  variant="destructive"
                  onSelect={() => setStatus(`Moved ${file.name} to the trash.`)}
                >
                  <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} aria-hidden="true" />
                  Move to trash
                </ContextMenuItem>
              </ContextMenuContent>
            </ContextMenu>
          </li>
        ))}
      </ul>
      <p aria-live="polite" className="px-1 text-muted-foreground text-xs">
        {status}
      </p>
    </div>
  );
}

const demos: DemoMap = {
  "context-menu": ContextMenuDemo,
  "context-menu-options": ContextMenuOptionsDemo,
  "context-menu-list": ContextMenuListDemo,
};

export default demos;
