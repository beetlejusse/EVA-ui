"use client";

import { PlayIcon, SparklesIcon, StopIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  ChatContainer,
  ChatContainerContent,
  ChatContainerScrollButton,
} from "@/components/ui/chat-container";
import { ChatMessage, ChatMessageAvatar, ChatMessageContent } from "@/components/ui/chat-message";
import {
  PromptInput,
  PromptInputActions,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/ui/prompt-input";

import type { DemoMap } from "./types";

interface Turn {
  id: number;
  question: string;
  answer: string[];
  /** How many words of the answer have arrived. Negative while waiting for the first one. */
  words: number;
}

const countWords = (paragraphs: string[]) =>
  paragraphs.reduce((sum, paragraph) => sum + paragraph.split(" ").length, 0);

const complete = (id: number, question: string, answer: string[]): Turn => ({
  id,
  question,
  answer,
  words: countWords(answer),
});

/** Stands in for a model: each question gets an answer that arrives word by word. */
function useConversation(initial: Turn[]) {
  const [turns, setTurns] = React.useState(initial);
  const [stopped, setStopped] = React.useState(true);
  const last = turns[turns.length - 1];
  const streaming = !stopped && last !== undefined && last.words < countWords(last.answer);

  React.useEffect(() => {
    if (!streaming) return;
    const timer = setInterval(() => {
      setTurns((all) =>
        all.map((turn, index) =>
          index === all.length - 1 ? { ...turn, words: turn.words + 1 } : turn
        )
      );
    }, 45);
    return () => clearInterval(timer);
  }, [streaming]);

  return {
    turns,
    streaming,
    ask: (question: string, answer: string[]) => {
      setTurns((all) => [...all, { id: all.length, question, answer, words: -14 }]);
      setStopped(false);
    },
    stop: () => setStopped(true),
  };
}

function Conversation({ turns, streaming }: { turns: Turn[]; streaming: boolean }) {
  return turns.map((turn, index) => {
    let left = Math.max(0, turn.words);
    const paragraphs = turn.answer.map((paragraph) => {
      const words = paragraph.split(" ");
      const shown = words.slice(0, left).join(" ");
      left = Math.max(0, left - words.length);
      return shown;
    });
    return (
      <React.Fragment key={turn.id}>
        <ChatMessage from="user">
          <ChatMessageContent>{turn.question}</ChatMessageContent>
        </ChatMessage>
        <ChatMessage from="assistant" streaming={streaming && index === turns.length - 1}>
          <ChatMessageAvatar className="border-primary/25 bg-primary/10 text-primary">
            <HugeiconsIcon icon={SparklesIcon} strokeWidth={2} />
          </ChatMessageAvatar>
          <ChatMessageContent>
            {paragraphs
              .filter((text, position) => text || position === 0)
              .map((text, position) => (
                <p key={turn.answer[position]}>{text}</p>
              ))}
          </ChatMessageContent>
        </ChatMessage>
      </React.Fragment>
    );
  });
}

const releaseHistory = [
  complete(0, "What changed since 2.3?", [
    "Twenty-three pull requests were merged. Most of them are small fixes; three are worth telling people about: saved delivery addresses, order emails in the language of the customer, and a cart that survives an expired session.",
    "There are also two breaking changes in the webhook payload.",
  ]),
  complete(1, "Who should I thank?", [
    "Grace Hopper wrote the address book, Hedy Lamarr the translated emails, and Katherine Johnson found the session bug after two weeks of looking.",
  ]),
];

const releaseQuestions = [
  {
    question: "Write the announcement. Plain words, no hype.",
    answer: [
      "evaui storefront 2.4 is out. It is mostly about not making people do the same thing twice.",
      "Checkout now remembers the last delivery address. If a customer ships to the same place every time, they no longer type it, and they can still change it before paying.",
      "Order emails arrive in the language the customer used in the shop. Until now everyone outside the US got them in English, and support answered the same question about them every week.",
      "The cart survives an expired session. Someone who leaves a tab open over lunch comes back to the same five items, not to an empty page.",
      "Thank you to Grace, Hedy, and Katherine, who wrote most of this release.",
    ],
  },
  {
    question: "And the breaking changes?",
    answer: [
      "Both are in the order webhook, and both can be handled before you upgrade.",
      "The field total is now an object with an amount and a currency. It used to be a number in the currency of the shop, which was wrong as soon as a shop sold in two.",
      "The event order.paid is sent once per order instead of once per payment. If you counted payments with it, listen to payment.captured instead.",
      "The old payload keeps working until the end of March behind the setting webhooks.legacy, so nobody has to change code this week.",
    ],
  },
];

function ChatContainerDemo() {
  const { turns, streaming, ask, stop } = useConversation(releaseHistory);
  const next = releaseQuestions[turns.length % releaseQuestions.length];

  return (
    <div className="w-full max-w-xl overflow-hidden rounded-2xl border bg-card shadow-sm">
      <div className="flex items-center justify-between gap-4 border-b px-4 py-3">
        <div className="min-w-0">
          <p className="font-medium text-sm">Release 2.4</p>
          <p className="truncate text-muted-foreground text-xs">
            Scroll up while it writes, then come back.
          </p>
        </div>
        <Button
          size="sm"
          variant={streaming ? "outline" : "default"}
          className="w-20"
          onClick={() => {
            if (streaming) stop();
            else if (next) ask(next.question, next.answer);
          }}
        >
          <HugeiconsIcon icon={streaming ? StopIcon : PlayIcon} strokeWidth={2} />
          {streaming ? "Stop" : "Start"}
        </Button>
      </div>
      <ChatContainer streaming={streaming} className="h-96">
        <ChatContainerContent className="px-5 py-6">
          <Conversation turns={turns} streaming={streaming} />
        </ChatContainerContent>
        <ChatContainerScrollButton />
      </ChatContainer>
    </div>
  );
}

const tripHistory = [
  complete(0, "Plan a Friday in Lisbon for nine people who sit at a desk all week.", [
    "Start at ten in Alfama, before the streets fill up. The tile workshop on Rua dos Remédios takes groups of ten and runs for two hours, so everyone leaves with something they made.",
    "Lunch is a ten-minute walk downhill. After that, take the ferry to Cacilhas: it is the cheapest view of the city there is.",
  ]),
  complete(1, "What if it rains?", [
    "Swap the order. The tile workshop is indoors, so move it to the afternoon and spend the morning at the coach museum, which nobody expects to like and everybody does.",
  ]),
];

const tripAnswers = [
  [
    "That works. I moved dinner to the pier in Cacilhas at half past seven, when the sun is right behind the bridge.",
    "There is a set menu for groups at 38 euros per person, drinks not included. They hold the table until noon on Thursday, so I would confirm by Wednesday.",
    "The last ferry back leaves at 01:30. Nobody needs a taxi.",
  ],
  [
    "Done. I will remind everyone the evening before, with the meeting point and the weather.",
    "One thing to decide: Hedy arrives an hour after the others. She can take the metro to Terreiro do Paço and meet you at the ferry, or you start the workshop without her.",
  ],
];

function ChatContainerComposerDemo() {
  const { turns, streaming, ask, stop } = useConversation(tripHistory);
  const container = React.useRef<HTMLDivElement>(null);

  return (
    <div className="flex h-[30rem] w-full max-w-lg flex-col overflow-hidden rounded-2xl border bg-background shadow-sm">
      <ChatContainer ref={container} streaming={streaming} className="min-h-0 flex-1">
        <ChatContainerContent className="px-5 py-6">
          <Conversation turns={turns} streaming={streaming} />
        </ChatContainerContent>
        <ChatContainerScrollButton />
      </ChatContainer>
      <PromptInput
        layout="inline"
        status={streaming ? "streaming" : "idle"}
        onSubmit={(question) => {
          ask(question, tripAnswers[turns.length % tripAnswers.length] ?? []);
          // Whoever sends a message wants to see the answer.
          container.current?.scrollTo({ top: container.current.scrollHeight });
        }}
        onStop={stop}
        className="m-3 w-auto"
      >
        <PromptInputTextarea placeholder="Reply to Eva" maxRows={4} />
        <PromptInputActions>
          <PromptInputSubmit />
        </PromptInputActions>
      </PromptInput>
    </div>
  );
}

const demos: DemoMap = {
  "chat-container": ChatContainerDemo,
  "chat-container-composer": ChatContainerComposerDemo,
};

export default demos;
