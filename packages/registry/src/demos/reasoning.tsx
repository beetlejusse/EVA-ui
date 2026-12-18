"use client";

import { RefreshIcon, Route01Icon, SparklesIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { ChatMessage, ChatMessageAvatar, ChatMessageContent } from "@/components/ui/chat-message";
import { Reasoning, ReasoningContent, ReasoningTrigger } from "@/components/ui/reasoning";

import type { DemoMap } from "./types";

const trace = [
  "The test passes locally and fails on CI only between 22:00 and midnight UTC. That smells like a time zone, not a race.",
  "cart.test.ts builds the delivery date with new Date() and compares it with a fixed string. In Copenhagen the day rolls over two hours before it does in UTC.",
  "Freezing the clock fixes this test. Three others use the same helper, so setting the zone for the whole suite is the smaller change.",
].join("\n\n");

const answer =
  "It is a time zone bug. Set TZ=UTC in vitest.config.ts and all four tests agree on what day it is.";

const traceWords = trace.split(" ");

function ReasoningDemo() {
  const [words, setWords] = React.useState(0);
  const streaming = words < traceWords.length;

  React.useEffect(() => {
    if (!streaming) return;
    const timer = setInterval(() => setWords((count) => count + 1), 75);
    return () => clearInterval(timer);
  }, [streaming]);

  return (
    <div className="grid w-full max-w-xl gap-8">
      <div className="min-h-72">
        <ChatMessage from="assistant">
          <ChatMessageAvatar className="border-primary/25 bg-primary/10 text-primary">
            <HugeiconsIcon icon={SparklesIcon} strokeWidth={2} />
          </ChatMessageAvatar>
          <Reasoning streaming={streaming}>
            <ReasoningTrigger icon={null} />
            <ReasoningContent>{traceWords.slice(0, words).join(" ")}</ReasoningContent>
          </Reasoning>
          {streaming ? null : (
            <ChatMessageContent className="fade-in-0 mt-3 animate-in duration-500">
              {answer}
            </ChatMessageContent>
          )}
        </ChatMessage>
      </div>
      <Button
        variant="outline"
        size="sm"
        className="justify-self-center"
        onClick={() => setWords(0)}
      >
        <HugeiconsIcon icon={RefreshIcon} strokeWidth={2} />
        Replay
      </Button>
    </div>
  );
}

function ReasoningHistoryDemo() {
  return (
    <div className="grid w-full max-w-md gap-4">
      <Reasoning duration={12}>
        <ReasoningTrigger />
        <ReasoningContent>
          <p>
            The customer asks for a refund on an order that shipped yesterday. The policy allows
            returns for 30 days after delivery, so a refund now would skip the return.
          </p>
          <p>Better to explain the return label and offer to prepare it.</p>
        </ReasoningContent>
      </Reasoning>
      <Reasoning duration={84} defaultOpen>
        <ReasoningTrigger />
        <ReasoningContent>
          <p>
            Two invoices carry the same number. One was issued after a retry, so it is a duplicate
            and not a second charge.
          </p>
        </ReasoningContent>
      </Reasoning>
      <Reasoning>
        <ReasoningTrigger />
        <ReasoningContent>No duration was stored with this one.</ReasoningContent>
      </Reasoning>
    </div>
  );
}

function ReasoningStepsDemo() {
  return (
    <div className="w-full max-w-md rounded-xl border bg-card p-5">
      <Reasoning defaultOpen>
        <ReasoningTrigger icon={<HugeiconsIcon icon={Route01Icon} strokeWidth={2} />}>
          Compared three ways to get to Porto
        </ReasoningTrigger>
        <ReasoningContent>
          <ol>
            <li>The train takes 2 h 50 and leaves every hour from Santa Apolónia.</li>
            <li>Driving is 20 minutes faster, but parking in Ribeira costs more than the fuel.</li>
            <li>Flying is slower than both once the airport is counted.</li>
          </ol>
        </ReasoningContent>
      </Reasoning>
      <p className="mt-4 text-sm leading-6">
        Take the 09:09 train. You arrive at São Bento before noon, and the station is half the
        reason to go.
      </p>
    </div>
  );
}

const demos: DemoMap = {
  reasoning: ReasoningDemo,
  "reasoning-history": ReasoningHistoryDemo,
  "reasoning-steps": ReasoningStepsDemo,
};

export default demos;
