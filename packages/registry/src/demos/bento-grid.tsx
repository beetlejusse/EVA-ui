"use client";

import {
  ArrowUpRight01Icon,
  ComputerTerminal01Icon,
  PaintBoardIcon,
  SourceCodeIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type * as React from "react";

import {
  BentoCard,
  BentoCardDescription,
  BentoCardHeader,
  BentoCardMedia,
  BentoCardTitle,
  BentoGrid,
} from "@/components/ui/bento-grid";
import { cn } from "@/lib/utils";

import type { DemoMap } from "./types";

/** The same small panel three times, two of them under another primary color. */
function ThemesGraphic() {
  const panels = [
    { color: "var(--chart-2)", line: "M0 34C14 30 20 12 36 18s22 16 40 4 28-14 44-10" },
    { color: undefined, line: "M0 38C16 36 22 22 38 24s20 6 38-6 26-14 44-14" },
    { color: "var(--chart-5)", line: "M0 16C14 14 22 30 38 28s24-18 40-12 26 14 42 4" },
  ];
  return (
    <div className="absolute inset-0 flex items-end justify-center gap-4 px-6 [mask-image:linear-gradient(black_72%,transparent)]">
      {panels.map((panel, i) => (
        <div
          key={panel.line}
          style={panel.color ? ({ "--primary": panel.color } as React.CSSProperties) : undefined}
          className={cn(
            "w-40 shrink-0 rounded-t-xl border border-b-0 bg-background p-4 shadow-lg",
            i === 1 ? "h-44" : "h-36"
          )}
        >
          <div className="flex items-center justify-between">
            <span className="h-1.5 w-12 rounded-full bg-foreground/20" />
            <span className="flex h-4 w-7 items-center justify-end rounded-full bg-primary px-0.5">
              <span className="size-3 rounded-full bg-background" />
            </span>
          </div>
          <svg
            aria-hidden="true"
            viewBox="0 0 120 44"
            fill="none"
            className="mt-4 w-full text-primary"
          >
            <path d={`${panel.line}V44H0Z`} fill="currentColor" opacity="0.14" />
            <path d={panel.line} stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <div className="mt-4 flex gap-2">
            <span className="h-6 flex-1 rounded-md bg-primary" />
            <span className="h-6 flex-1 rounded-md border" />
          </div>
        </div>
      ))}
    </div>
  );
}

function Key({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "grid size-12 place-items-center rounded-lg border bg-background font-medium text-lg text-muted-foreground shadow-[0_3px_0_0_var(--border)]",
        className
      )}
    >
      {children}
    </span>
  );
}

/** A shortcut being pressed, over a row of keys that fade away. */
function KeysGraphic() {
  return (
    <div className="absolute inset-0 grid place-content-center gap-2.5 [mask-image:radial-gradient(closest-side,black_55%,transparent)]">
      <div className="-translate-x-5 flex gap-2.5">
        {["R", "T", "Y", "U", "I"].map((key) => (
          <Key key={key}>{key}</Key>
        ))}
      </div>
      <div className="flex translate-x-3 gap-2.5">
        <Key>G</Key>
        <Key className="translate-y-[3px] border-primary/60 bg-primary/10 text-primary shadow-none">
          ⌘
        </Key>
        <Key className="translate-y-[3px] border-primary/60 bg-primary/10 text-primary shadow-none">
          K
        </Key>
        <Key>L</Key>
        <Key>M</Key>
      </div>
      <div className="-translate-x-2 flex gap-2.5">
        {["C", "V", "B", "N", "P"].map((key) => (
          <Key key={key}>{key}</Key>
        ))}
      </div>
    </div>
  );
}

/** A file being edited: one line out, one line in. */
function CodeGraphic() {
  const bar = "h-2 rounded-full";
  const line = "flex h-6 items-center gap-2 px-4";
  return (
    <div className="absolute inset-x-6 top-6 bottom-0 overflow-hidden rounded-t-xl border border-b-0 bg-background [mask-image:linear-gradient(black_65%,transparent)]">
      <p className="border-b px-4 py-2 font-mono text-[0.6875rem] text-muted-foreground">
        components/ui/button.tsx
      </p>
      <div className="py-2">
        <div className={line}>
          <span className={cn(bar, "w-10 bg-primary/60")} />
          <span className={cn(bar, "w-20 bg-foreground/20")} />
        </div>
        <div className={cn(line, "ps-8")}>
          <span className={cn(bar, "w-28 bg-foreground/15")} />
        </div>
        <div className={cn(line, "bg-destructive/10 ps-8")}>
          <span className={cn(bar, "w-16 bg-destructive/50")} />
        </div>
        <div className={cn(line, "bg-emerald-500/10 ps-8")}>
          <span className={cn(bar, "w-24 bg-emerald-500/60")} />
          <span className="h-4 w-0.5 rounded-full bg-foreground" />
        </div>
        <div className={line}>
          <span className={cn(bar, "w-8 bg-foreground/20")} />
        </div>
      </div>
    </div>
  );
}

