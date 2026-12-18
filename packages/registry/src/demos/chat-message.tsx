"use client";

import {
  Copy01Icon,
  PlayIcon,
  RefreshIcon,
  SparklesIcon,
  StopIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  ChatMessage,
  ChatMessageActions,
  ChatMessageAvatar,
  ChatMessageContent,
  ChatMessageMeta,
} from "@/components/ui/chat-message";

import type { DemoMap } from "./types";

function Action({
  icon,
  label,
  onClick,
}: {
  icon: IconSvgElement;
  label: string;
  onClick?: () => void;
}) {
  return (
    <Button variant="ghost" size="icon" aria-label={label} className="size-7" onClick={onClick}>
      <HugeiconsIcon icon={icon} strokeWidth={2} className="size-3.5" />
    </Button>
  );
}

function CopyAction({ text }: { text: string }) {
  const [copied, setCopied] = React.useState(false);
  React.useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);
  return (
    <Action
      icon={copied ? Tick02Icon : Copy01Icon}
      label={copied ? "Copied" : "Copy"}
      onClick={() => {
        navigator.clipboard?.writeText(text).catch(() => undefined);
        setCopied(true);
      }}
    />
  );
}

function AssistantAvatar() {
  return (
    <ChatMessageAvatar className="border-primary/25 bg-primary/10 text-primary">
      <HugeiconsIcon icon={SparklesIcon} strokeWidth={2} />
    </ChatMessageAvatar>
  );
}

function ChatMessageDemo() {
  return (
    <div className="grid w-full max-w-2xl gap-7">
      <ChatMessage from="system">
        <ChatMessageContent>Build 4821 failed on main</ChatMessageContent>
      </ChatMessage>

      <ChatMessage from="user">
        <ChatMessageContent>
          Why does <code>cart.test.ts</code> fail on CI but pass on my machine?
        </ChatMessageContent>
      </ChatMessage>

      <ChatMessage from="assistant">
        <AssistantAvatar />
        <ChatMessageContent>
          <p>
            The test compares the delivery date with a <strong>local</strong> midnight. Your machine
            runs in Copenhagen and CI runs in UTC, so for two hours every night they disagree about
            which day it is.
          </p>
          <p>Two ways to settle it:</p>
          <ol>
            <li>
              Freeze the clock in the test with <code>vi.setSystemTime()</code>, which fixes this
              one case.
            </li>
            <li>
              Set <code>TZ=UTC</code> for every run, so the whole suite agrees.
            </li>
          </ol>
          <p>
            I would do the second. It is one line in <a href="#vitest-config">vitest.config.ts</a>,
            and three other tests have the same habit.
          </p>
        </ChatMessageContent>
        <ChatMessageActions reveal="always" className="-ms-1.5">
          <CopyAction text="Set TZ=UTC for every run, so the whole suite agrees." />
          <Action icon={ThumbsUpIcon} label="Good answer" />
          <Action icon={ThumbsDownIcon} label="Bad answer" />
          <Action icon={RefreshIcon} label="Try again" />
        </ChatMessageActions>
      </ChatMessage>

      <ChatMessage from="user">
        <ChatMessageContent>Do it, and open a pull request.</ChatMessageContent>
        <ChatMessageActions>
          <span className="pe-1 text-xs">09:42</span>
          <CopyAction text="Do it, and open a pull request." />
        </ChatMessageActions>
      </ChatMessage>
    </div>
  );
}

const answer = [
  { tag: "p", text: "Here is a draft for 2.4, in the tone of the last three releases." },
  { tag: "li", text: "Checkout remembers the delivery address you used last." },
  { tag: "li", text: "Order emails now arrive in the language of the customer." },
  { tag: "li", text: "The cart no longer empties itself when a session expires." },
  { tag: "p", text: "Two breaking changes need a line of their own. Shall I add them?" },
] as const;

const answerWords = answer.reduce((sum, block) => sum + block.text.split(" ").length, 0);

/** The first `count` words of the answer, as the markup a Markdown renderer would return. */
function renderAnswer(count: number) {
  let left = count;
  const shown = answer.map((block) => {
    const words = block.text.split(" ").slice(0, Math.max(0, left));
    left -= block.text.split(" ").length;
    return { tag: block.tag, text: words.join(" ") };
  });
  const [intro, ...rest] = shown;
  const items = rest.filter((block) => block.tag === "li" && block.text);
  const outro = rest[rest.length - 1];
  return (
    <>
      <p>{intro?.text}</p>
      {items.length > 0 ? (
        <ul>
          {items.map((item, index) => (
            <li key={answer[index + 1]?.text}>{item.text}</li>
          ))}
        </ul>
      ) : null}
      {outro?.text ? <p>{outro.text}</p> : null}
    </>
  );
}

function ChatMessageStreamingDemo() {
  const [count, setCount] = React.useState(19);
  const [streaming, setStreaming] = React.useState(true);

  React.useEffect(() => {
    if (!streaming) return;
    const timer = setInterval(() => setCount((value) => value + 1), 110);
    return () => clearInterval(timer);
  }, [streaming]);

  React.useEffect(() => {
    if (count >= answerWords) setStreaming(false);
  }, [count]);

  return (
    <div className="grid w-full max-w-lg gap-6">
      <div className="min-h-56">
        <ChatMessage from="assistant" streaming={streaming}>
          <AssistantAvatar />
          <ChatMessageMeta>
            <span className="font-medium text-foreground">Eva</span>
            <span>{streaming ? "is writing" : "just now"}</span>
          </ChatMessageMeta>
          <ChatMessageContent>{renderAnswer(count)}</ChatMessageContent>
          <ChatMessageActions reveal="always" className="-ms-1.5">
            <CopyAction text={answer.map((block) => block.text).join("\n")} />
            <Action icon={ThumbsUpIcon} label="Good answer" />
            <Action icon={ThumbsDownIcon} label="Bad answer" />
          </ChatMessageActions>
        </ChatMessage>
      </div>
      <Button
        variant="outline"
        size="sm"
        className="justify-self-center"
        onClick={() => {
          if (!streaming) setCount(0);
          setStreaming(!streaming);
        }}
      >
        <HugeiconsIcon icon={streaming ? StopIcon : PlayIcon} strokeWidth={2} />
        {streaming ? "Stop" : "Stream again"}
      </Button>
    </div>
  );
}

function ChatMessageMarkdownDemo() {
  return (
    <ChatMessage from="assistant" className="max-w-xl">
      <ChatMessageContent>
        <h3>Three days in Lisbon</h3>
        <p>
          Nine people, arriving on Wednesday evening. I kept the mornings free for work and put one
          thing worth remembering in each afternoon.
        </p>
        <table>
          <thead>
            <tr>
              <th>Day</th>
              <th>Afternoon</th>
              <th>Per person</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Thursday</td>
              <td>Tile workshop in Alfama</td>
              <td>€42</td>
            </tr>
            <tr>
              <td>Friday</td>
              <td>Ferry to Cacilhas, dinner on the pier</td>
              <td>€38</td>
            </tr>
          </tbody>
        </table>
        <blockquote>
          The ferry runs every 20 minutes until 01:30, so nobody needs a taxi.
        </blockquote>
        <p>To put it in the team calendar:</p>
        <pre>
          <code>{`evaui calendar import lisbon.ics \\
  --team platform --notify`}</code>
        </pre>
      </ChatMessageContent>
    </ChatMessage>
  );
}

const demos: DemoMap = {
  "chat-message": ChatMessageDemo,
  "chat-message-streaming": ChatMessageStreamingDemo,
  "chat-message-markdown": ChatMessageMarkdownDemo,
};

export default demos;
