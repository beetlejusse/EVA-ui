"use client";

import * as Tabs from "@radix-ui/react-tabs";
import { type ReactNode, useCallback, useState } from "react";

import { Check, Code, Copy, Eye } from "@/components/icons";
import { cn } from "@/lib/utils";

const pill =
  "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3.5 font-medium text-sm transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";

const trigger = cn(
  pill,
  "border-transparent text-muted-foreground hover:text-foreground",
  "data-[state=active]:border-border data-[state=active]:bg-muted/70 data-[state=active]:text-foreground"
);

/**
 * Page-level Preview / Code switcher for a component page. The Preview tab
 * holds only the live demo (+ props); switching to Code reveals installation
 * and the full source. `copyValue` powers the top-right copy action (the
 * install command).
 */
export function ComponentView({
  preview,
  code,
  copyValue,
}: {
  preview: ReactNode;
  code: ReactNode;
  copyValue?: string;
}) {
  const [copied, setCopied] = useState(false);

  const copy = useCallback(async () => {
    if (!copyValue) return;
    try {
      await navigator.clipboard.writeText(copyValue);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable — fail silently.
    }
  }, [copyValue]);

  return (
    <Tabs.Root defaultValue="preview">
      <div className="flex items-center justify-between gap-4">
        <Tabs.List className="inline-flex items-center gap-2">
          <Tabs.Trigger value="preview" className={trigger}>
            <Eye className="size-4" />
            Preview
          </Tabs.Trigger>
          <Tabs.Trigger value="code" className={trigger}>
            <Code className="size-4" />
            Code
          </Tabs.Trigger>
        </Tabs.List>

        {copyValue ? (
          <button
            type="button"
            onClick={copy}
            className={cn(pill, "border-border text-muted-foreground hover:text-foreground")}
          >
            {copied ? (
              <>
                <Check className="size-3.5 text-emerald-500" />
                Copied
              </>
            ) : (
              <>
                <Copy className="size-3.5" />
                Copy install
              </>
            )}
          </button>
        ) : null}
      </div>

      <Tabs.Content value="preview" className="mt-5 focus-visible:outline-none" tabIndex={-1}>
        {preview}
      </Tabs.Content>
      <Tabs.Content value="code" className="mt-5 focus-visible:outline-none" tabIndex={-1}>
        {code}
      </Tabs.Content>
    </Tabs.Root>
  );
}

/**
 * TypeScript / JavaScript source switcher. Both variants arrive pre-rendered
 * (server-highlighted) as nodes; this only flips between them.
 */
export function SourceTabs({ ts, js }: { ts: ReactNode; js: ReactNode }) {
  return (
    <Tabs.Root defaultValue="ts">
      <Tabs.List className="inline-flex items-center gap-1 rounded-lg border border-border bg-card/60 p-1">
        {(["ts", "js"] as const).map((lang) => (
          <Tabs.Trigger
            key={lang}
            value={lang}
            className="inline-flex h-7 items-center gap-1.5 rounded-md px-3 font-medium text-muted-foreground text-xs uppercase tracking-wide transition-colors data-[state=active]:bg-muted data-[state=active]:text-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            {lang === "ts" ? "TypeScript" : "JavaScript"}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      <Tabs.Content value="ts" className="focus-visible:outline-none" tabIndex={-1}>
        {ts}
      </Tabs.Content>
      <Tabs.Content value="js" className="focus-visible:outline-none" tabIndex={-1}>
        {js}
      </Tabs.Content>
    </Tabs.Root>
  );
}
