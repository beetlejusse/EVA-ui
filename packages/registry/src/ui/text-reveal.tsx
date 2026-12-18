"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

type TextRevealEffect = "rise" | "blur" | "mask" | "fade";

export interface TextRevealProps extends React.HTMLAttributes<HTMLElement> {
  /** Text, optionally with inline elements such as `<em>` or a colored `<span>`. */
  children: React.ReactNode;
  /** Element to render. Use the heading level the page needs. */
  as?: "p" | "span" | "div" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  /** What enters as one piece. */
  by?: "word" | "letter";
  /** How each piece enters. */
  effect?: TextRevealEffect;
  /** Start when the text scrolls into view, or as soon as it is on the page. */
  trigger?: "view" | "mount";
  /** Seconds each piece takes to enter. */
  duration?: number;
  /** Seconds between one piece and the next. Defaults to 0.06 per word, 0.025 per letter. */
  stagger?: number;
  /** Seconds before the first piece. */
  delay?: number;
}

/** True from the first time the element scrolls into view. */
function useSeen(ref: React.RefObject<Element | null>, enabled: boolean) {
  const [seen, setSeen] = React.useState(!enabled);
  React.useEffect(() => {
    const node = ref.current;
    if (!node || !enabled) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setSeen(true);
        observer.disconnect();
      },
      { threshold: 0.25 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, enabled]);
  return seen;
}

const timing =
  "[animation-delay:calc(var(--reveal-delay)+var(--reveal-index)*var(--reveal-stagger))] group-data-[state=waiting]/text-reveal:[animation-play-state:paused] noscript:animate-none";

const effectClasses: Record<TextRevealEffect, string> = {
  rise: "animate-[text-reveal-rise_var(--reveal-duration)_cubic-bezier(0.22,1,0.36,1)_both]",
  blur: "animate-[text-reveal-blur_var(--reveal-duration)_cubic-bezier(0.22,1,0.36,1)_both]",
  mask: "animate-[text-reveal-mask_var(--reveal-duration)_cubic-bezier(0.22,1,0.36,1)_both]",
  fade: "animate-[text-reveal-fade_var(--reveal-duration)_ease-out_both]",
};

/** Reduced motion keeps the fade and drops the movement. */
const reduced =
  "motion-reduce:animate-[text-reveal-fade_var(--reveal-duration)_ease-out_both] motion-reduce:[animation-delay:var(--reveal-delay)]";

function plainText(node: React.ReactNode): string {
  return React.Children.toArray(node)
    .map((child) => {
      if (typeof child === "string" || typeof child === "number") return String(child);
      if (React.isValidElement<{ children?: React.ReactNode }>(child)) {
        return child.type === "br" ? " " : plainText(child.props.children);
      }
      return "";
    })
    .join("");
}

/**
 * Text that enters word by word, or letter by letter.
 *
 * Words stay whole text nodes separated by real spaces, so they are read,
 * selected, translated, and wrapped like any other text. Letters would be
 * spelled out or skipped by some screen readers, so in that mode the pieces
 * are hidden from assistive tech and a visually hidden copy carries the text;
 * do not put links or buttons inside it.
 *
 * The entrance is CSS, so `trigger="mount"` plays from the first paint with
 * no JavaScript, and the text is simply visible when scripting is off. Under
 * reduced motion the pieces fade in place.
 */
const TextReveal = React.forwardRef<HTMLElement, TextRevealProps>(
  (
    {
      as: Comp = "p",
      className,
      style,
      children,
      by = "word",
      effect = "rise",
      trigger = "view",
      duration = 0.8,
      stagger = by === "letter" ? 0.025 : 0.06,
      delay = 0,
      ...props
    },
    ref
  ) => {
    const hostRef = React.useRef<HTMLElement>(null);
    React.useImperativeHandle(ref, () => hostRef.current as HTMLElement);
    const seen = useSeen(hostRef, trigger === "view");

    let index = 0;
    const piece = (text: string, key: string) => {
      const inner = (
        <span
          key={key}
          className={cn("inline-block whitespace-pre", timing, effectClasses[effect], reduced)}
          style={{ "--reveal-index": index++ } as React.CSSProperties}
        >
          {text}
        </span>
      );
      // The mask clips each piece to its own line box, with room for
      // ascenders, descenders, and tight line heights.
      return effect === "mask" ? (
        <span key={key} className="inline-block [clip-path:inset(-0.1em_-0.15em_-0.2em)]">
          {inner}
        </span>
      ) : (
        inner
      );
    };

    const split = (node: React.ReactNode): React.ReactNode =>
      React.Children.map(node, (child, childIndex) => {
        if (typeof child === "string" || typeof child === "number") {
          return String(child)
            .split(/(\s+)/)
            .map((part, partIndex) => {
              const key = `${childIndex}-${partIndex}`;
              if (part === "" || /^\s+$/.test(part)) return part;
              if (by === "word") return piece(part, key);
              return (
                <span key={key} className="inline-block whitespace-nowrap">
                  {Array.from(part).map((letter, i) => piece(letter, `${key}-${i}`))}
                </span>
              );
            });
        }
        if (React.isValidElement<{ children?: React.ReactNode }>(child) && child.props.children) {
          return React.cloneElement(child, undefined, split(child.props.children));
        }
        return child;
      });

    const pieces = split(children);

    return (
      <Comp
        ref={hostRef as React.Ref<never>}
        data-slot="text-reveal"
        data-state={seen ? "revealed" : "waiting"}
        className={cn("group/text-reveal", className)}
        style={
          {
            "--reveal-duration": `${duration}s`,
            "--reveal-stagger": `${stagger}s`,
            "--reveal-delay": `${delay}s`,
            ...style,
          } as React.CSSProperties
        }
        {...props}
      >
        {by === "letter" ? (
          <>
            <span className="sr-only">{plainText(children)}</span>
            <span aria-hidden="true">{pieces}</span>
          </>
        ) : (
          pieces
        )}
      </Comp>
    );
  }
);
TextReveal.displayName = "TextReveal";

export { TextReveal };
