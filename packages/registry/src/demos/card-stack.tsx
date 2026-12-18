"use client";

import { CardStack } from "@/components/ui/card-stack";

import type { DemoMap } from "./types";

const quotes = [
  {
    text: "We deleted two internal packages the week we moved over. Nobody has asked where they went.",
    name: "Grace Hopper",
    role: "Engineering lead, Flowline",
  },
  {
    text: "The tokens did most of the work. I changed eleven variables and the whole product looked like ours.",
    name: "Ada Lovelace",
    role: "Design engineer, Analytical",
  },
  {
    text: "Our customers navigate by keyboard all day. This is the first library I did not have to apologize for.",
    name: "Hedy Lamarr",
    role: "Founder, Frequency",
  },
  {
    text: "I read the source before I trust anything. It took one coffee, and I would have written it the same way.",
    name: "Katherine Johnson",
    role: "Staff engineer, Orbital",
  },
  {
    text: "New people ship on their second day now, because the code they need is already in the repository.",
    name: "Dorothy Vaughan",
    role: "Platform lead, West Area",
  },
];

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("");

function CardStackDemo() {
  return (
    <CardStack
      aria-label="What teams say"
      controls
      className="max-w-md"
      items={quotes}
      renderCard={(quote) => (
        <figure className="flex min-h-60 flex-col justify-between gap-8 rounded-2xl border bg-card p-7 shadow-sm">
          <blockquote className="text-pretty font-medium text-xl leading-snug tracking-tight">
            {quote.text}
          </blockquote>
          <figcaption className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="grid size-10 place-items-center rounded-full bg-primary/12 font-medium text-primary text-sm"
            >
              {initials(quote.name)}
            </span>
            <span className="text-sm leading-tight">
              <span className="block font-medium">{quote.name}</span>
              <span className="mt-0.5 block text-muted-foreground">{quote.role}</span>
            </span>
          </figcaption>
        </figure>
      )}
    />
  );
}

const words = [
  { word: "la briciola", sound: "la BREE-cho-la", meaning: "the crumb" },
  { word: "l'alba", sound: "LAL-ba", meaning: "the dawn" },
  { word: "il gettone", sound: "eel jet-TOH-neh", meaning: "the token" },
  { word: "la bussola", sound: "la BOOS-so-la", meaning: "the compass" },
];

function CardStackFiniteDemo() {
  return (
    <CardStack aria-label="Italian words for today" controls loop={false} className="max-w-72">
      {words.map((card, index) => (
        <div
          key={card.word}
          className="flex aspect-[4/5] flex-col justify-between rounded-2xl border bg-card p-6 shadow-sm"
        >
          <p className="text-muted-foreground text-sm">
            Word {index + 1} of {words.length}
          </p>
          <div>
            <p lang="it" className="font-display font-semibold text-4xl tracking-tight">
              {card.word}
            </p>
            <p className="mt-2 text-muted-foreground text-sm">{card.sound}</p>
          </div>
          <p className="border-t pt-4 font-medium">{card.meaning}</p>
        </div>
      ))}
    </CardStack>
  );
}

const updates = [
  {
    title: "Calendar week view",
    text: "Drag across days to move a whole block at once.",
    art: "M0 96h96V0M0 64h64V0M0 32h32V0",
    tone: "var(--chart-1)",
  },
  {
    title: "Quieter notifications",
    text: "Updates from the same thread now arrive as one.",
    art: "M16 80a32 32 0 0 1 64 0M0 80a48 48 0 0 1 96 0M32 80a16 16 0 0 1 32 0",
    tone: "var(--chart-2)",
  },
  {
    title: "Offline drafts",
    text: "Write on the train. It syncs when you are back.",
    art: "M0 16h96M0 48h72M0 80h44",
    tone: "var(--chart-4)",
  },
];

function CardStackAutoPlayDemo() {
  return (
    <CardStack aria-label="What is new" autoPlay={3} controls className="max-w-sm">
      {updates.map((update) => (
        <article
          key={update.title}
          className="flex items-center gap-5 rounded-2xl border bg-card p-5 shadow-sm"
        >
          <span
            aria-hidden="true"
            className="grid size-24 shrink-0 place-items-center rounded-xl"
            style={{
              color: update.tone,
              backgroundColor: `color-mix(in oklab, ${update.tone} 14%, transparent)`,
            }}
          >
            <svg viewBox="-4 -4 104 104" fill="none" className="size-14" aria-hidden="true">
              <path d={update.art} stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
            </svg>
          </span>
          <span>
            <h3 className="font-medium">{update.title}</h3>
            <p className="mt-1 text-pretty text-muted-foreground text-sm">{update.text}</p>
          </span>
        </article>
      ))}
    </CardStack>
  );
}

const demos: DemoMap = {
  "card-stack": CardStackDemo,
  "card-stack-finite": CardStackFiniteDemo,
  "card-stack-auto-play": CardStackAutoPlayDemo,
};

export default demos;
