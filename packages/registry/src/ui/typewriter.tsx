"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface TypewriterProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** The phrase to type, or several to cycle through. */
  text: string | readonly string[];
  /** Seconds per typed character, give or take. Punctuation adds a rest. */
  speed?: number;
  /** Seconds per deleted character. */
  deleteSpeed?: number;
  /** Seconds a finished phrase stays before it is deleted. */
  hold?: number;
  /** Start over after the last phrase. On by default when there are several. */
  loop?: boolean;
  /** Start when the text scrolls into view, or as soon as it is on the page. */
  trigger?: "view" | "mount";
  /** The caret: `false` for none, or an element of your own. */
  caret?: React.ReactNode;
  /** Stop where it is. Wire it to a pause control when the text loops. */
  paused?: boolean;
  /**
   * Called with the index of a phrase each time one has been typed to its end.
   * With reduced motion nothing is typed: it is called once, for the phrase shown.
   */
  onPhrase?: (index: number) => void;
}

/** One state of the text: which phrase, how much of it, and which way it is going. */
interface Step {
  phrase: number;
  count: number;
  deleting: boolean;
}

const SEPARATOR = "\u0000";

/** Seconds between the last deletion and the first letter of the next phrase. */
const BREATH = 0.35;

const segmenter =
  typeof Intl !== "undefined" && "Segmenter" in Intl
    ? new Intl.Segmenter("en", { granularity: "grapheme" })
    : null;

/** What a reader would call characters, so an emoji or an accent is typed whole. */
function split(text: string): string[] {
  return segmenter ? Array.from(segmenter.segment(text), (part) => part.segment) : Array.from(text);
}

/**
 * How long the next keystroke takes, as a multiple of `speed`.
 *
 * Hands are uneven: they slow down at the start of a word, hurry through
 * double letters, and rest after punctuation. The variation is worked out
 * from the position, so a phrase is typed the same way every time.
 */
function rhythm(letters: string[], position: number): number {
  const letter = letters[position] ?? "";
  const previous = letters[position - 1] ?? "";
  const wave = Math.sin((position + 1) * 12.9898) * 43758.5453;
  const beats = 0.55 + 0.9 * (wave - Math.floor(wave));
  // Only punctuation before a space ends a clause: "evaui.dev" has no rest.
  if (letter === " " && /[.!?…]/.test(previous)) return beats + 8;
  if (letter === " " && /[,;:]/.test(previous)) return beats + 4;
  if (previous === " ") return beats + 0.6;
  return letter === previous ? beats * 0.6 : beats;
}

/** The step after this one and the seconds until it, or null when there is nothing left to type. */
function advance(
  { phrase, count, deleting }: Step,
  phrases: string[][],
  timing: { speed: number; deleteSpeed: number; hold: number; loop: boolean }
): { wait: number; step: Step } | null {
  const letters = phrases[phrase] ?? [];
  if (deleting) {
    if (count > 0)
      return { wait: timing.deleteSpeed, step: { phrase, count: count - 1, deleting } };
    // The first letter comes with the switch, so an empty line never jumps
    // from where one phrase began to where the next one does.
    const next = (phrase + 1) % phrases.length;
    const first = Math.min(1, phrases[next]?.length ?? 0);
    return { wait: BREATH, step: { phrase: next, count: first, deleting: false } };
  }
  if (count < letters.length) {
    const wait = timing.speed * rhythm(letters, count);
    return { wait, step: { phrase, count: count + 1, deleting } };
  }
  if (!timing.loop && phrase === phrases.length - 1) return null;
  return { wait: timing.hold, step: { phrase, count, deleting: true } };
}

function usePrefersReducedMotion() {
  return React.useSyncExternalStore(
    (notify) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      query.addEventListener("change", notify);
      return () => query.removeEventListener("change", notify);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );
}

/** True from the first time half of the element is in view. */
function useSeen(ref: React.RefObject<Element | null>, enabled: boolean) {
  const [seen, setSeen] = React.useState(!enabled);
  React.useEffect(() => {
    const node = ref.current;
    if (!node || !enabled) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.intersectionRatio >= 0.5)) return;
        setSeen(true);
        observer.disconnect();
      },
      { threshold: 0.5 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, enabled]);
  return seen;
}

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
 * Types a phrase with the uneven rhythm of a person, or cycles through
 * several: hold, delete, type the next.
 *
 * Nothing around it moves. The element takes the size of its longest phrase
 * up front, and the letters still to come already hold their places, so a
 * word never starts on one line and jumps to the next. A single phrase types
 * in from empty; several begin with the first one complete, so a headline
 * reads correctly from the first paint.
 *
 * Assistive tech gets a static copy of every phrase. Looping stops off screen
 * and in hidden tabs; offer a control wired to `paused` next to it, because
 * text that keeps changing is hard to read past. Reduced motion shows the
 * first phrase, still and without a caret.
 */
