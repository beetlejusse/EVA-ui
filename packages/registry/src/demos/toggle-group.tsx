"use client";

import {
  GridViewIcon,
  KanbanIcon,
  ListViewIcon,
  TextAlignCenterIcon,
  TextAlignLeftIcon,
  TextAlignRightIcon,
  TextBoldIcon,
  TextItalicIcon,
  TextUnderlineIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import type { DemoMap } from "./types";

function ToggleGroupDemo() {
  return (
    <ToggleGroup
      type="multiple"
      variant="outline"
      defaultValue={["bold"]}
      aria-label="Text formatting"
    >
      <ToggleGroupItem value="bold" aria-label="Bold">
        <HugeiconsIcon icon={TextBoldIcon} strokeWidth={2} />
      </ToggleGroupItem>
      <ToggleGroupItem value="italic" aria-label="Italic">
        <HugeiconsIcon icon={TextItalicIcon} strokeWidth={2} />
      </ToggleGroupItem>
      <ToggleGroupItem value="underline" aria-label="Underline">
        <HugeiconsIcon icon={TextUnderlineIcon} strokeWidth={2} />
      </ToggleGroupItem>
    </ToggleGroup>
  );
}

const views = [
  { value: "list", label: "List", icon: ListViewIcon },
  { value: "grid", label: "Grid", icon: GridViewIcon },
  { value: "board", label: "Board", icon: KanbanIcon },
];

function ToggleGroupSingleDemo() {
  const [view, setView] = React.useState("grid");

  return (
    <div className="flex flex-col items-center gap-3">
      <ToggleGroup
        type="single"
        variant="outline"
        value={view}
        onValueChange={(next) => {
          if (next) setView(next);
        }}
        aria-label="View"
      >
        {views.map((option) => (
          <ToggleGroupItem key={option.value} value={option.value} className="px-3">
            <HugeiconsIcon icon={option.icon} strokeWidth={2} />
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <p className="text-muted-foreground text-sm" aria-live="polite">
        Showing projects as a {view}.
      </p>
    </div>
  );
}

const ranges = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

function ToggleGroupSizesDemo() {
  return (
    <div className="flex flex-col items-center gap-4">
      {(["sm", "default", "lg"] as const).map((size) => (
        <ToggleGroup
          key={size}
          type="single"
          variant="outline"
          size={size}
          defaultValue="week"
          aria-label={`Date range, ${size} size`}
        >
          {ranges.map((range) => (
            <ToggleGroupItem key={range.value} value={range.value} className="px-3">
              {range.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      ))}
    </div>
  );
}

function ToggleGroupVerticalDemo() {
  return (
    <div className="flex items-start justify-center gap-8">
      <ToggleGroup
        type="single"
        variant="outline"
        orientation="vertical"
        defaultValue="left"
        aria-label="Text alignment"
      >
        <ToggleGroupItem value="left" aria-label="Align left">
          <HugeiconsIcon icon={TextAlignLeftIcon} strokeWidth={2} />
        </ToggleGroupItem>
        <ToggleGroupItem value="center" aria-label="Align center">
          <HugeiconsIcon icon={TextAlignCenterIcon} strokeWidth={2} />
        </ToggleGroupItem>
        <ToggleGroupItem value="right" aria-label="Align right" disabled>
          <HugeiconsIcon icon={TextAlignRightIcon} strokeWidth={2} />
        </ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup
        type="multiple"
        orientation="vertical"
        defaultValue={["italic"]}
        aria-label="Text formatting"
      >
        <ToggleGroupItem value="bold" aria-label="Bold">
          <HugeiconsIcon icon={TextBoldIcon} strokeWidth={2} />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="Italic">
          <HugeiconsIcon icon={TextItalicIcon} strokeWidth={2} />
        </ToggleGroupItem>
        <ToggleGroupItem value="underline" aria-label="Underline">
          <HugeiconsIcon icon={TextUnderlineIcon} strokeWidth={2} />
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}

const demos: DemoMap = {
  "toggle-group": ToggleGroupDemo,
  "toggle-group-single": ToggleGroupSingleDemo,
  "toggle-group-sizes": ToggleGroupSizesDemo,
  "toggle-group-vertical": ToggleGroupVerticalDemo,
};

export default demos;
