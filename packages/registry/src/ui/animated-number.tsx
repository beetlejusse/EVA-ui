"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface AnimatedNumberProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children" | "prefix"> {
  /** The number to show. When it changes, the digits that differ roll to their new value. */
  value: number;
  /** Where the first roll starts. Without it the number is simply there, and only changes roll. */
  from?: number;
  /** How to write the number, as for `Intl.NumberFormat`: currency, percent, compact, decimals. */
  format?: Intl.NumberFormatOptions;
  /** Language of the format. Fixed by default, so the server and the browser agree. */
  locale?: string;
  /** Text or an icon right before the number. */
  prefix?: React.ReactNode;
  /** Text or an icon right after the number. */
  suffix?: React.ReactNode;
  /** Seconds one digit rolls. */
  duration?: number;
  /** Seconds between one moving digit and the next, from the left. */
  stagger?: number;
  /** Start the first roll when the number scrolls into view, or as soon as it is on the page. */
  trigger?: "view" | "mount";
}

/** One slice of the formatted number. Digits have a `digit`, everything else a `symbol`. */
interface Part {
  /** Digits and separators are named by their place, so the units stay the units as a number grows. */
  key: string;
  digit: number;
  symbol: string | null;
}

interface Column extends Part {
  /** Position on an endless tape that repeats the ten digits: after 9 comes 10, which reads 0. */
  at: number;
  /** The stretch of tape the current roll passes over. Only those digits are rendered. */
  low: number;
  high: number;
  state: "entering" | "present" | "leaving";
  /** Place in the queue of columns that move, for the stagger. */
  turn: number;
}

/** The written form of numbers in one language and format. */
interface Script {
  write: (value: number) => string;
  split: (value: number) => Part[];
  digits: string[];
}

function createScript(locale: string, options: Intl.NumberFormatOptions | undefined): Script {
  const formatter = new Intl.NumberFormat(locale, options);
  const { numberingSystem } = formatter.resolvedOptions();
  const plain = new Intl.NumberFormat(locale, { numberingSystem, useGrouping: false });
  const digits = Array.from({ length: 10 }, (_, digit) => plain.format(digit));

  const split = (value: number) => {
    const parts = formatter.formatToParts(value);
    // Digits still to come before the decimal point, which is also the place of the next separator.
    let place = 0;
    for (const { type, value: text } of parts) {
      if (type === "integer") place += Array.from(text).length;
    }
    let decimals = 0;
    const repeats = new Map<string, number>();
    const out: Part[] = [];
    for (const { type, value: text } of parts) {
      if (type === "integer" || type === "fraction") {
        for (const character of text) {
          const key = type === "integer" ? `integer-${--place}` : `fraction-${++decimals}`;
          const digit = digits.indexOf(character);
          out.push({ key, digit, symbol: digit < 0 ? character : null });
        }
      } else if (type === "group") {
        out.push({ key: `group-${place}`, digit: 0, symbol: text });
      } else {
        // Named by what they say, so "K" gives way to "M" instead of turning into it.
        const name = `${type}-${text}`;
        const repeat = repeats.get(name) ?? 0;
        repeats.set(name, repeat + 1);
        out.push({ key: `${name}-${repeat}`, digit: 0, symbol: text });
      }
    }
    return out;
  };

  return { write: (value) => formatter.format(value), split, digits };
}

const modulo = (value: number) => ((value % 10) + 10) % 10;

/**
 * The columns after a change. Digits take the short way in the direction the
 * number moves: up through 9 to 0, or down through 0 to 9. A new place starts
 * from the zero nobody writes, and one that is no longer needed returns to it.
 */
