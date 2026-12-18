"use client";

import {
  Calendar03Icon,
  ChartLineData01Icon,
  ComputerTerminal01Icon,
  DatabaseIcon,
  File01Icon,
  GitBranchIcon,
  Globe02Icon,
  Mail01Icon,
  Message01Icon,
  PackageIcon,
  PauseIcon,
  PlayIcon,
  UserMultipleIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { BeamConnector } from "@/components/ui/beam-connector";
import { Button } from "@/components/ui/button";

import type { DemoMap } from "./types";

type IconName = React.ComponentProps<typeof HugeiconsIcon>["icon"];

/** A small tile. `relative` and a solid background keep the lines behind it. */
const Node = React.forwardRef<HTMLDivElement, { icon: IconName; label: string }>(
  ({ icon, label }, ref) => (
    <div
      ref={ref}
      className="relative z-10 grid size-11 place-items-center rounded-xl border bg-card shadow-sm @lg:size-12"
    >
      <HugeiconsIcon icon={icon} strokeWidth={1.8} className="size-5" />
      <span className="sr-only">{label}</span>
    </div>
  )
);
Node.displayName = "Node";

function BeamConnectorDemo() {
  const [paused, setPaused] = React.useState(false);
  const stage = React.useRef<HTMLDivElement>(null);
  const hub = React.useRef<HTMLDivElement>(null);
  const mail = React.useRef<HTMLDivElement>(null);
  const calendar = React.useRef<HTMLDivElement>(null);
  const files = React.useRef<HTMLDivElement>(null);
  const data = React.useRef<HTMLDivElement>(null);
  const chat = React.useRef<HTMLDivElement>(null);
  const charts = React.useRef<HTMLDivElement>(null);
  const people = React.useRef<HTMLDivElement>(null);

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-6">
      <div ref={stage} className="relative flex w-full items-center justify-between py-4">
        {/* Before the nodes: the lines from the sources into the hub. */}
        {[mail, calendar, files, data].map((source, index) => (
          <BeamConnector
            // biome-ignore lint/suspicious/noArrayIndexKey: a fixed list of refs
            key={index}
            container={stage}
            from={source}
            to={hub}
            axis="x"
            duration={5}
            delay={[0, 1.3, 0.5, 1.9][index]}
            paused={paused}
          />
        ))}
        <div className="flex flex-col gap-5 @lg:gap-6">
          <Node ref={mail} icon={Mail01Icon} label="Mail" />
          <Node ref={calendar} icon={Calendar03Icon} label="Calendar" />
          <Node ref={files} icon={File01Icon} label="Documents" />
          <Node ref={data} icon={DatabaseIcon} label="Database" />
        </div>
        <div
          ref={hub}
          className="relative z-10 grid size-18 place-items-center rounded-2xl border border-primary/30 bg-card font-bold font-display text-primary text-xl tracking-tight shadow-lg"
        >
          Eva
        </div>
        <div className="flex flex-col gap-8">
          <Node ref={chat} icon={Message01Icon} label="Team chat" />
          <Node ref={charts} icon={ChartLineData01Icon} label="Reports" />
          <Node ref={people} icon={UserMultipleIcon} label="Customers" />
        </div>
        {/* After them: the lines from the hub to the outputs. Either order works. */}
        {[chat, charts, people].map((output, index) => (
          <BeamConnector
            // biome-ignore lint/suspicious/noArrayIndexKey: a fixed list of refs
            key={index}
            container={stage}
            from={hub}
            to={output}
            axis="x"
            duration={5}
            delay={3 + index * 0.6}
            paused={paused}
          />
        ))}
      </div>
      <Button variant="outline" size="sm" onClick={() => setPaused((value) => !value)}>
        <HugeiconsIcon icon={paused ? PlayIcon : PauseIcon} strokeWidth={2} />
        {paused ? "Play" : "Pause"}
      </Button>
    </div>
  );
}

function BeamConnectorTwoWayDemo() {
  const stage = React.useRef<HTMLDivElement>(null);
  const client = React.useRef<HTMLDivElement>(null);
  const server = React.useRef<HTMLDivElement>(null);
  return (
    <div
      ref={stage}
      className="relative flex w-full max-w-md items-center justify-between rounded-xl border bg-card/50 px-6 py-12"
    >
      <div
        ref={client}
        className="relative z-10 rounded-lg border bg-card px-4 py-3 text-sm shadow-sm"
      >
        <p className="font-medium">Browser</p>
        <p className="text-muted-foreground">Oslo</p>
      </div>
      <div
        ref={server}
        className="relative z-10 rounded-lg border bg-card px-4 py-3 text-sm shadow-sm"
      >
        <p className="font-medium">Edge</p>
        <p className="text-muted-foreground">Stockholm</p>
      </div>
      <BeamConnector
        container={stage}
        from={client}
        to={server}
        startOffset={[0, -10]}
        endOffset={[0, -10]}
        duration={3}
      />
      <BeamConnector
        container={stage}
        from={client}
        to={server}
        startOffset={[0, 10]}
        endOffset={[0, 10]}
        duration={3}
        delay={1.6}
        color="var(--chart-2)"
        reverse
      />
    </div>
  );
}

function BeamConnectorVerticalDemo() {
  const stage = React.useRef<HTMLDivElement>(null);
  const push = React.useRef<HTMLDivElement>(null);
  const tests = React.useRef<HTMLDivElement>(null);
  const build = React.useRef<HTMLDivElement>(null);
  const live = React.useRef<HTMLDivElement>(null);
  return (
    <div ref={stage} className="relative flex w-full max-w-64 flex-col items-center gap-14">
      <Node ref={push} icon={GitBranchIcon} label="Push" />
      <div className="flex w-full justify-between">
        <Node ref={tests} icon={ComputerTerminal01Icon} label="Tests" />
        <Node ref={build} icon={PackageIcon} label="Build" />
      </div>
      <Node ref={live} icon={Globe02Icon} label="Production" />
      <BeamConnector container={stage} from={push} to={tests} axis="y" curvature={0.7} />
      <BeamConnector container={stage} from={push} to={build} axis="y" curvature={0.7} />
      <BeamConnector container={stage} from={tests} to={live} axis="y" curvature={0.7} delay={2} />
      <BeamConnector container={stage} from={build} to={live} axis="y" curvature={0.7} delay={2} />
    </div>
  );
}

const demos: DemoMap = {
  "beam-connector": BeamConnectorDemo,
  "beam-connector-two-way": BeamConnectorTwoWayDemo,
  "beam-connector-vertical": BeamConnectorVerticalDemo,
};

export default demos;
