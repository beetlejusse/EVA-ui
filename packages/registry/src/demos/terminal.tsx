"use client";

import { PauseIcon, PlayIcon, RefreshIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Terminal, TerminalCommand, TerminalOutput } from "@/components/ui/terminal";

import type { DemoMap } from "./types";

const good = "text-emerald-700 dark:text-emerald-400";

function TerminalDemo() {
  const [run, setRun] = React.useState(0);
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-6">
      <Terminal key={run} title="harbor" copy>
        <TerminalCommand>npx shadcn@latest add @evaui/terminal</TerminalCommand>
        <TerminalOutput delay={0.7}>
          <span className={good}>✔</span> Checked the registry
        </TerminalOutput>
        <TerminalOutput delay={0.4}>
          <span className={good}>✔</span> Created 2 files
        </TerminalOutput>
        <TerminalOutput>
          {"  components/ui/copy-button.tsx\n  components/ui/terminal.tsx"}
        </TerminalOutput>
        <TerminalCommand>bun run build</TerminalCommand>
        <TerminalOutput delay={0.9}>Compiled 48 routes in 2.1s</TerminalOutput>
        <TerminalOutput delay={0.25} className="text-foreground">
          Ready at <span className="text-primary">https://harbor.evaui.dev</span>
        </TerminalOutput>
      </Terminal>
      <Button variant="outline" size="sm" onClick={() => setRun((value) => value + 1)}>
        <HugeiconsIcon icon={RefreshIcon} strokeWidth={2} />
        Replay
      </Button>
    </div>
  );
}

function TerminalLoopDemo() {
  const [paused, setPaused] = React.useState(false);
  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-6">
      <Terminal className="dark" title="tests" loop paused={paused} speed={34}>
        <TerminalCommand>bun test --watch</TerminalCommand>
        <TerminalOutput delay={0.5} className={good}>
          {
            "✓ tree keeps focus when a folder closes\n✓ feed drops its oldest item\n✓ theme survives a reload"
          }
        </TerminalOutput>
        <TerminalOutput delay={0.2} className="text-destructive">
          ✗ dock wraps from the last item to the first
        </TerminalOutput>
        <TerminalOutput delay={1.1}>Change in dock.tsx, running again</TerminalOutput>
        <TerminalOutput delay={0.6} className={good}>
          ✓ 4 passed in 38ms
        </TerminalOutput>
      </Terminal>
      <Button variant="outline" size="sm" onClick={() => setPaused((value) => !value)}>
        <HugeiconsIcon icon={paused ? PlayIcon : PauseIcon} strokeWidth={2} />
        {paused ? "Play" : "Pause"}
      </Button>
    </div>
  );
}

const jobs = [
  { name: "web", region: "fra1", state: "ready", time: "41s" },
  { name: "api", region: "iad1", state: "ready", time: "29s" },
  { name: "worker", region: "sfo1", state: "queued", time: "" },
];

function TerminalPromptDemo() {
  return (
    <Terminal title="ssh ada@evaui.dev" prompt="ada@evaui ~" className="max-w-lg">
      <TerminalCommand>deploy status</TerminalCommand>
      <TerminalOutput delay={0.5}>
        <table className="my-1 w-full max-w-xs text-start">
          <tbody>
            {jobs.map((job) => (
              <tr key={job.name}>
                <td className="text-foreground">{job.name}</td>
                <td>{job.region}</td>
                <td className={job.state === "ready" ? good : "text-amber-700 dark:text-amber-400"}>
                  {job.state}
                </td>
                <td className="text-end tabular-nums">{job.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </TerminalOutput>
      <TerminalCommand>deploy open web</TerminalCommand>
    </Terminal>
  );
}

const demos: DemoMap = {
  terminal: TerminalDemo,
  "terminal-loop": TerminalLoopDemo,
  "terminal-prompt": TerminalPromptDemo,
};

export default demos;
