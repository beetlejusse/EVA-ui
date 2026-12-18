"use client";

import { ArrowDown02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type * as React from "react";

import { ScrollText } from "@/components/ui/scroll-text";

import type { DemoMap } from "./types";

/** A panel that scrolls by itself, so the effect can be tried in place. */
function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="w-full max-w-3xl overflow-hidden rounded-2xl border bg-card shadow-sm has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50">
      <div className="flex items-center justify-between gap-4 border-b px-6 py-3 text-sm @lg:px-10">
        <p className="font-medium">{title}</p>
        <p className="flex items-center gap-1.5 text-muted-foreground">
          Scroll to read
          <HugeiconsIcon icon={ArrowDown02Icon} strokeWidth={2} className="size-4" />
        </p>
      </div>
      <section
        aria-label={title}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling region has to be reachable by keyboard
        tabIndex={0}
        className="h-[26rem] overflow-y-auto px-6 outline-none [mask-image:linear-gradient(to_bottom,transparent,black_15%,black_80%,transparent)] @lg:px-10"
      >
        {children}
      </section>
    </div>
  );
}

function ScrollTextDemo() {
  return (
    <Panel title="How we decide what to build">
      <div className="pt-28 pb-52">
        <ScrollText
          range={[0.4, 0.7]}
          className="text-pretty font-display font-medium text-2xl leading-[1.2] tracking-tight @lg:text-4xl"
        >
          Most software asks for your attention. The best of it gives some back. It opens quickly,
          says one thing clearly, and remembers where you left off. It does not celebrate itself, or
          invent reasons for you to return. When the work is done it gets out of the way, and leaves
          the rest of the day to you.
        </ScrollText>
      </div>
    </Panel>
  );
}

function ScrollTextMarkupDemo() {
  return (
    <Panel title="Release letter">
      <div className="mx-auto max-w-prose pt-14 pb-56 text-lg leading-8">
        <h3 className="font-semibold text-2xl tracking-tight">The editor, rewritten</h3>
        <p className="mt-1 text-muted-foreground text-sm">Grace Hopper, 3 March 2026</p>
        <p className="mt-5">
          Today every account moves to the new editor. Your documents are already there, and nothing
          about them has changed.
        </p>
        <ScrollText dim={0.3} range={[0.26, 0.58]} className="mt-5">
          It took <strong className="font-semibold">fourteen months</strong>, which is ten more than
          we promised. We rewrote the parts you touch every day: pasting from other apps, moving a
          block with the keyboard, and undo, which now remembers <em>everything</em> back to the
          first letter. What did not make it is listed in{" "}
          <a
            href="#scroll-text-demo-notes"
            className="font-medium text-primary underline underline-offset-4"
          >
            the release notes
          </a>
          , with dates this time.
        </ScrollText>
      </div>
    </Panel>
  );
}

const principles = [
  "Write it down before you build it.",
  "Delete it if nobody would miss it.",
  "Ship it while it still embarrasses you a little.",
  "Then go outside.",
];

function ScrollTextLinesDemo() {
  return (
    <Panel title="Four principles">
      <ol className="space-y-24 pt-32 pb-52">
        {principles.map((principle, index) => (
          <li key={principle} className="flex items-baseline gap-5">
            <span className="font-mono text-muted-foreground text-xs">{index + 1}</span>
            <ScrollText
              dim={0.12}
              range={[0.28, 0.5]}
              className="text-balance font-display font-semibold text-3xl leading-[1.1] tracking-tight @lg:text-5xl"
            >
              {principle}
            </ScrollText>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

const demos: DemoMap = {
  "scroll-text": ScrollTextDemo,
  "scroll-text-markup": ScrollTextMarkupDemo,
  "scroll-text-lines": ScrollTextLinesDemo,
};

export default demos;
