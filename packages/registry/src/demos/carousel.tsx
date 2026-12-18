"use client";

import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

import type { DemoMap } from "./types";

const releases = [
  { version: "0.5", title: "Carousel", summary: "Swipeable slides with dots and arrow keys." },
  { version: "0.4", title: "Timeline", summary: "Activity feeds and step trackers." },
  { version: "0.3", title: "Data table", summary: "Sortable columns and row selection." },
  { version: "0.2", title: "Empty states", summary: "A friendly face for no results." },
  { version: "0.1", title: "Avatar groups", summary: "Stacks that collapse into a counter." },
];

function CarouselDemo() {
  return (
    <div className="w-full max-w-sm px-12">
      <Carousel aria-label="Release highlights">
        <CarouselContent>
          {releases.map((release) => (
            <CarouselItem key={release.version}>
              <div className="flex aspect-4/3 flex-col justify-between rounded-xl border bg-card p-5 text-card-foreground shadow-sm">
                <span className="font-mono text-muted-foreground text-xs">v{release.version}</span>
                <div>
                  <p className="font-semibold text-lg leading-tight">{release.title}</p>
                  <p className="mt-1 text-muted-foreground text-sm">{release.summary}</p>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  );
}

const swatches = [
  { name: "Primary", className: "bg-primary text-primary-foreground" },
  { name: "Secondary", className: "bg-secondary text-secondary-foreground" },
  { name: "Accent", className: "bg-accent text-accent-foreground" },
  { name: "Muted", className: "bg-muted text-muted-foreground" },
  { name: "Card", className: "bg-card text-card-foreground" },
  { name: "Popover", className: "bg-popover text-popover-foreground" },
  { name: "Destructive", className: "bg-destructive text-destructive-foreground" },
];

function CarouselMultipleDemo() {
  return (
    <div className="w-full max-w-lg px-12">
      <Carousel aria-label="Theme tokens" opts={{ align: "start", slidesToScroll: "auto" }}>
        <CarouselContent className="-ms-3">
          {swatches.map((swatch) => (
            <CarouselItem key={swatch.name} className="basis-1/2 ps-3 @lg:basis-1/3">
              <div
                className={`flex aspect-square items-end rounded-lg border p-3 font-medium text-sm ${swatch.className}`}
              >
                {swatch.name}
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  );
}

const changelog = [
  { date: "Mar 12", text: "Carousel gained dots, vertical mode, and RTL support." },
  { date: "Mar 9", text: "Avatar groups can now cap the stack with a counter." },
  { date: "Mar 5", text: "Tables scroll inside their own container on small screens." },
  { date: "Mar 1", text: "Timeline indicators accept icons and status colors." },
];

function CarouselVerticalDemo() {
  return (
    <div className="w-full max-w-xs py-12">
      <Carousel orientation="vertical" aria-label="Changelog" opts={{ align: "start" }}>
        <CarouselContent className="-mt-3 h-52">
          {changelog.map((entry) => (
            <CarouselItem key={entry.date} className="basis-1/2 pt-3">
              <div className="flex h-full flex-col justify-center gap-1 rounded-lg border bg-card px-4 text-card-foreground">
                <span className="text-muted-foreground text-xs">{entry.date}</span>
                <p className="text-sm leading-snug">{entry.text}</p>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  );
}

const quotes = [
  {
    quote: "We replaced three in-house components the week we adopted it.",
    author: "Ada Lovelace",
    role: "Staff engineer",
  },
  {
    quote: "The keyboard support is the first thing our accessibility audit praised.",
    author: "Grace Hopper",
    role: "Design systems lead",
  },
  {
    quote: "Copying the source in means we can actually read what ships.",
    author: "Katherine Johnson",
    role: "Frontend architect",
  },
  {
    quote: "Dark mode worked on day one, without a single override.",
    author: "Margaret Hamilton",
    role: "Product engineer",
  },
];

function CarouselDotsDemo() {
  return (
    <div className="w-full max-w-md">
      <Carousel aria-label="What teams say" opts={{ loop: true }}>
        <CarouselContent>
          {quotes.map((item) => (
            <CarouselItem key={item.author}>
              <figure className="flex h-full flex-col justify-between gap-4 rounded-xl border bg-card p-6 text-card-foreground">
                <blockquote className="text-balance text-base leading-relaxed">
                  {item.quote}
                </blockquote>
                <figcaption className="text-sm">
                  <span className="font-medium">{item.author}</span>
                  <span className="text-muted-foreground">, {item.role}</span>
                </figcaption>
              </figure>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselDots className="mt-3" />
      </Carousel>
    </div>
  );
}

const demos: DemoMap = {
  carousel: CarouselDemo,
  "carousel-multiple": CarouselMultipleDemo,
  "carousel-vertical": CarouselVerticalDemo,
  "carousel-dots": CarouselDotsDemo,
};

export default demos;
