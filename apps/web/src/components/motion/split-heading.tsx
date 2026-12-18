"use client";

import { animate, stagger } from "animejs";
import { createElement, useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

export interface HeadingSegment {
  text?: string;
  /** Render this segment in the brand accent color. */
  accent?: boolean;
  /** Insert a line break here instead of a word. */
  break?: boolean;
}

interface SplitHeadingProps {
  segments: HeadingSegment[];
  as?: "h1" | "h2" | "h3";
  className?: string;
  /** Ms between each word. */
  step?: number;
  duration?: number;
}

/**
 * A heading whose words stagger up into place the first time it scrolls into
 * view, driven by anime.js. Words are real text nodes (fully readable by
 * assistive tech and crawlers); they start hidden only when motion is allowed,
 * so there's no flash and reduced-motion users get the text immediately.
 */
export function SplitHeading({
  segments,
  as = "h2",
  className,
  step = 55,
  duration = 850,
}: SplitHeadingProps) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const words = Array.from(el.querySelectorAll<HTMLElement>("[data-word]"));
    if (words.length === 0) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || typeof IntersectionObserver === "undefined") {
      for (const w of words) w.style.opacity = "1";
      return;
    }

    let played = false;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting || played) continue;
          played = true;
          animate(words, {
            opacity: [0, 1],
            translateY: [28, 0],
            rotateZ: [2, 0],
            duration,
            delay: stagger(step),
            ease: "out(3)",
          });
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [duration, step]);

  let key = 0;
  const children = segments.flatMap((segment) => {
    if (segment.break) {
      key += 1;
      return [createElement("br", { key: `br-${key}` })];
    }
    const words = (segment.text ?? "").split(" ").filter(Boolean);
    return words.map((word) => {
      key += 1;
      return (
        <span
          key={`w-${key}`}
          data-word
          className={cn("inline-block will-change-transform", segment.accent && "text-brand")}
          style={{ opacity: 0 }}
        >
          {word}
          {" "}
        </span>
      );
    });
  });

  return createElement(as, { ref, className: cn("font-display", className) }, children);
}
