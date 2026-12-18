"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

type TextRotatorEffect = "roll" | "flip" | "blur" | "slide";

export interface TextRotatorProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children" | "onChange"> {
  /** The words that take turns. Short phrases work too, but a turn is always one line. */
  words: readonly string[];
  /** Seconds each word stays, its entrance included. */
  interval?: number;
  /** How one word replaces the next. */
  effect?: TextRotatorEffect;
  /** Stay on the current word. */
  paused?: boolean;
  /** Stay on the current word while the pointer is over it. */
  pauseOnHover?: boolean;
  /** What assistive tech reads in place of the changing word. Defaults to all words, joined. */
  label?: string;
  /** Called with the index of each new word. */
  onChange?: (index: number) => void;
}

const effects: Record<TextRotatorEffect, { in: string; out: string; stage?: string }> = {
  // One drum: both words travel together, through a window with soft edges.
  roll: {
    in: "animate-[text-rotator-roll-in_0.65s_cubic-bezier(0.22,1,0.36,1)_both]",
    out: "animate-[text-rotator-roll-out_0.65s_cubic-bezier(0.22,1,0.36,1)_both]",
    stage:
      "[mask-composite:intersect] [mask-image:linear-gradient(to_bottom,transparent,black_0.2em,black_calc(100%-0.12em),transparent),linear-gradient(to_right,transparent,black_0.1em,black_calc(100%-0.1em),transparent)]",
  },
  // Two faces of a prism whose axis runs through the middle of the line.
  flip: {
    in: "animate-[text-rotator-flip-in_0.7s_cubic-bezier(0.22,1,0.36,1)_both] [transform-origin:50%_50%_-0.5em]",
    out: "animate-[text-rotator-flip-out_0.7s_cubic-bezier(0.22,1,0.36,1)_both] [transform-origin:50%_50%_-0.5em]",
    stage: "[perspective:7em]",
  },
  blur: {
    in: "animate-[text-rotator-blur-in_0.55s_ease-out_0.1s_both]",
    out: "animate-[text-rotator-blur-out_0.35s_ease-out_both]",
  },
  slide: {
    in: "animate-[text-rotator-slide-in_0.55s_cubic-bezier(0.22,1,0.36,1)_0.14s_both]",
    out: "animate-[text-rotator-slide-out_0.25s_ease-in_both]",
    stage: "rtl:[--rotator-direction:-1]",
  },
};

/** Reduced motion: the old word fades out, then the new one fades in. */
const reducedIn = "motion-reduce:animate-[text-rotator-fade-in_0.3s_ease-out_0.2s_both]";
const reducedOut = "motion-reduce:animate-[text-rotator-fade-out_0.2s_ease-out_both]";

/** False while the element is scrolled out of view or the tab is hidden. */
function useWatched(ref: React.RefObject<Element | null>) {
  const [watched, setWatched] = React.useState(true);
  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;
    let onScreen = true;
    const update = () => setWatched(onScreen && !document.hidden);
    const observer = new IntersectionObserver((entries) => {
      onScreen = entries[entries.length - 1]?.isIntersecting ?? true;
      update();
    });
    observer.observe(node);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [ref]);
  return watched;
}

/**
 * A slot in a sentence where words take turns.
 *
 * It sits on the baseline of the text around it at any size, and its width
 * glides to the current word, so the rest of the line follows instead of
 * leaving a gap. The words are measured by the browser as laid out, and again
 * when the font or its size changes. Before JavaScript runs, the first word is
 * plain text of its natural width.
 *
 * Assistive tech reads `label` (or all the words) once and nothing when they
 * change. Turning stops off screen and in hidden tabs. Text that keeps moving
 * needs a way to stop it: use `pauseOnHover`, and wire `paused` to a button
 * for people who do not use a pointer. Reduced motion fades one word out and
 * the next one in.
 */
const TextRotator = React.forwardRef<HTMLSpanElement, TextRotatorProps>(
  (
    {
      className,
      words,
      interval = 2.2,
      effect = "roll",
      paused = false,
      pauseOnHover = false,
      label,
      onChange,
      ...props
    },
    ref
  ) => {
    const hostRef = React.useRef<HTMLSpanElement>(null);
    React.useImperativeHandle(ref, () => hostRef.current as HTMLSpanElement);
    const stageRef = React.useRef<HTMLSpanElement>(null);

    const count = words.length;
    const [turn, setTurn] = React.useState({ current: 0, previous: -1 });
    const current = count > 0 ? turn.current % count : 0;

    const watched = useWatched(hostRef);
    const [hovered, setHovered] = React.useState(false);
    const running = count > 1 && watched && !paused && !(pauseOnHover && hovered);

    const onChangeRef = React.useRef(onChange);
    React.useEffect(() => {
      onChangeRef.current = onChange;
    }, [onChange]);

    React.useEffect(() => {
      if (!running) return;
      const timer = setTimeout(() => {
        const next = (current + 1) % count;
        setTurn({ current: next, previous: current });
        onChangeRef.current?.(next);
      }, interval * 1000);
      return () => clearTimeout(timer);
    }, [running, current, count, interval]);

    // The observer reports every word before the first paint it can affect,
    // then again whenever one changes size.
    const [widths, setWidths] = React.useState<number[]>([]);
    const wordKey = words.join("\u0000");
    // biome-ignore lint/correctness/useExhaustiveDependencies: new words are new elements to measure
    React.useEffect(() => {
      const items = Array.from(stageRef.current?.children ?? []);
      const observer = new ResizeObserver((entries) => {
        setWidths((previous) => {
          const next = previous.slice(0, items.length);
          for (const entry of entries) {
            const width = entry.borderBoxSize[0]?.inlineSize ?? entry.contentRect.width;
            next[items.indexOf(entry.target)] = width;
          }
          return next;
        });
      });
      for (const item of items) observer.observe(item);
      return () => observer.disconnect();
    }, [wordKey]);

    return (
      <span
        ref={hostRef}
        data-slot="text-rotator"
        className={cn("relative inline-grid", className)}
        {...props}
      >
        <span className="select-none sr-only">{label ?? words.join(", ")}</span>
        <span
          ref={stageRef}
          aria-hidden="true"
          className={cn(
            // The padding makes room for the soft edges and for letters that
            // reach past a tight line; the margins take it back.
            "-mx-[0.1em] -my-[0.12em] box-content inline-grid px-[0.1em] py-[0.12em]",
            "transition-[width] duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
            "motion-reduce:[transition:width_0s_0.2s]",
            effects[effect].stage
          )}
          style={{ width: widths[current] }}
          onPointerEnter={
            pauseOnHover ? (event) => setHovered(event.pointerType !== "touch") : undefined
          }
          onPointerLeave={pauseOnHover ? () => setHovered(false) : undefined}
        >
          {words.map((word, index) => {
            const state =
              index === current ? "current" : index === turn.previous ? "previous" : "waiting";
            return (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: turns are positional, and a word may have more than one
                key={index}
                data-state={state}
                className={cn(
                  "col-start-1 row-start-1 justify-self-start whitespace-nowrap",
                  // Only the current word is in flow: it gives the slot its
                  // baseline, and its width until the words are measured.
                  state !== "current" && "absolute",
                  state === "waiting" && "invisible",
                  state === "previous" && [effects[effect].out, reducedOut],
                  state === "current" && turn.previous >= 0 && [effects[effect].in, reducedIn]
                )}
              >
                {word}
              </span>
            );
          })}
        </span>
      </span>
    );
  }
);
TextRotator.displayName = "TextRotator";

export { TextRotator };
