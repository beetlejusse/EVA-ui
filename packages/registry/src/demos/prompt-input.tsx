"use client";

import {
  Globe02Icon,
  Image01Icon,
  Mic01Icon,
  PlusSignIcon,
  SourceCodeIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import {
  PromptInput,
  PromptInputActions,
  PromptInputAttachment,
  PromptInputAttachments,
  type PromptInputStatus,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/ui/prompt-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Toggle } from "@/components/ui/toggle";

import type { DemoMap } from "./types";

/** Stands in for a request: waits for a moment, "answers" for a while, then rests. */
function useFakeReply() {
  const [status, setStatus] = React.useState<PromptInputStatus>("idle");

  React.useEffect(() => {
    if (status === "idle") return;
    const next = status === "submitted" ? "streaming" : "idle";
    const timer = setTimeout(() => setStatus(next), status === "submitted" ? 1400 : 4000);
    return () => clearTimeout(timer);
  }, [status]);

  return { status, send: () => setStatus("submitted"), stop: () => setStatus("idle") };
}

const uploads = [
  { name: "CHANGELOG.md", meta: "Markdown, 12 KB", icon: undefined },
  { name: "checkout-redesign.png", meta: "Image, 840 KB", icon: Image01Icon },
];

function PromptInputDemo() {
  const { status, send, stop } = useFakeReply();
  const [files, setFiles] = React.useState(uploads);

  return (
    <div className="w-full max-w-2xl">
      <h3 className="mb-7 text-balance text-center font-display font-semibold text-3xl tracking-tight @lg:text-4xl">
        What are we shipping today?
      </h3>
      <PromptInput
        defaultValue="Draft the release notes for 2.4 from these, and keep the tone plain."
        status={status}
        onSubmit={() => {
          setFiles([]);
          send();
        }}
        onStop={stop}
        allowEmpty={files.length > 0}
      >
        {files.length > 0 ? (
          <PromptInputAttachments>
            {files.map((file) => (
              <PromptInputAttachment
                key={file.name}
                name={file.name}
                meta={file.meta}
                media={file.icon ? <HugeiconsIcon icon={file.icon} strokeWidth={2} /> : undefined}
                onRemove={() => setFiles((all) => all.filter((other) => other !== file))}
              />
            ))}
          </PromptInputAttachments>
        ) : null}
        <PromptInputTextarea placeholder="Ask about your release, or paste a failing log" />
        <PromptInputActions side="start">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Attach files"
            className="size-8 rounded-full text-muted-foreground"
            onClick={() => setFiles(uploads)}
          >
            <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} />
          </Button>
          <Toggle
            size="sm"
            defaultPressed
            className="gap-1.5 rounded-full px-3 text-muted-foreground"
          >
            <HugeiconsIcon icon={Globe02Icon} strokeWidth={2} />
            Search
          </Toggle>
          <Select defaultValue="balanced">
            <SelectTrigger
              size="sm"
              aria-label="Effort"
              className="gap-1 rounded-full border-transparent px-3 text-muted-foreground shadow-none hover:bg-muted dark:bg-transparent"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="start">
              <SelectItem value="fast">Fast</SelectItem>
              <SelectItem value="balanced">Balanced</SelectItem>
              <SelectItem value="thorough">Thorough</SelectItem>
            </SelectContent>
          </Select>
        </PromptInputActions>
        <PromptInputActions side="end">
          <PromptInputSubmit />
        </PromptInputActions>
      </PromptInput>
      <p className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-muted-foreground text-xs">
        <span className="flex items-center gap-1.5">
          <Kbd>Enter</Kbd> to send
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd>Shift</Kbd> <Kbd>Enter</Kbd> for a new line
        </span>
      </p>
    </div>
  );
}

function PromptInputInlineDemo() {
  const { status, send, stop } = useFakeReply();
  return (
    <PromptInput
      layout="inline"
      status={status}
      onSubmit={send}
      onStop={stop}
      className="max-w-lg p-1.5"
    >
      <PromptInputActions side="start">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Attach files"
          className="size-8 rounded-full text-muted-foreground"
        >
          <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} />
        </Button>
      </PromptInputActions>
      <PromptInputTextarea placeholder="Ask a follow-up" maxRows={6} />
      <PromptInputActions side="end">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Dictate"
          className="size-8 rounded-full text-muted-foreground"
        >
          <HugeiconsIcon icon={Mic01Icon} strokeWidth={2} />
        </Button>
        <PromptInputSubmit />
      </PromptInputActions>
    </PromptInput>
  );
}

const captions: Record<PromptInputStatus, string> = {
  idle: "Ready for the next message.",
  submitted: "Sent. Waiting for the first word, and the ring turns.",
  streaming: "Answering. Press the square to stop.",
};

function PromptInputStatusDemo() {
  const { status, send, stop } = useFakeReply();
  const [draft, setDraft] = React.useState(
    "Why does cart.test.ts fail on CI but pass on my machine?"
  );

  return (
    <div className="grid w-full max-w-lg gap-3">
      <PromptInput
        value={draft}
        onValueChange={setDraft}
        status={status}
        onSubmit={send}
        onStop={stop}
        clearOnSubmit={false}
      >
        <PromptInputTextarea minRows={2} placeholder="Describe the problem" />
        <PromptInputActions side="start">
          <span className="flex items-center gap-2 px-2 text-muted-foreground text-xs">
            <HugeiconsIcon icon={SourceCodeIcon} strokeWidth={2} className="size-4" />
            evaui/storefront
          </span>
        </PromptInputActions>
        <PromptInputActions side="end">
          <PromptInputSubmit />
        </PromptInputActions>
      </PromptInput>
      <p role="status" className="px-2 text-muted-foreground text-sm">
        {captions[status]}
      </p>
    </div>
  );
}

const demos: DemoMap = {
  "prompt-input": PromptInputDemo,
  "prompt-input-inline": PromptInputInlineDemo,
  "prompt-input-status": PromptInputStatusDemo,
};

export default demos;
