"use client";

import {
  Calendar03Icon,
  Chat01Icon,
  Comment02Icon,
  Cursor02Icon,
  Delete02Icon,
  DiscordIcon,
  File02Icon,
  GithubIcon,
  Home03Icon,
  Image02Icon,
  InboxIcon,
  Linkedin01Icon,
  MusicNote03Icon,
  NewTwitterIcon,
  PenTool02Icon,
  Settings02Icon,
  SquareIcon,
  TextIcon,
  YoutubeIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Dock, DockItem, DockSeparator } from "@/components/ui/dock";

import type { DemoMap } from "./types";

const places = [
  { name: "Home", icon: Home03Icon, line: "Good morning, Ada. Nothing is on fire." },
  { name: "Inbox", icon: InboxIcon, line: "Three threads are waiting for a reply." },
  { name: "Calendar", icon: Calendar03Icon, line: "Design review with Grace at 14:00." },
  { name: "Messages", icon: Chat01Icon, line: "Hedy shared two new prototypes." },
  { name: "Notes", icon: File02Icon, line: "You left off at the pricing page." },
  { name: "Music", icon: MusicNote03Icon, line: "Paused, 2:14 into the quiet part." },
];

function DockDemo() {
  const [place, setPlace] = React.useState("Inbox");
  const line = places.find((item) => item.name === place)?.line;

  return (
    <div className="flex h-80 w-full flex-col items-center justify-between">
      <div
        aria-live="polite"
        className="flex flex-1 flex-col items-center justify-center text-center"
      >
        <p className="font-display font-semibold text-4xl tracking-tight @lg:text-5xl">{place}</p>
        <p className="mt-3 text-balance text-muted-foreground">{line}</p>
      </div>
      <Dock label="Workspace" className="max-sm:[&>:nth-child(n+7)]:hidden">
        {places.map((item) => (
          <DockItem
            key={item.name}
            label={item.name}
            active={item.name === place}
            onClick={() => setPlace(item.name)}
          >
            <HugeiconsIcon icon={item.icon} strokeWidth={1.75} />
          </DockItem>
        ))}
        <DockSeparator />
        <DockItem label="Settings">
          <HugeiconsIcon icon={Settings02Icon} strokeWidth={1.75} />
        </DockItem>
        <DockItem label="Trash">
          <HugeiconsIcon icon={Delete02Icon} strokeWidth={1.75} />
        </DockItem>
      </Dock>
    </div>
  );
}

const tools = [
  { name: "Select", icon: Cursor02Icon },
  { name: "Frame", icon: SquareIcon },
  { name: "Pen", icon: PenTool02Icon },
  { name: "Text", icon: TextIcon },
  { name: "Image", icon: Image02Icon },
];

function DockVerticalDemo() {
  const [tool, setTool] = React.useState("Pen");
  return (
    <div className="relative h-96 w-full max-w-2xl overflow-hidden rounded-xl border bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-[size:20px_20px] bg-background">
      <svg
        viewBox="0 0 360 260"
        aria-hidden="true"
        className="absolute inset-y-8 end-5 h-80 max-w-[60%] text-primary @lg:end-8 @lg:max-w-[70%]"
        fill="none"
      >
        <rect x="24" y="20" width="312" height="220" rx="10" className="fill-card stroke-border" />
        <path
          d="M60 190C96 96 150 70 188 128s74 44 112-52"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path d="M188 128 150 74M188 128l38 54" className="stroke-muted-foreground" />
        {[
          [60, 190],
          [188, 128],
          [300, 76],
        ].map(([x = 0, y = 0]) => (
          <rect
            key={x}
            x={x - 4}
            y={y - 4}
            width="8"
            height="8"
            rx="1.5"
            className="fill-background"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        ))}
        {[
          [150, 74],
          [226, 182],
        ].map(([x = 0, y = 0]) => (
          <circle key={x} cx={x} cy={y} r="3.5" className="fill-muted-foreground" />
        ))}
      </svg>
      <Dock
        label="Tools"
        orientation="vertical"
        magnify={1.4}
        range={90}
        className="-translate-y-1/2 absolute start-4 top-1/2"
      >
        {tools.map((item) => (
          <DockItem
            key={item.name}
            label={item.name}
            aria-pressed={tool === item.name}
            onClick={() => setTool(item.name)}
            className="aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            <HugeiconsIcon icon={item.icon} strokeWidth={1.75} />
          </DockItem>
        ))}
        <DockSeparator />
        <DockItem label="Comment">
          <HugeiconsIcon icon={Comment02Icon} strokeWidth={1.75} />
        </DockItem>
      </Dock>
    </div>
  );
}

const channels = [
  { name: "GitHub", icon: GithubIcon },
  { name: "X", icon: NewTwitterIcon },
  { name: "Discord", icon: DiscordIcon },
  { name: "YouTube", icon: YoutubeIcon },
  { name: "LinkedIn", icon: Linkedin01Icon },
];

function DockLinksDemo() {
  return (
    <div className="flex flex-col items-center gap-5 pt-6">
      <Dock label="Channels" magnify={1.35} range={80} className="rounded-full">
        {channels.map((channel) => (
          <DockItem
            key={channel.name}
            label={channel.name}
            href={`https://evaui.dev/${channel.name.toLowerCase()}`}
            onClick={(event) => event.preventDefault()}
            className="rounded-full bg-transparent text-muted-foreground"
          >
            <HugeiconsIcon icon={channel.icon} strokeWidth={1.75} />
          </DockItem>
        ))}
      </Dock>
      <p className="text-muted-foreground text-sm">Find the people who build it</p>
    </div>
  );
}

const demos: DemoMap = {
  dock: DockDemo,
  "dock-vertical": DockVerticalDemo,
  "dock-links": DockLinksDemo,
};

export default demos;
