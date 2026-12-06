"use client";

import * as Tabs from "@radix-ui/react-tabs";
import { type ReactNode, useState } from "react";

import { Code, Eye, Monitor, Moon, Sun } from "@/components/icons";
import { cn } from "@/lib/utils";
import { CodeBlock } from "./code-block";

interface ComponentPreviewProps {
  /** The live demo node to render in the preview pane. */
  preview: ReactNode;
  /** Source snippet shown in the Code tab. */
  code: string;
  language?: string;
  className?: string;
  /** Allow the preview pane to be resized horizontally. */
  resizable?: boolean;
  /** Min-height of the preview stage. */
  minH?: string;
  /** Full-bleed demos (e.g. sidebars) skip the centering padding. */
  bleed?: boolean;
}

const FRAME_THEMES = [
  { value: "light", icon: Sun, label: "Light preview" },
  { value: "dark", icon: Moon, label: "Dark preview" },
  { value: "auto", icon: Monitor, label: "Match page theme" },
] as const;

/**
 * A resizable, independently-themeable preview surface with Preview/Code tabs.
 * The stage sits on a tinted, gridded surface (never pure black) and the frame
 * carries its own light/dark state so a component can be inspected either way.
 */
export function ComponentPreview({
  preview,
  code,
  language = "tsx",
  className,
  resizable = true,
  minH = "22rem",
  bleed = false,
}: ComponentPreviewProps) {
  const [frameTheme, setFrameTheme] = useState<"light" | "dark" | "auto">("auto");

  return (
    <Tabs.Root defaultValue="preview" className={cn("w-full", className)}>
      <div className="flex items-center justify-between gap-4">
        <Tabs.List className="inline-flex items-center gap-1 rounded-full border border-border bg-card/60 p-1 backdrop-blur">
          <Tabs.Trigger
            value="preview"
            className="inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 font-medium text-muted-foreground text-sm transition-colors data-[state=active]:bg-primary data-[state=active]:text-primary-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <Eye className="size-4" />
            Preview
          </Tabs.Trigger>
          <Tabs.Trigger
            value="code"
            className="inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 font-medium text-muted-foreground text-sm transition-colors data-[state=active]:bg-primary data-[state=active]:text-primary-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <Code className="size-4" />
            Code
          </Tabs.Trigger>
        </Tabs.List>

        <div
          className="flex items-center gap-1 rounded-full border border-border bg-card/60 p-1 backdrop-blur"
          role="group"
          aria-label="Preview theme"
        >
          {FRAME_THEMES.map(({ value, icon: Icon, label }) => (
            <button
              key={value}
              type="button"
              aria-label={label}
              aria-pressed={frameTheme === value}
              onClick={() => setFrameTheme(value)}
              className={cn(
                "inline-flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                frameTheme === value && "bg-accent text-accent-foreground"
              )}
            >
              <Icon className="size-3.5" />
            </button>
          ))}
        </div>
      </div>

      <Tabs.Content value="preview" className="mt-3 focus-visible:outline-none" tabIndex={-1}>
        <div className={cn(frameTheme === "dark" && "dark", frameTheme === "light" && "light")}>
          <div
            data-preview-stage
            className={cn(
              "relative flex max-w-full items-center justify-center overflow-hidden rounded-2xl border border-border bg-card/40",
              bleed ? "p-4 sm:p-6" : "p-6 sm:p-10",
              // `max-w-full` is what keeps a drag from pushing the pane past
              // the container (and off-screen) — CSS resize honours max-width.
              resizable && "resize-x overflow-auto"
            )}
            style={{ minHeight: minH, ...(resizable ? { minWidth: "min(20rem, 100%)" } : {}) }}
          >
            {/* subtle tinted texture — not a flat black slab */}
            <div className="pointer-events-none absolute inset-0 bg-grid opacity-60" />
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_0%,color-mix(in_oklch,var(--primary)_10%,transparent),transparent)]" />
            <div className="relative w-full min-w-0">{bleed ? preview : <div className="flex justify-center">{preview}</div>}</div>
          </div>
        </div>
      </Tabs.Content>

      <Tabs.Content value="code" className="mt-3 focus-visible:outline-none" tabIndex={-1}>
        <CodeBlock code={code} language={language} />
      </Tabs.Content>
    </Tabs.Root>
  );
}
