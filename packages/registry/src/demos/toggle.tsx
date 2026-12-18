"use client";

import {
  Bookmark02Icon,
  Mic01Icon,
  MicOff01Icon,
  PinIcon,
  TextBoldIcon,
  TextItalicIcon,
  TextUnderlineIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Toggle } from "@/components/ui/toggle";

import type { DemoMap } from "./types";

function ToggleDemo() {
  return (
    <Toggle variant="outline" className="data-[state=on]:[&_svg]:fill-current">
      <HugeiconsIcon icon={Bookmark02Icon} strokeWidth={2} />
      Bookmark
    </Toggle>
  );
}

function ToggleVariantsDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <div className="flex items-center gap-1">
        <Toggle aria-label="Bold" defaultPressed>
          <HugeiconsIcon icon={TextBoldIcon} strokeWidth={2} />
        </Toggle>
        <Toggle aria-label="Italic">
          <HugeiconsIcon icon={TextItalicIcon} strokeWidth={2} />
        </Toggle>
        <Toggle aria-label="Underline">
          <HugeiconsIcon icon={TextUnderlineIcon} strokeWidth={2} />
        </Toggle>
      </div>
      <div className="flex items-center gap-2">
        <Toggle variant="outline" aria-label="Bold" defaultPressed>
          <HugeiconsIcon icon={TextBoldIcon} strokeWidth={2} />
        </Toggle>
        <Toggle variant="outline" aria-label="Italic">
          <HugeiconsIcon icon={TextItalicIcon} strokeWidth={2} />
        </Toggle>
        <Toggle variant="outline" aria-label="Underline">
          <HugeiconsIcon icon={TextUnderlineIcon} strokeWidth={2} />
        </Toggle>
      </div>
    </div>
  );
}

function ToggleSizesDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Toggle variant="outline" size="sm">
        <HugeiconsIcon icon={PinIcon} strokeWidth={2} />
        Small
      </Toggle>
      <Toggle variant="outline">
        <HugeiconsIcon icon={PinIcon} strokeWidth={2} />
        Default
      </Toggle>
      <Toggle variant="outline" size="lg">
        <HugeiconsIcon icon={PinIcon} strokeWidth={2} />
        Large
      </Toggle>
    </div>
  );
}

function ToggleControlledDemo() {
  const [muted, setMuted] = React.useState(false);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-2">
        <Toggle variant="outline" pressed={muted} onPressedChange={setMuted}>
          <HugeiconsIcon icon={muted ? MicOff01Icon : Mic01Icon} strokeWidth={2} />
          Mute
        </Toggle>
        <Toggle variant="outline" disabled>
          <HugeiconsIcon icon={PinIcon} strokeWidth={2} />
          Pin for everyone
        </Toggle>
      </div>
      <p className="text-muted-foreground text-sm" aria-live="polite">
        {muted ? "Your microphone is muted." : "Your microphone is on."}
      </p>
    </div>
  );
}

const demos: DemoMap = {
  toggle: ToggleDemo,
  "toggle-variants": ToggleVariantsDemo,
  "toggle-sizes": ToggleSizesDemo,
  "toggle-controlled": ToggleControlledDemo,
};

export default demos;
