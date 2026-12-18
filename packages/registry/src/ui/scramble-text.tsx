"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

type ScrambleOrder = "start" | "end" | "center" | "random";

export interface ScrambleTextProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** The text to resolve to. When it changes, the new text resolves in its place. */
  children: string;
  /** Element to render. Use the heading level the page needs. */
  as?: "span" | "p" | "div" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  /**
   * Run when the text scrolls into view, as soon as it is on the page, or each
   * time the pointer enters it or the link or button around it.
   */
  trigger?: "view" | "mount" | "hover";
  /** Seconds until the last letter is in place. */
  duration?: number;
  /** Characters to scramble with. By default a letter only stands in for its own kind. */
  characters?: string;
  /** Which letters resolve first. */
  from?: ScrambleOrder;
}

/** Seconds a random glyph stays before the next one. */
const FLICKER = 0.06;

/**
 * Stand-ins for each kind of letter: capitals for capitals, digits for digits,
 * narrow for narrow. Scrambled text then keeps the silhouette and the color of
 * the words it turns into.
 */
const KINDS: [test: RegExp, pool: string][] = [
  [/[fijlrt]/, "fijlrt"],
  [/[a-z]/, "abcdeghknopqsuvxyz"],
  [/[A-Z]/, "ABCDEFGHKLNOPRSTUVXYZ"],
  [/[0-9]/, "0123456789"],
];

/** The glyphs a letter cycles through. Punctuation holds still: none. */
function poolFor(letter: string, text: string, characters: string | undefined): string[] {
  if (!/[\p{L}\p{N}]/u.test(letter)) return [];
  const pool = characters ?? KINDS.find(([test]) => test.test(letter))?.[1];
  // Other scripts borrow from the text itself, which the font can surely draw.
  return Array.from(pool ?? text.replace(/[^\p{L}]/gu, ""));
}

/** A repeatable pseudo-random number from 0 to 1 for each pair of integers. */
function noise(a: number, b: number): number {
  let hash = Math.imul(a + 1, 374761393) ^ Math.imul(b + 1, 668265263);
  hash = Math.imul(hash ^ (hash >>> 13), 1274126177);
  return ((hash ^ (hash >>> 16)) >>> 0) / 4294967296;
}

/** Where a letter comes in the queue, from 0 (first) to 1 (last). */
function turn(from: ScrambleOrder, index: number, count: number): number {
  const position = count > 1 ? index / (count - 1) : 0;
  if (from === "end") return 1 - position;
  if (from === "center") return Math.abs(position * 2 - 1);
  if (from === "random") return noise(index, count);
  return position;
}

interface RunOptions {
  text: string;
  duration: number;
  characters: string | undefined;
  from: ScrambleOrder;
  /** Start from finished text: a wave of glyphs passes through instead of covering it all. */
  passing: boolean;
}

/**
 * Plays the effect once on the rendered letters. Each letter is hidden while a
 * glyph flickers on the spot it occupies, so nothing is ever laid out again.
 * Returns a function that stops it, and calls `onEnd` when it stops by itself.
 */
