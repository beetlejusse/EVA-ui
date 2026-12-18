"use client";

import type { ReactNode } from "react";

import { useReveal } from "@/hooks/use-reveal";

interface RevealProps {
  children: ReactNode;
  className?: string;
  y?: number;
  delay?: number;
  duration?: number;
  start?: string;
  /** Animate on mount instead of on scroll — for above-the-fold content. */
  immediate?: boolean;
}

/** Fades + slides its children into view the first time they enter the viewport. */
export function Reveal({ children, className, y, delay, duration, start, immediate }: RevealProps) {
  const ref = useReveal<HTMLDivElement>({ y, delay, duration, start, immediate });
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

interface RevealGroupProps {
  children: ReactNode;
  className?: string;
  y?: number;
  /** Seconds between each child's entrance. */
  stagger?: number;
  duration?: number;
  start?: string;
}

/** Like `Reveal`, but staggers its *direct children* in one after another — built for grids. */
export function RevealGroup({
  children,
  className,
  y,
  stagger = 0.08,
  duration,
  start,
}: RevealGroupProps) {
  const ref = useReveal<HTMLDivElement>({ y, stagger, duration, start });
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
