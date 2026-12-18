import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { SplitHeading } from "@/components/motion/split-heading";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { docsHref } from "@/config/site";

const questions = [
  {
    question: "Is evaui an npm package?",
    answer:
      "No. It is a registry, not a runtime library. Components are copied into your project as source through the shadcn CLI, and from then on they are your code. There is nothing of ours to add to your dependencies.",
  },
  {
    question: "Do I need shadcn set up first?",
    answer:
      "Yes. You need a shadcn-initialized project: Tailwind CSS v4, a components.json, and a cn utility. Running shadcn init on a fresh project sets all of that up.",
  },
  {
    question: "How do updates work?",
    answer:
      "They never happen on their own. To take a newer version of a component, run the add command again with the overwrite flag and review the diff. You decide when, and whether, to take a change.",
  },
  {
    question: "Is it accessible?",
    answer:
      "Interactive components are built on Radix primitives, with ARIA attributes, keyboard navigation, focus management, and visible focus states. Hand-built components follow the WAI-ARIA authoring patterns.",
  },
  {
    question: "Can I use it with Tailwind v3?",
    answer:
      "No. evaui targets Tailwind CSS v4 with CSS-first configuration and oklch color tokens.",
  },
  {
    question: "Can I host the registry myself?",
    answer:
      "Yes. The registry is a folder of static JSON files produced by the build. Serve them from anywhere and point a namespace at your URL.",
  },
];

/**
 * Frequently asked questions, answered with the library's own Accordion.
 * The answers mirror the FAQ page in the docs.
 */
export function FaqSection() {
  return (
    <section id="faq" className="relative w-full px-2 sm:px-3">
      <div className="mx-auto grid max-w-7xl gap-10 px-3 py-16 sm:px-5 md:py-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div>
          <span className="mb-4 inline-flex items-center gap-3 font-medium text-brand text-xs uppercase tracking-[0.3em]">
            <span className="h-px w-8 bg-brand" />
            FAQ / 03
          </span>
          <SplitHeading
            as="h2"
            className="font-semibold text-4xl leading-[1.02] tracking-[-0.015em] sm:text-5xl md:text-6xl"
            segments={[
              { text: "Questions," },
              { break: true },
              { text: "answered.", accent: true },
            ]}
          />
          <p className="mt-5 max-w-sm text-base text-muted-foreground leading-relaxed">
            Something else on your mind? The{" "}
            <Link
              href={docsHref("/faq")}
              className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-brand"
            >
              docs FAQ
            </Link>{" "}
            goes deeper.
          </p>
        </div>

        <Reveal>
          <Accordion type="single" collapsible defaultValue="item-0" className="w-full">
            {questions.map((item, index) => (
              <AccordionItem key={item.question} value={`item-${index}`}>
                <AccordionTrigger className="py-5 font-display font-medium text-lg tracking-tight sm:text-xl">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="max-w-2xl text-base text-muted-foreground leading-relaxed">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </section>
  );
}