function run(host: HTMLElement, options: RunOptions, onEnd?: () => void): () => void {
  const { text, duration, characters, from, passing } = options;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const glyphs = host.querySelectorAll<HTMLElement>("[data-glyph]");
  const letters = Array.from(host.querySelectorAll<HTMLElement>("[data-letter]"));
  const cells = letters.map((letter, i) => {
    const place = turn(from, i, letters.length);
    const word = letter.parentElement?.firstElementChild as HTMLElement;
    return {
      letter,
      glyph: glyphs[i],
      pool: still ? [] : poolFor(letter.textContent ?? "", text, characters),
      left: letter.offsetLeft + letter.offsetWidth / 2,
      top: letter.offsetTop - word.offsetTop,
      start: passing ? duration * 0.45 * place : 0,
      end: duration * (passing ? 0.35 + 0.65 * place : 0.2 + 0.8 * place),
      tick: -1,
      done: false,
    };
  });
  // Everything is measured by now, so these writes cause a single layout.
  for (const { glyph, left, top } of cells) {
    glyph?.style.setProperty("left", `${left}px`);
    glyph?.style.setProperty("top", `${top}px`);
  }

  let began = 0;
  const draw = (now: number) => {
    began ||= now;
    const time = (now - began) / 1000;
    let busy = false;
    cells.forEach((cell, i) => {
      if (cell.done) return;
      if (time >= cell.end) {
        cell.done = true;
        cell.letter.dataset.state = "resolved";
        if (cell.glyph) cell.glyph.textContent = "";
        return;
      }
      busy = true;
      if (time < cell.start || !cell.glyph || cell.pool.length === 0) return;
      // Letters change out of step with each other, or the text would pulse.
      const tick = Math.floor(time / FLICKER + noise(i, 0));
      if (tick === cell.tick) return;
      cell.tick = tick;
      cell.letter.dataset.state = "scrambled";
      cell.glyph.textContent = cell.pool[Math.floor(noise(i, tick + 1) * cell.pool.length)] ?? "";
    });
    if (busy) frame = requestAnimationFrame(draw);
    else onEnd?.();
  };
  let frame = requestAnimationFrame(draw);
  return () => cancelAnimationFrame(frame);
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

/**
 * Text that resolves, letter by letter, out of random glyphs.
 *
 * The real text is laid out from the start and never moves: wrapping, width
 * and kerning are final before the first glyph appears. Until it runs, the
 * text is simply muted, so it can be read without JavaScript. Change
 * `children` and the new text resolves in its place, which suits a status
 * label.
 *
 * Assistive tech reads a hidden copy and never hears the glyphs. Under reduced
 * motion the letters brighten in order without scrambling, and hovering does
 * nothing.
 */
const ScrambleText = React.forwardRef<HTMLElement, ScrambleTextProps>(
  (
    {
      as: Comp = "span",
      className,
      children: text,
      trigger = "view",
      duration = 0.9,
      characters,
      from = "start",
      ...props
    },
    ref
  ) => {
    const hostRef = React.useRef<HTMLElement>(null);
    React.useImperativeHandle(ref, () => hostRef.current as HTMLElement);
    const seen = useSeen(hostRef, trigger === "view");

    // Only a new text may start a run, so the timing is read when one starts.
    const options = React.useRef({ duration, characters, from });
    React.useEffect(() => {
      options.current = { duration, characters, from };
    }, [duration, characters, from]);

    React.useEffect(() => {
      const host = hostRef.current;
      if (!host || trigger === "hover" || !seen) return;
      return run(host, { text, passing: false, ...options.current });
    }, [text, trigger, seen]);

    React.useEffect(() => {
      const host = hostRef.current;
      if (!host || trigger !== "hover") return;
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
      const target = host.closest("a, button") ?? host;
      let stop: (() => void) | undefined;
      const onEnter = (event: Event) => {
        const touch = (event as PointerEvent).pointerType === "touch";
        if (touch || stop || reducedMotion.matches) return;
        stop = run(host, { text, passing: true, ...options.current }, () => {
          stop = undefined;
        });
      };
      target.addEventListener("pointerenter", onEnter);
      return () => {
        target.removeEventListener("pointerenter", onEnter);
        stop?.();
      };
    }, [text, trigger]);

    return (
      <Comp
        ref={hostRef as React.Ref<never>}
        data-slot="scramble-text"
        className={cn("relative", className)}
        {...props}
      >
        <span className="select-none sr-only">{text}</span>
        {/* Keyed by the text: a new one starts over with fresh letters. */}
        <span key={text} aria-hidden="true">
          {text.split(/(\s+)/).map((part, partIndex) => {
            if (part === "" || /^\s+$/.test(part)) return part;
            const key = `${partIndex}-${part}`;
            const letters = Array.from(part, (letter, i) => ({ letter, key: `${key}-${i}` }));
            return (
              <span key={key} className="relative inline-block">
                {letters.map((item) => (
                  <span
                    key={item.key}
                    data-letter=""
                    data-state={trigger === "hover" ? "resolved" : "waiting"}
                    className="transition-colors duration-300 data-[state=scrambled]:invisible data-[state=scrambled]:text-muted-foreground data-[state=waiting]:text-muted-foreground noscript:data-[state=waiting]:text-inherit"
                  >
                    {item.letter}
                  </span>
                ))}
                {letters.map((item) => (
                  <span
                    key={item.key}
                    data-glyph=""
                    className="-translate-x-1/2 absolute text-muted-foreground"
                  />
                ))}
              </span>
            );
          })}
        </span>
      </Comp>
    );
  }
);
ScrambleText.displayName = "ScrambleText";

export { ScrambleText };
