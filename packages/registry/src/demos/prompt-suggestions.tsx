"use client";

import {
  Airplane01Icon,
  Bug01Icon,
  File02Icon,
  GitPullRequestIcon,
  RefreshIcon,
  TestTube01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  PromptInput,
  PromptInputActions,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/ui/prompt-input";
import { PromptSuggestion, PromptSuggestions } from "@/components/ui/prompt-suggestions";

import type { DemoMap } from "./types";

function PromptSuggestionsDemo() {
  const [draft, setDraft] = React.useState("");
  const [run, setRun] = React.useState(0);

  return (
    <div className="flex w-full max-w-xl flex-col items-center">
      <h3 className="text-balance text-center font-display font-semibold text-3xl tracking-tight">
        Good morning, Ada
      </h3>
      <p className="mt-2 text-center text-muted-foreground text-sm">
        Three pull requests are waiting for you, and one build is red.
      </p>
      <PromptInput value={draft} onValueChange={setDraft} className="mt-7">
        <PromptInputTextarea placeholder="Where do we start?" />
        <PromptInputActions>
          <PromptInputSubmit />
        </PromptInputActions>
      </PromptInput>
      <PromptSuggestions key={run} onSelect={setDraft} className="mt-4 justify-center">
        <PromptSuggestion
          icon={<HugeiconsIcon icon={GitPullRequestIcon} strokeWidth={2} />}
          value="Review the three open pull requests and tell me which one to merge first."
        >
          Review my queue
        </PromptSuggestion>
        <PromptSuggestion
          icon={<HugeiconsIcon icon={Bug01Icon} strokeWidth={2} />}
          value="Find out why the checkout build is failing on main and suggest a fix."
        >
          Explain the red build
        </PromptSuggestion>
        <PromptSuggestion
          icon={<HugeiconsIcon icon={File02Icon} strokeWidth={2} />}
          value="Write the release notes for 2.4 from the merged pull requests."
        >
          Write release notes
        </PromptSuggestion>
      </PromptSuggestions>
      <Button
        variant="ghost"
        size="sm"
        className="mt-6 text-muted-foreground"
        onClick={() => {
          setDraft("");
          setRun((value) => value + 1);
        }}
      >
        <HugeiconsIcon icon={RefreshIcon} strokeWidth={2} />
        Replay
      </Button>
    </div>
  );
}

const tasks = [
  {
    icon: File02Icon,
    title: "Draft the release notes",
    hint: "From the 23 pull requests merged since 2.3",
    prompt: "Write the release notes for 2.4 from the merged pull requests.",
  },
  {
    icon: TestTube01Icon,
    title: "Fix the flaky cart test",
    hint: "It failed in 4 of the last 20 runs",
    prompt: "Find out why cart.test.ts is flaky and open a pull request with a fix.",
  },
  {
    icon: Airplane01Icon,
    title: "Plan the Lisbon offsite",
    hint: "Nine people, three days, one tram ride from the sea",
    prompt: "Plan a three-day offsite in Lisbon for nine people.",
  },
];

function PromptSuggestionsListDemo() {
  const [picked, setPicked] = React.useState<string | null>(null);
  return (
    <div className="w-full max-w-md rounded-xl border bg-card p-2 shadow-sm">
      <p className="px-2.5 pt-2 pb-1.5 font-medium text-muted-foreground text-xs">Pick up a task</p>
      <PromptSuggestions layout="list" aria-label="Tasks" onSelect={setPicked}>
        {tasks.map((task) => (
          <PromptSuggestion
            key={task.title}
            icon={<HugeiconsIcon icon={task.icon} strokeWidth={2} />}
            hint={task.hint}
            value={task.prompt}
          >
            {task.title}
          </PromptSuggestion>
        ))}
      </PromptSuggestions>
      <p role="status" className="mt-2 border-t px-2.5 pt-3 pb-2 text-muted-foreground text-xs">
        {picked ? `Sent: ${picked}` : "The full prompt is sent, not the title."}
      </p>
    </div>
  );
}

const followUps = [
  "Make it shorter",
  "Add the breaking changes",
  "Who contributed the most?",
  "Translate it to Portuguese",
  "Turn it into a blog post",
  "What is still open for 2.5?",
];

function PromptSuggestionsScrollDemo() {
  const [draft, setDraft] = React.useState("");
  return (
    <div className="grid w-full max-w-md gap-3">
      <PromptSuggestions
        layout="scroll"
        aria-label="Follow-up questions"
        onSelect={setDraft}
        delay={0.15}
      >
        {followUps.map((question) => (
          <PromptSuggestion key={question}>{question}</PromptSuggestion>
        ))}
      </PromptSuggestions>
      <PromptInput layout="inline" value={draft} onValueChange={setDraft}>
        <PromptInputTextarea placeholder="Ask a follow-up" />
        <PromptInputActions>
          <PromptInputSubmit />
        </PromptInputActions>
      </PromptInput>
    </div>
  );
}

const demos: DemoMap = {
  "prompt-suggestions": PromptSuggestionsDemo,
  "prompt-suggestions-list": PromptSuggestionsListDemo,
  "prompt-suggestions-scroll": PromptSuggestionsScrollDemo,
};

export default demos;