/** An easing curve with its handles, and where the dot is after each frame. */
function CurveGraphic() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 280 176"
      fill="none"
      className="absolute inset-0 size-full text-primary"
      preserveAspectRatio="xMidYMid meet"
    >
      <path d="M60 28v112h160" className="stroke-border" />
      <path
        d="M60 84h160M113 28v112M167 28v112M60 28h160v112"
        className="stroke-border/60"
        strokeDasharray="2 4"
      />
      <path d="M60 140 94 36M220 28h-92" className="stroke-muted-foreground/70" />
      <circle cx="94" cy="36" r="3.5" className="fill-muted-foreground" />
      <circle cx="128" cy="28" r="3.5" className="fill-muted-foreground" />
      <path
        d="M60 140C94 36 128 28 220 28"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <rect
        x="55.5"
        y="135.5"
        width="9"
        height="9"
        rx="2"
        className="fill-card"
        stroke="currentColor"
        strokeWidth="2"
      />
      <rect
        x="215.5"
        y="23.5"
        width="9"
        height="9"
        rx="2"
        className="fill-card"
        stroke="currentColor"
        strokeWidth="2"
      />
      {[60, 110, 148, 176, 196, 209, 216, 220].map((x, i) => (
        <circle key={x} cx={x} cy="158" r="4" fill="currentColor" opacity={0.15 + i * 0.12} />
      ))}
    </svg>
  );
}

