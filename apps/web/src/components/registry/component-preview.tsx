"use client";

import * as Tabs from "@radix-ui/react-tabs";
import type { ReactNode } from "react";

import { Code, Eye } from "@/components/icons";
import { cn } from "@/lib/utils";
import { CodeBlock } from "./code-block";

interface StageProps {
  children: ReactNode;
  className?: string;
  /** Allow the pane to be resized horizontally. */
  resizable?: boolean;
  /** Min-height of the stage. */
  minH?: string;
  /** Full-bleed demos (e.g. sidebars) skip the centering padding. */
  bleed?: boolean;
  /** The demo is the whole stage: no padding, no texture (e.g. backgrounds). */
  flush?: boolean;
}

/**
 * The tinted demo surface (never a black slab): grid texture, a soft primary
 * glow, and an optional resize handle.
 */
export function PreviewStage({
  children,
  className,
  resizable = true,
  minH = "22rem",
  bleed = false,
  flush = false,
}: StageProps) {
  return (
    <div
      data-preview-stage
      className={cn(
        "relative flex max-w-full items-center justify-center overflow-hidden rounded-2xl border border-border bg-card/40",
        flush ? "bg-background" : bleed ? "p-4 sm:p-6" : "p-6 sm:p-10",
        // `max-w-full` is what keeps a drag from pushing the pane past the
        // container (and off-screen) — CSS resize honours max-width.
        resizable && "resize-x overflow-auto",
        className
      )}
      style={{ minHeight: minH, ...(resizable ? { minWidth: "min(20rem, 100%)" } : {}) }}
    >
      {flush ? null : (
        <>
          <div className="pointer-events-none absolute inset-0 bg-grid opacity-60" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_0%,color-mix(in_oklch,var(--primary)_10%,transparent),transparent)]" />
        </>
      )}
      {/* `min-w-0`: wide demos (e.g. a marquee track) must not stretch the stage.
          `@container`: demos lay themselves out by the stage's width (their
          `@lg:`-style variants), so dragging the resize handle behaves like a
          real narrow screen instead of clipping a desktop layout. */}
      <div className="@container relative w-full min-w-0">
        {bleed || flush ? children : <div className="flex justify-center">{children}</div>}
      </div>
      {resizable ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center">
          <div className="h-1 w-8 rounded-full bg-muted-foreground/30" />
        </div>
      ) : null}
    </div>
  );
}

interface ComponentPreviewProps extends Omit<StageProps, "children" | "className"> {
  /** The live demo node to render in the preview pane. */
  preview: ReactNode;
  /** Raw snippet shown (and copied) in the Code tab. */
  code: string;
  /** Server-highlighted HTML for the snippet. */
  codeHtml?: string;
  language?: string;
  className?: string;
}

const pill =
  "inline-flex h-8 items-center gap-1.5 rounded-lg border border-transparent px-3 font-medium text-muted-foreground text-sm transition-colors hover:text-foreground data-[state=active]:border-border data-[state=active]:bg-muted/70 data-[state=active]:text-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";

/** Small preview/code toggle used for usage examples. */
export function ComponentPreview({
  preview,
  code,
  codeHtml,
  language = "tsx",
  className,
  resizable = true,
  minH = "22rem",
  bleed = false,
}: ComponentPreviewProps) {
  return (
    <Tabs.Root defaultValue="preview" className={cn("w-full", className)}>
      <Tabs.List className="inline-flex items-center gap-2">
        <Tabs.Trigger value="preview" className={pill}>
          <Eye className="size-4" />
          Preview
        </Tabs.Trigger>
        <Tabs.Trigger value="code" className={pill}>
          <Code className="size-4" />
          Code
        </Tabs.Trigger>
      </Tabs.List>

      <Tabs.Content value="preview" className="mt-3 focus-visible:outline-none" tabIndex={-1}>
        <PreviewStage resizable={resizable} minH={minH} bleed={bleed}>
          {preview}
        </PreviewStage>
      </Tabs.Content>

      <Tabs.Content value="code" className="mt-3 focus-visible:outline-none" tabIndex={-1}>
        <CodeBlock code={code} html={codeHtml} language={language} collapsible />
      </Tabs.Content>
    </Tabs.Root>
  );
}
