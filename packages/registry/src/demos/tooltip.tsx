"use client";

import {
  Copy01Icon,
  TextBoldIcon,
  TextItalicIcon,
  TextUnderlineIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

import type { DemoMap } from "./types";

function TooltipDemo() {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline" size="icon" aria-label="Copy install command">
          <HugeiconsIcon icon={Copy01Icon} strokeWidth={2} aria-hidden="true" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>Copy install command</TooltipContent>
    </Tooltip>
  );
}

const sides = ["top", "right", "bottom", "left"] as const;

function TooltipSidesDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {sides.map((side) => (
        <Tooltip key={side}>
          <TooltipTrigger asChild>
            <Button variant="outline" className="capitalize">
              {side}
            </Button>
          </TooltipTrigger>
          <TooltipContent side={side}>Opens on the {side}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}

const formats = [
  { label: "Bold", shortcut: "Ctrl B", icon: TextBoldIcon },
  { label: "Italic", shortcut: "Ctrl I", icon: TextItalicIcon },
  { label: "Underline", shortcut: "Ctrl U", icon: TextUnderlineIcon },
];

function TooltipProviderDemo() {
  return (
    <TooltipProvider delayDuration={500} skipDelayDuration={400}>
      <div
        role="group"
        aria-label="Text formatting"
        className="flex items-center gap-1 rounded-md border p-1 shadow-xs"
      >
        {formats.map((format) => (
          <Tooltip key={format.label}>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="size-8" aria-label={format.label}>
                <HugeiconsIcon icon={format.icon} strokeWidth={2} aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="flex items-center gap-2">
              {format.label}
              <kbd className="rounded-sm bg-background/20 px-1 font-sans text-[0.625rem]">
                {format.shortcut}
              </kbd>
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}

function TooltipDisabledDemo() {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          aria-disabled="true"
          className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:active:translate-y-0"
          onClick={(event) => event.preventDefault()}
        >
          Publish
        </Button>
      </TooltipTrigger>
      <TooltipContent>Only maintainers can publish a release.</TooltipContent>
    </Tooltip>
  );
}

const demos: DemoMap = {
  tooltip: TooltipDemo,
  "tooltip-sides": TooltipSidesDemo,
  "tooltip-provider": TooltipProviderDemo,
  "tooltip-disabled": TooltipDisabledDemo,
};

export default demos;