const Typewriter = React.forwardRef<HTMLSpanElement, TypewriterProps>(
  (
    {
      className,
      text,
      speed = 0.055,
      deleteSpeed = 0.03,
      hold = 1.8,
      loop,
      trigger = "view",
      caret = true,
      paused = false,
      onPhrase,
      ...props
    },
    ref
  ) => {
    const hostRef = React.useRef<HTMLSpanElement>(null);
    React.useImperativeHandle(ref, () => hostRef.current as HTMLSpanElement);

    // Compared as one string: an array written inline is new on every render.
    const source = typeof text === "string" ? text : text.join(SEPARATOR);
    const phrases = React.useMemo(() => source.split(SEPARATOR).map(split), [source]);
    const texts = typeof text === "string" ? [text] : text;
    const looping = loop ?? phrases.length > 1;

    const opening: Step = {
      phrase: 0,
      count: phrases.length > 1 ? (phrases[0]?.length ?? 0) : 0,
      deleting: false,
    };
    const [step, setStep] = React.useState(opening);
    const [typedSource, setTypedSource] = React.useState(source);
    if (typedSource !== source) {
      setTypedSource(source);
      setStep(opening);
    }

    const still = usePrefersReducedMotion();
    const seen = useSeen(hostRef, trigger === "view");
    const watched = useWatched(hostRef);
    const running = seen && !paused && !still && (watched || !looping);

    const onPhraseRef = React.useRef(onPhrase);
    React.useEffect(() => {
      onPhraseRef.current = onPhrase;
    }, [onPhrase]);

    // biome-ignore lint/correctness/useExhaustiveDependencies: a new text is a new phrase to report
    React.useEffect(() => {
      if (still && seen) onPhraseRef.current?.(0);
    }, [still, seen, source]);

    React.useEffect(() => {
      if (!running) return;
      const next = advance(step, phrases, { speed, deleteSpeed, hold, loop: looping });
      if (!next) return;
      const timer = setTimeout(() => {
        setStep(next.step);
        const { phrase, count, deleting } = next.step;
        if (!deleting && count === phrases[phrase]?.length) onPhraseRef.current?.(phrase);
      }, next.wait * 1000);
      return () => clearTimeout(timer);
    }, [step, phrases, running, speed, deleteSpeed, hold, looping]);

    const letters = phrases[still ? 0 : step.phrase] ?? [];
    const count = still ? letters.length : step.count;
    const complete = count === letters.length && !step.deleting;
    const done = still || (complete && !looping && step.phrase === phrases.length - 1);
    const state = done
      ? "done"
      : !seen
        ? "waiting"
        : step.deleting
          ? "deleting"
          : complete
            ? "holding"
            : "typing";

    return (
      <span
        ref={hostRef}
        data-slot="typewriter"
        data-state={state}
        className={cn("relative inline-grid text-start", className)}
        {...props}
      >
        <span className="sr-only">{texts.join(", ")}</span>
        {Array.from(new Set(texts), (phrase) => (
          <span key={phrase} aria-hidden="true" className="invisible col-start-1 row-start-1">
            {phrase}
          </span>
        ))}
        <span aria-hidden="true" className="col-start-1 row-start-1">
          {letters.slice(0, count).join("")}
          {caret ? (
            // Out of flow, so it takes no room and cannot break a word.
            <span
              className={cn(
                "absolute inline-flex h-[1lh] items-center motion-reduce:hidden noscript:hidden",
                !paused && (state === "waiting" || state === "holding") && "animate-caret-blink",
                // With nothing left to type, it blinks a few times and leaves.
                state === "done" && "animate-caret-blink opacity-0 [animation-iteration-count:4]"
              )}
            >
              {caret === true ? (
                <span className="ms-[0.06em] h-[1em] w-[0.07em] min-w-px rounded-full bg-primary" />
              ) : (
                caret
              )}
            </span>
          ) : null}
          <span className="invisible motion-reduce:visible noscript:visible">
            {letters.slice(count).join("")}
          </span>
        </span>
      </span>
    );
  }
);
Typewriter.displayName = "Typewriter";

export { Typewriter };
