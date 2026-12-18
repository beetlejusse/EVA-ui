"use client";

import {
  CodeIcon,
  ComputerTerminal01Icon,
  Database01Icon,
  Mail01Icon,
  RefreshIcon,
  Route01Icon,
  Search01Icon,
  SparklesIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { ChatMessage, ChatMessageAvatar, ChatMessageContent } from "@/components/ui/chat-message";
import { ToolCall, type ToolCallStatus } from "@/components/ui/tool-call";

import type { DemoMap } from "./types";

function ToolCallDemo() {
  const [status, setStatus] = React.useState<ToolCallStatus>("running");

  React.useEffect(() => {
    if (status !== "running") return;
    const timer = setTimeout(() => setStatus("success"), 3200);
    return () => clearTimeout(timer);
  }, [status]);

  return (
    <div className="grid w-full max-w-xl gap-8">
      <ChatMessage from="assistant" className="min-h-[25rem] content-start">
        <ChatMessageAvatar className="border-primary/25 bg-primary/10 text-primary">
          <HugeiconsIcon icon={SparklesIcon} strokeWidth={2} />
        </ChatMessageAvatar>
        <ChatMessageContent>
          Four tests build dates the same way, so I am fixing the time zone once and running the
          cart suite twenty times to be sure.
        </ChatMessageContent>
        <div className="mt-4 grid w-full gap-2">
          <ToolCall
            name="search_code"
            status="success"
            duration={0.42}
            icon={<HugeiconsIcon icon={Search01Icon} strokeWidth={2} />}
            input={{ query: "new Date(", path: "tests/" }}
            output={{
              matches: 4,
              files: ["cart.test.ts", "orders.test.ts", "refunds.test.ts", "emails.test.ts"],
            }}
          />
          <ToolCall
            name="edit_file"
            status="success"
            duration={0.08}
            icon={<HugeiconsIcon icon={CodeIcon} strokeWidth={2} />}
            input={{ path: "vitest.config.ts", insert: 'env: { TZ: "UTC" },', line: 12 }}
            output="Added 1 line."
          />
          <ToolCall
            name="run_tests"
            status={status}
            duration={3.2}
            defaultOpen
            icon={<HugeiconsIcon icon={ComputerTerminal01Icon} strokeWidth={2} />}
            input={{ suite: "cart", runs: 20 }}
            output={
              status === "success"
                ? "cart.test.ts     18 passed   20 of 20 runs\norders.test.ts   31 passed   20 of 20 runs\n\nNo flaky tests left."
                : undefined
            }
          />
        </div>
      </ChatMessage>
      <Button
        variant="outline"
        size="sm"
        className="justify-self-center"
        onClick={() => setStatus("running")}
      >
        <HugeiconsIcon icon={RefreshIcon} strokeWidth={2} />
        Run again
      </Button>
    </div>
  );
}

function ToolCallApprovalDemo() {
  const [status, setStatus] = React.useState<ToolCallStatus>("pending");

  React.useEffect(() => {
    if (status !== "running") return;
    const timer = setTimeout(() => setStatus("success"), 1800);
    return () => clearTimeout(timer);
  }, [status]);

  return (
    <div className="grid w-full max-w-md justify-items-center gap-6">
      <ToolCall
        name="send_email"
        status={status}
        duration={status === "success" ? 1.8 : undefined}
        icon={<HugeiconsIcon icon={Mail01Icon} strokeWidth={2} />}
        summary="42 customers"
        input={{
          template: "late-delivery",
          to: "orders delayed by more than 2 days",
          voucher: "5 EUR",
        }}
        output={status === "success" ? "42 emails queued." : undefined}
        error={status === "error" ? "Ada Lovelace did not allow this call." : undefined}
        question="Email 42 customers about their delivery?"
        onApprove={() => setStatus("running")}
        onDeny={() => setStatus("error")}
      />
      <Button
        variant="ghost"
        size="sm"
        className="text-muted-foreground"
        disabled={status === "pending" || status === "running"}
        onClick={() => setStatus("pending")}
      >
        <HugeiconsIcon icon={RefreshIcon} strokeWidth={2} />
        Ask again
      </Button>
    </div>
  );
}

function ToolCallStatesDemo() {
  return (
    <div className="grid w-full max-w-lg gap-2">
      <ToolCall
        name="query_orders"
        status="pending"
        icon={<HugeiconsIcon icon={Database01Icon} strokeWidth={2} />}
        input={{ since: "2026-11-01", status: "refunded" }}
      />
      <ToolCall
        name="query_orders"
        status="running"
        icon={<HugeiconsIcon icon={Database01Icon} strokeWidth={2} />}
        input={{ since: "2026-11-01", status: "refunded" }}
      />
      <ToolCall
        name="query_orders"
        status="success"
        duration={1.24}
        icon={<HugeiconsIcon icon={Database01Icon} strokeWidth={2} />}
        input={{ since: "2026-11-01", status: "refunded" }}
        output={{ orders: 17, total: { amount: 1284.5, currency: "EUR" } }}
      />
      <ToolCall
        name="query_orders"
        status="error"
        duration={30}
        icon={<HugeiconsIcon icon={Database01Icon} strokeWidth={2} />}
        input={{ since: "2019-01-01", status: "refunded" }}
        error="The query took longer than 30 seconds. Narrow the dates and try again."
      />
    </div>
  );
}

const trains = [
  { leaves: "08:09", arrives: "10:58", price: "€26" },
  { leaves: "09:09", arrives: "12:01", price: "€19" },
  { leaves: "10:09", arrives: "12:58", price: "€31" },
];

function ToolCallOutputDemo() {
  return (
    <ToolCall
      className="max-w-md"
      name="search_trains"
      status="success"
      duration={0.86}
      defaultOpen
      summary="Lisbon to Porto, Friday"
      icon={<HugeiconsIcon icon={Route01Icon} strokeWidth={2} />}
      output={
        <ul className="divide-y rounded-md border">
          {trains.map((train) => (
            <li key={train.leaves} className="flex items-center gap-3 px-3 py-2.5 tabular-nums">
              <span className="font-medium">{train.leaves}</span>
              <span aria-hidden="true" className="h-px flex-1 bg-border" />
              <span className="sr-only">to</span>
              <span className="font-medium">{train.arrives}</span>
              <span className="w-12 text-end text-muted-foreground">{train.price}</span>
            </li>
          ))}
        </ul>
      }
    />
  );
}

const demos: DemoMap = {
  "tool-call": ToolCallDemo,
  "tool-call-approval": ToolCallApprovalDemo,
  "tool-call-states": ToolCallStatesDemo,
  "tool-call-output": ToolCallOutputDemo,
};

export default demos;
