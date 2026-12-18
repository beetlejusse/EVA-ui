"use client";

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";

import type { DemoMap } from "./types";

const folders = ["Inbox", "Drafts", "Sent", "Archive"];

function ResizableDemo() {
  return (
    <div className="h-56 w-full max-w-lg">
      <ResizablePanelGroup className="rounded-lg border bg-card text-card-foreground">
        <ResizablePanel defaultSize="35%" minSize="20%" maxSize="50%">
          <ul className="grid gap-1 p-3 text-sm">
            {folders.map((folder) => (
              <li
                key={folder}
                className="truncate rounded-sm px-2 py-1.5 first:bg-accent first:text-accent-foreground"
              >
                {folder}
              </li>
            ))}
          </ul>
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="Resize folder list" />
        <ResizablePanel defaultSize="65%" minSize="30%">
          <div className="grid gap-1 p-4">
            <p className="font-medium text-sm">Grace Hopper</p>
            <p className="text-muted-foreground text-sm">
              The compiler notes are attached. Drag the handle, or focus it and press the arrow
              keys, to give this pane more room.
            </p>
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}

function ResizableVerticalDemo() {
  return (
    <div className="h-64 w-full max-w-sm">
      <ResizablePanelGroup
        orientation="vertical"
        className="rounded-lg border bg-card text-card-foreground"
      >
        <ResizablePanel defaultSize="30%" minSize="20%">
          <div className="flex h-full items-center justify-center p-4 font-medium text-sm">
            Header
          </div>
        </ResizablePanel>
        <ResizableHandle aria-label="Resize header" />
        <ResizablePanel defaultSize="70%" minSize="30%">
          <div className="flex h-full items-center justify-center p-4 text-muted-foreground text-sm">
            Content
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}

function ResizableNestedDemo() {
  return (
    <div className="h-72 w-full max-w-xl">
      <ResizablePanelGroup className="rounded-lg border bg-card font-mono text-card-foreground text-xs">
        <ResizablePanel defaultSize="28%" minSize="15%" collapsible collapsedSize="0%">
          <div className="grid gap-1.5 p-3">
            <p className="text-muted-foreground">src</p>
            <p className="ps-3">app.tsx</p>
            <p className="ps-3">routes.ts</p>
            <p className="ps-3">theme.css</p>
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="Resize file tree" />
        <ResizablePanel defaultSize="72%" minSize="40%">
          <ResizablePanelGroup orientation="vertical">
            <ResizablePanel defaultSize="65%" minSize="25%">
              <div className="grid gap-1 p-3">
                <p className="text-muted-foreground">app.tsx</p>
                <p>export function App() {"{"}</p>
                <p className="ps-4">return &lt;Routes /&gt;;</p>
                <p>{"}"}</p>
              </div>
            </ResizablePanel>
            <ResizableHandle withHandle aria-label="Resize terminal" />
            <ResizablePanel defaultSize="35%" minSize="20%">
              <div className="grid gap-1 p-3">
                <p className="text-muted-foreground">Terminal</p>
                <p>$ bun run dev</p>
                <p className="text-emerald-700 dark:text-emerald-400">ready in 212 ms</p>
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}

const demos: DemoMap = {
  resizable: ResizableDemo,
  "resizable-vertical": ResizableVerticalDemo,
  "resizable-nested": ResizableNestedDemo,
};

export default demos;