function roll(previous: Column[], parts: Part[], up: boolean): Column[] {
  const steps = (from: number, to: number) =>
    up ? modulo(to - modulo(from)) : -modulo(modulo(from) - to);
  const before = new Map(previous.map((column) => [column.key, column]));

  const next = parts.map((part): Column => {
    const old = before.get(part.key);
    const start = old?.at ?? 0;
    const at = part.symbol === null ? start + steps(start, part.digit) : 0;
    return {
      ...part,
      at,
      low: Math.min(old?.low ?? 0, at),
      high: Math.max(old?.high ?? 0, at),
      state: old && old.state !== "entering" ? "present" : "entering",
      turn: 0,
    };
  });

  // Columns on their way out keep their place between the neighbors that stay.
  for (let i = previous.length - 1; i >= 0; i--) {
    const column = previous[i];
    if (!column || next.some((item) => item.key === column.key)) continue;
    const at = column.symbol === null ? column.at + steps(column.at, 0) : 0;
    const follower = next.findIndex((item) => item.key === previous[i + 1]?.key);
    next.splice(follower < 0 ? next.length : follower, 0, {
      ...column,
      at,
      low: Math.min(column.low, at),
      high: Math.max(column.high, at),
      state: "leaving",
    });
  }

  let turn = 0;
  for (const column of next) {
    const still = column.state === "present" && column.at === (before.get(column.key)?.at ?? 0);
    column.turn = still ? 0 : turn++;
  }
  return next;
}

/** The same columns at rest: one digit each, and none that have left. */
function settle(columns: Column[]): Column[] {
  return columns
    .filter((column) => column.state !== "leaving")
    .map((column) => ({ ...column, low: column.at, high: column.at, state: "present" }));
}

/**
 * A number whose digits roll like an odometer when it changes.
 *
 * Only the digits that differ move, in the direction the number moves, and
 * each one belongs to a place value: going from 99 to 100 rolls the tens and
 * the units on and opens a new column for the hundreds. It understands
 * everything `Intl.NumberFormat` can write, and a new value that arrives
 * mid-roll is picked up from where the digits are.
 *
 * Assistive tech reads the formatted value as plain text. Changes are not
 * announced: put the number in a live region when they matter. Under reduced
 * motion, and without JavaScript, that plain text is what everyone sees; it
 * fades when the value changes.
 */
