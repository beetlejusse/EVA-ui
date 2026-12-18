"use client";

import { CreditCardIcon, Notification01Icon, SecurityLockIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

import type { DemoMap } from "./types";

const faq = [
  {
    value: "ownership",
    question: "Do I own the code I install?",
    answer:
      "Yes. Installing a component copies its source file into your project. From then on it is ordinary code that you can read, change, and review like the rest of your app.",
  },
  {
    value: "updates",
    question: "How do updates work?",
    answer:
      "Updates are opt-in. Run the add command again when you want the newer version, then review the diff before you commit it.",
  },
  {
    value: "accessibility",
    question: "Are the components accessible?",
    answer:
      "Interactive components are built on headless primitives, so keyboard support, focus management, and ARIA semantics come with them.",
  },
];

function AccordionDemo() {
  return (
    <Accordion type="single" collapsible defaultValue="ownership" className="max-w-md">
      {faq.map((item) => (
        <AccordionItem key={item.value} value={item.value}>
          <AccordionTrigger>{item.question}</AccordionTrigger>
          <AccordionContent className="text-muted-foreground">{item.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

const filters = [
  { value: "status", label: "Status", options: ["Open", "In review", "Merged", "Closed"] },
  { value: "author", label: "Author", options: ["Ada Lovelace", "Grace Hopper", "Alan Turing"] },
  { value: "label", label: "Label", options: ["bug", "accessibility", "documentation"] },
];

function AccordionMultipleDemo() {
  return (
    <Accordion type="multiple" defaultValue={["status", "author"]} className="max-w-xs">
      {filters.map((group) => (
        <AccordionItem key={group.value} value={group.value}>
          <AccordionTrigger className="py-3">{group.label}</AccordionTrigger>
          <AccordionContent>
            <ul className="grid gap-2">
              {group.options.map((option) => {
                const id = `accordion-demo-${group.value}-${option.toLowerCase().replace(" ", "-")}`;
                return (
                  <li key={option} className="flex items-center gap-2">
                    <input
                      id={id}
                      type="checkbox"
                      name={group.value}
                      value={option}
                      className="size-4 accent-primary"
                    />
                    <label htmlFor={id}>{option}</label>
                  </li>
                );
              })}
            </ul>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

const settings = [
  {
    value: "security",
    icon: SecurityLockIcon,
    title: "Sign-in and security",
    body: "Two-factor authentication is on. Recovery codes were last generated in March.",
    disabled: false,
  },
  {
    value: "notifications",
    icon: Notification01Icon,
    title: "Notifications",
    body: "You get an email when a deployment fails and a weekly digest every Monday.",
    disabled: false,
  },
  {
    value: "billing",
    icon: CreditCardIcon,
    title: "Billing (owners only)",
    body: "Billing is managed by the workspace owner.",
    disabled: true,
  },
];

function AccordionCardDemo() {
  return (
    <Accordion
      type="single"
      collapsible
      className="max-w-md rounded-lg border bg-card text-card-foreground"
    >
      {settings.map((section) => (
        <AccordionItem
          key={section.value}
          value={section.value}
          disabled={section.disabled}
          className="px-4"
        >
          <AccordionTrigger className="hover:no-underline">
            <span className="flex items-center gap-3">
              <HugeiconsIcon
                icon={section.icon}
                strokeWidth={2}
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground"
              />
              {section.title}
            </span>
          </AccordionTrigger>
          <AccordionContent className="ps-7 text-muted-foreground">{section.body}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

const demos: DemoMap = {
  accordion: AccordionDemo,
  "accordion-multiple": AccordionMultipleDemo,
  "accordion-card": AccordionCardDemo,
};

export default demos;
