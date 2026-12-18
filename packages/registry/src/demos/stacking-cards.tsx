"use client";

import { StackingCard, StackingCards } from "@/components/ui/stacking-cards";

import type { DemoMap } from "./types";

const steps = [
  {
    title: "Sketch it on paper",
    text: "Ten bad drawings take less time than one good file. Keep the one that explains itself.",
    tone: "var(--chart-1)",
    art: (
      <>
        <path d="M30 150c24-60 52-90 84-90s44 44 70 44 34-30 46-54" />
        <path d="M30 170h92M30 186h60" opacity="0.5" />
        <path d="m196 160 34-34 12 12-34 34-16 4Z" />
      </>
    ),
  },
  {
    title: "Build the dull parts first",
    text: "Focus, loading, empty, and error. The happy path is easy once those hold.",
    tone: "var(--chart-2)",
    art: (
      <>
        <path d="M40 60h180v120H40ZM40 92h180" />
        <path d="M60 76h20M60 116h70M60 136h110M60 156h44" opacity="0.5" />
        <circle cx="200" cy="76" r="5" />
      </>
    ),
  },
  {
    title: "Hand it to someone else",
    text: "Say nothing and watch. Every question they ask is a line of copy you still owe them.",
    tone: "var(--chart-3)",
    art: (
      <>
        <path d="M30 110c32-44 64-62 100-62s68 18 100 62c-32 44-64 62-100 62s-68-18-100-62Z" />
        <circle cx="130" cy="110" r="30" />
        <circle cx="130" cy="110" r="8" opacity="0.5" />
      </>
    ),
  },
  {
    title: "Ship it on a Tuesday",
    text: "Early enough in the week to fix what you missed, late enough that people are awake.",
    tone: "var(--chart-5)",
    art: (
      <>
        <path d="M122 40v108h66c-4-48-26-84-66-108Z" />
        <path d="M104 68c-22 18-34 44-38 80h38V68Z" opacity="0.5" />
        <path d="M52 166h160l-26 30H78l-26-30Z" />
      </>
    ),
  },
];

function StackingCardsDemo() {
  return (
    <section
      // biome-ignore lint/a11y/noNoninteractiveTabindex: a scroll area has to take focus to be scrolled with the keyboard
      tabIndex={0}
      aria-label="How we work"
      className="h-[30rem] w-full max-w-3xl overflow-y-auto rounded-2xl border bg-background px-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 @lg:px-8"
    >
      <div className="flex h-44 flex-col justify-end pb-8">
        <h3 className="font-display font-semibold text-4xl tracking-tight">How we work</h3>
        <p className="mt-2 text-muted-foreground">
          Four steps, in this order. Scroll to stack them.
        </p>
      </div>
      <StackingCards top={24} peek={14}>
        {steps.map((step, index) => (
          <StackingCard
            key={step.title}
            className="grid h-80 items-center gap-6 overflow-hidden p-6 @lg:grid-cols-2 @lg:p-8"
            style={{
              color: "var(--card-foreground)",
              backgroundColor: `color-mix(in oklab, ${step.tone} 9%, var(--card))`,
            }}
          >
            <div>
              <p className="text-muted-foreground text-sm tabular-nums">Step {index + 1}</p>
              <h4 className="mt-2 text-balance font-display font-semibold text-2xl tracking-tight @lg:text-3xl">
                {step.title}
              </h4>
              <p className="mt-3 text-pretty text-muted-foreground text-sm">{step.text}</p>
            </div>
            <svg
              viewBox="0 0 260 220"
              aria-hidden="true"
              fill="none"
              stroke={step.tone}
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="hidden w-full @lg:block"
            >
              {step.art}
            </svg>
          </StackingCard>
        ))}
      </StackingCards>
      <p className="py-24 text-center text-muted-foreground text-sm">Then start again at one.</p>
    </section>
  );
}

const folders = [
  {
    name: "Invoices",
    count: 38,
    rows: ["Nordlys AS, March", "Kestrel Studio, March", "Halden Print, February"],
  },
  {
    name: "Contracts",
    count: 12,
    rows: ["Office lease, 2027", "Kestrel Studio, framework", "Insurance renewal"],
  },
  {
    name: "Receipts",
    count: 164,
    rows: ["Train to Bergen", "Coffee, second floor", "Two monitors"],
  },
  {
    name: "Archive",
    count: 902,
    rows: ["Everything before 2025", "The old handbook", "Logo, third attempt"],
  },
];

function StackingCardsIndexDemo() {
  return (
    <section
      // biome-ignore lint/a11y/noNoninteractiveTabindex: a scroll area has to take focus to be scrolled with the keyboard
      tabIndex={0}
      aria-label="Folders"
      className="h-96 w-full max-w-md overflow-y-auto rounded-2xl border bg-background p-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <StackingCards top={0} peek={48} scale={0} gap={16}>
        {folders.map((folder) => (
          <StackingCard key={folder.name} className="rounded-xl shadow-sm">
            <h3 className="flex h-12 items-center justify-between px-4 font-medium text-sm">
              {folder.name}
              <span className="font-normal text-muted-foreground tabular-nums">{folder.count}</span>
            </h3>
            <ul className="border-t px-4 py-2 text-sm">
              {folder.rows.map((row) => (
                <li key={row} className="py-2 text-muted-foreground">
                  {row}
                </li>
              ))}
            </ul>
          </StackingCard>
        ))}
      </StackingCards>
    </section>
  );
}

const demos: DemoMap = {
  "stacking-cards": StackingCardsDemo,
  "stacking-cards-index": StackingCardsIndexDemo,
};

export default demos;
