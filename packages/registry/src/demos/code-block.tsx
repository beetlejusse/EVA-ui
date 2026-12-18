"use client";

import { CodeBlock, CodeBlockTabs } from "@/components/ui/code-block";

import type { DemoMap } from "./types";

const hook = `
import * as React from "react";

/** Follows a media query, also while the page is rendered on the server. */
export function useMediaQuery(query: string, fallback = false) {
  const subscribe = React.useCallback(
    (notify: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", notify);
      return () => media.removeEventListener("change", notify);
    },
    [query]
  );

  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => fallback // what the server assumes
  );
}
`;

function CodeBlockDemo() {
  return (
    <CodeBlock
      className="w-full max-w-2xl shadow-sm"
      filename="hooks/use-media-query.ts"
      code={hook}
      lineNumbers
      highlightLines="14-18"
    />
  );
}

const diff = `
export function SaveButton({ onSave }: { onSave: () => Promise<void> }) {
  const [saving, setSaving] = useState(false);
  return (
    <button disabled={saving} onClick={save} className="btn btn-primary">
      {saving ? "Saving..." : "Save"}
    </button>
    <AsyncButton onClick={onSave} pendingLabel="Saving" successLabel="Saved">
      Save
    </AsyncButton>
  );
}
`;

function CodeBlockDiffDemo() {
  return (
    <CodeBlock
      className="w-full max-w-2xl"
      filename="save-button.tsx"
      code={diff}
      removedLines="2, 4-6"
      addedLines="7-9"
    />
  );
}

const files = [
  {
    filename: "app/page.tsx",
    highlightLines: [6],
    code: `
import { Dock, DockItem } from "@/components/ui/dock";

export default function Page() {
  return (
    <main className="grid min-h-dvh place-items-center">
      <Dock label="Workspace" magnify={1.5}>
        <DockItem label="Home" href="/" active>
          <HomeIcon />
        </DockItem>
      </Dock>
    </main>
  );
}`,
  },
  {
    filename: "globals.css",
    code: `
@import "tailwindcss";

/* One accent. Everything else follows it. */
:root {
  --primary: oklch(0.55 0.24 292);
  --ring: var(--primary);
  --radius: 0.75rem;
}

.dark {
  --primary: oklch(0.68 0.2 292);
}

main > a:hover {
  color: color-mix(in oklab, var(--primary) 80%, white);
}`,
  },
  {
    filename: "components.json",
    code: `
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "rsc": true,
  "tailwind": { "css": "app/globals.css", "cssVariables": true },
  "registries": {
    "@evaui": "https://evaui.dev/r/{name}.json"
  }
}`,
  },
  {
    filename: "setup.sh",
    code: `
# Add the registry once, then any component by name
npx shadcn@latest init --yes
npx shadcn@latest add @evaui/dock && bun run dev

export EVAUI_REGISTRY="https://evaui.dev/r"
curl -s "$EVAUI_REGISTRY/dock.json" | head -n 20`,
  },
];

function CodeBlockTabsDemo() {
  return <CodeBlockTabs files={files} lineNumbers className="w-full max-w-2xl" />;
}

const page = `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Harbor log</title>
    <style>
      body { margin: 0 auto; max-width: 40rem; }
    </style>
    <script>
      if (localStorage.theme === "dark") {
        document.documentElement.classList.add("dark");
      }
    </script>
  </head>
  <body>
    <h1>Low water after dark</h1>
    <p>The fleet is in. Next high tide at <time datetime="02:18">02:18</time>.</p>
  </body>
</html>
`;

function CodeBlockFoldDemo() {
  return (
    <div className="w-full max-w-xl">
      <CodeBlock code={page} language="html" maxLines={8} />
    </div>
  );
}

const demos: DemoMap = {
  "code-block": CodeBlockDemo,
  "code-block-tabs": CodeBlockTabsDemo,
  "code-block-diff": CodeBlockDiffDemo,
  "code-block-fold": CodeBlockFoldDemo,
};

export default demos;