const AnimatedNumber = React.forwardRef<HTMLSpanElement, AnimatedNumberProps>(
  (
    {
      className,
      value,
      from,
      format,
      locale = "en-US",
      prefix,
      suffix,
      duration = 0.9,
      stagger = 0.04,
      trigger = "view",
      ...props
    },
    ref
  ) => {
    const hostRef = React.useRef<HTMLSpanElement>(null);
    React.useImperativeHandle(ref, () => hostRef.current as HTMLSpanElement);

    // Compared as text: an options object written inline is new on every render.
    const formatKey = JSON.stringify(format ?? {});
    const script = React.useMemo(
      () => createScript(locale, JSON.parse(formatKey)),
      [locale, formatKey]
    );

    const [started, setStarted] = React.useState(from === undefined);
    React.useEffect(() => {
      const node = hostRef.current;
      if (!node || started) return;
      if (trigger === "mount") {
        // Reading the layout makes the browser take in the first position, so
        // that there is something to roll from.
        node.getBoundingClientRect();
        setStarted(true);
        return;
      }
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.intersectionRatio >= 0.5)) setStarted(true);
        },
        { threshold: 0.5 }
      );
      observer.observe(node);
      return () => observer.disconnect();
    }, [started, trigger]);

    const target = started ? value : (from ?? value);
    const [shown, setShown] = React.useState(() => ({
      value: target,
      script,
      columns: settle(roll([], script.split(target), true)),
      rolls: 0,
    }));
    if (!Object.is(shown.value, target) || shown.script !== script) {
      const up = Math.abs(target) >= Math.abs(shown.value);
      setShown({
        value: target,
        script,
        columns: roll(shown.columns, script.split(target), up),
        rolls: shown.rolls + 1,
      });
    }

    const { columns, rolls } = shown;
    const digitsRef = React.useRef<HTMLSpanElement>(null);
    React.useEffect(() => {
      if (columns.every((column) => column.state === "present" && column.low === column.high))
        return;
      let latest = true;
      // Asking for the animations also starts the ones this change set off. A
      // roll that gets interrupted rejects, and the next change takes over.
      const rolling = digitsRef.current?.getAnimations({ subtree: true }) ?? [];
      Promise.all(rolling.map((animation) => animation.finished)).then(
        () => {
          if (latest) setShown((value) => ({ ...value, columns: settle(value.columns) }));
        },
        () => {}
      );
      return () => {
        latest = false;
      };
    }, [columns]);

    const text = script.write(value);

    return (
      <span
        ref={hostRef}
        data-slot="animated-number"
        className={cn("inline-flex shrink-0 items-baseline whitespace-pre tabular-nums", className)}
        {...props}
      >
        {/* The digits sit in a box of their own height: this keeps the line height of the text. */}
        <span aria-hidden="true" className="select-none">
          {"\u200b"}
        </span>
        {prefix ? <span>{prefix}</span> : null}
        <span className="relative inline-flex shrink-0 items-baseline">
          <span
            key={text}
            className={cn(
              "sr-only noscript:not-sr-only motion-reduce:not-sr-only",
              rolls > 0 && "motion-reduce:animate-[animated-number-fade_0.3s_ease-out]"
            )}
          >
            {text}
          </span>
          <span
            ref={digitsRef}
            aria-hidden="true"
            // Numbers run left to right in every script.
            dir="ltr"
            className={cn(
              "noscript:hidden motion-reduce:hidden inline-flex shrink-0 select-none items-baseline leading-none",
              // A window a little taller than the digits, with soft edges for
              // them to roll through. The margins take its extra height back.
              "-my-[0.2em] py-[0.2em] [mask-image:linear-gradient(to_bottom,transparent,black_0.25em,black_calc(100%-0.2em),transparent)]"
            )}
          >
            {columns.map((column) => {
              const delay = `${column.turn * stagger}s`;
              return (
                <span
                  key={column.key}
                  data-state={column.state}
                  className={cn(
                    "grid shrink-0 grid-cols-[1fr] transition-[grid-template-columns,opacity] ease-[cubic-bezier(0.22,1,0.36,1)]",
                    column.state === "entering" && "starting:grid-cols-[0fr] starting:opacity-0",
                    column.state === "leaving" && "grid-cols-[0fr] opacity-0"
                  )}
                  style={{ transitionDuration: `${duration * 0.7}s`, transitionDelay: delay }}
                >
                  <span className={cn("min-w-0", column.state !== "present" && "overflow-x-clip")}>
                    {column.symbol !== null ? (
                      column.symbol
                    ) : (
                      <span className="relative block w-max">
                        {/* Gives the column its width and its baseline. */}
                        <span className="invisible">{script.digits[0]}</span>
                        <span
                          className={cn(
                            "absolute inset-0 transition-transform",
                            "ease-[linear(0,0.094,0.282,0.48,0.649,0.778,0.869,0.929,0.966,0.988,0.999,1.003,1.005,1.005,1.004,1.003,1)]",
                            "[transform:translateY(calc(var(--number-at)*-1.2em))]",
                            column.state === "entering" && "starting:[transform:translateY(0)]"
                          )}
                          style={
                            {
                              "--number-at": column.at,
                              transitionDuration: `${duration}s`,
                              transitionDelay: delay,
                            } as React.CSSProperties
                          }
                        >
                          {Array.from({ length: column.high - column.low + 1 }, (_, i) => {
                            const place = column.low + i;
                            return (
                              <span
                                key={place}
                                className="absolute inset-x-0 text-center"
                                style={{ top: `calc(${place} * 1.2em)` }}
                              >
                                {script.digits[modulo(place)]}
                              </span>
                            );
                          })}
                        </span>
                      </span>
                    )}
                  </span>
                </span>
              );
            })}
          </span>
        </span>
        {suffix ? <span>{suffix}</span> : null}
      </span>
    );
  }
);
AnimatedNumber.displayName = "AnimatedNumber";

export { AnimatedNumber };