/** Two samples of text with the grade they reach in either theme. */
function ContrastGraphic() {
  const samples = [
    { grade: "AAA", className: "bg-foreground text-background", meter: "w-full" },
    { grade: "AA", className: "bg-background text-muted-foreground", meter: "w-3/5" },
  ];
  return (
    <div className="absolute inset-0 flex items-center justify-center gap-3 px-6">
      {samples.map((sample) => (
        <div key={sample.grade} className="w-28">
          <div
            className={cn(
              "grid h-20 place-items-center rounded-lg border font-display font-semibold text-3xl",
              sample.className
            )}
          >
            Aa
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className="h-1 flex-1 rounded-full bg-border">
              <span className={cn("block h-full rounded-full bg-primary", sample.meter)} />
            </span>
            <span className="font-mono text-muted-foreground text-xs">{sample.grade}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

const features = [
  {
    title: "One variable changes everything",
    body: "Every color comes from your tokens. Set a new primary and the buttons, charts, and focus rings follow.",
    graphic: ThemesGraphic,
    span: 2,
  },
  {
    title: "Works without a mouse",
    body: "Arrow keys, shortcuts, and focus behave the way people expect.",
    graphic: KeysGraphic,
  },
  {
    title: "The code is yours",
    body: "Files land in your repository. Edit them like the rest of your app.",
    graphic: CodeGraphic,
  },
  {
    title: "Motion with manners",
    body: "Each effect has a calm version for people who ask for less.",
    graphic: CurveGraphic,
  },
  {
    title: "Contrast you can trust",
    body: "Text clears 4.5 to 1 in the light theme and in the dark one.",
    graphic: ContrastGraphic,
  },
];

function BentoGridDemo() {
  return (
    <section aria-labelledby="bento-grid-demo-title" className="w-full max-w-5xl">
      <h2
        id="bento-grid-demo-title"
        className="max-w-lg text-balance font-display font-semibold text-3xl tracking-tight @lg:text-4xl"
      >
        The details are already done
      </h2>
      <p className="mt-3 max-w-md text-muted-foreground">
        Start from components that were finished on purpose, then make them your own.
      </p>
      <BentoGrid className="mt-8">
        {features.map(({ title, body, graphic: Graphic, span }) => (
          <BentoCard key={title} colSpan={span}>
            <BentoCardMedia aria-hidden="true" className="min-h-48">
              <Graphic />
            </BentoCardMedia>
            <BentoCardHeader>
              <BentoCardTitle asChild>
                <h3>{title}</h3>
              </BentoCardTitle>
              <BentoCardDescription>{body}</BentoCardDescription>
            </BentoCardHeader>
          </BentoCard>
        ))}
      </BentoGrid>
    </section>
  );
}

const guides = [
  { title: "Install", body: "Add your first component in a minute.", icon: ComputerTerminal01Icon },
  { title: "Theme", body: "Map the tokens to your brand.", icon: PaintBoardIcon },
  { title: "Contribute", body: "Read the source and send a patch.", icon: SourceCodeIcon },
];

function BentoGridLinksDemo() {
  return (
    <BentoGrid className="max-w-3xl">
      {guides.map((guide) => (
        <BentoCard key={guide.title} asChild className="group/guide p-5">
          <a
            href={`https://evaui.dev/docs/${guide.title.toLowerCase()}`}
            onClick={(event) => event.preventDefault()}
          >
            <span className="flex items-center justify-between text-muted-foreground">
              <HugeiconsIcon icon={guide.icon} strokeWidth={1.75} className="size-5" />
              <HugeiconsIcon
                icon={ArrowUpRight01Icon}
                strokeWidth={2}
                className="group-hover/guide:-translate-y-0.5 size-4 opacity-50 transition-[translate,opacity] duration-200 group-hover/guide:translate-x-0.5 group-hover/guide:opacity-100 motion-reduce:translate-none"
              />
            </span>
            <BentoCardHeader className="p-0 pt-12">
              <BentoCardTitle>{guide.title}</BentoCardTitle>
              <BentoCardDescription>{guide.body}</BentoCardDescription>
            </BentoCardHeader>
          </a>
        </BentoCard>
      ))}
    </BentoGrid>
  );
}

const week = [
  { day: "M", hours: 46 },
  { day: "T", hours: 72 },
  { day: "W", hours: 58 },
  { day: "T", hours: 92 },
  { day: "F", hours: 80 },
];

function BentoGridRowsDemo() {
  return (
    <BentoGrid columns={4} className="max-w-4xl auto-rows-[9.5rem] gap-3">
      <BentoCard colSpan={2} rowSpan={2}>
        <BentoCardHeader>
          <BentoCardDescription>Focus time this week</BentoCardDescription>
          <BentoCardTitle className="font-semibold text-3xl tabular-nums">21 h 40 m</BentoCardTitle>
        </BentoCardHeader>
        <BentoCardMedia aria-hidden="true" className="flex min-h-32 items-end gap-3 px-6 pb-5">
          {week.map(({ day, hours }, i) => (
            <div key={`${day}${hours}`} className="flex h-full flex-1 flex-col justify-end gap-2">
              <span
                style={{ height: `${hours}%` }}
                className={cn("rounded-md", i === 3 ? "bg-primary" : "bg-muted-foreground/20")}
              />
              <span className="text-center text-muted-foreground text-xs">{day}</span>
            </div>
          ))}
        </BentoCardMedia>
      </BentoCard>
      <BentoCard rowSpan={2}>
        <BentoCardHeader className="pb-2">
          <BentoCardDescription>Next up</BentoCardDescription>
          <BentoCardTitle>Design review</BentoCardTitle>
        </BentoCardHeader>
        <ol className="flex flex-1 flex-col justify-end gap-3 p-6 pt-0 text-sm">
          {["Grace Hopper", "Hedy Lamarr", "Ada Lovelace"].map((name) => (
            <li key={name} className="flex items-center gap-2.5">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-secondary font-medium text-[0.625rem]">
                {name
                  .split(" ")
                  .map((part) => part[0])
                  .join("")}
              </span>
              <span className="truncate">{name}</span>
            </li>
          ))}
        </ol>
      </BentoCard>
      {[
        { label: "Reviews merged", value: "34" },
        { label: "Median wait", value: "2 h" },
      ].map((stat) => (
        <BentoCard key={stat.label}>
          <BentoCardHeader className="h-full justify-between">
            <BentoCardDescription>{stat.label}</BentoCardDescription>
            <BentoCardTitle className="text-3xl tabular-nums">{stat.value}</BentoCardTitle>
          </BentoCardHeader>
        </BentoCard>
      ))}
    </BentoGrid>
  );
}

const demos: DemoMap = {
  "bento-grid": BentoGridDemo,
  "bento-grid-rows": BentoGridRowsDemo,
  "bento-grid-links": BentoGridLinksDemo,
};

export default demos;
