"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

type ScrollProgressVariant = "bar" | "ring";

export interface ScrollProgressProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "color"> {
  /** A line that fills along an edge, or a ring that closes around its children. */
  variant?: ScrollProgressVariant;
  /** Ref to the element that scrolls. The page by default. */
  target?: React.RefObject<HTMLElement | null>;
  /** Width of the line, in pixels. */
  thickness?: number;
  /** Outer diameter of the ring, in pixels. */
  size?: number;
  /** Color of the progress. Any CSS color. */
  color?: string;
}

/** The same two movements as the keyframes, for a container found by ref. */
const frames: Record<ScrollProgressVariant, PropertyIndexedKeyframes> = {
  bar: { transform: ["scaleX(0)", "scaleX(1)"] },
  ring: { strokeDashoffset: [101, 0] },
};

type ScrollTimelineConstructor = new (options: {
  source: Element;
  axis: "block";
}) => AnimationTimeline;

/**
 * Ties the mark to a scroll container when the stylesheet cannot: through a
 * scroll timeline where the browser has them, and otherwise by writing the
 * progress to a CSS variable once per frame while it scrolls.
 */
function useScrollDriver(
  markRef: React.RefObject<HTMLElement | SVGElement | null>,
  target: ScrollProgressProps["target"],
  variant: ScrollProgressVariant
) {
  React.useEffect(() => {
    const mark = markRef.current;
    const scroller = target ? target.current : document.scrollingElement;
    if (!mark || !scroller) return;
    if (!target && CSS.supports("animation-timeline", "scroll()")) return;

    // Type definitions disagree on this one, or do not know it yet.
    const { ScrollTimeline } = window as unknown as { ScrollTimeline?: ScrollTimelineConstructor };
    if (ScrollTimeline) {
      const timeline = new ScrollTimeline({ source: scroller, axis: "block" });
      const animation = mark.animate(frames[variant], { fill: "both", timeline });
      return () => animation.cancel();
    }

    let frame = 0;
    const update = () => {
      frame = 0;
      const distance = scroller.scrollHeight - scroller.clientHeight;
      const progress = distance > 0 ? Math.min(Math.abs(scroller.scrollTop) / distance, 1) : 0;
      mark.style.setProperty("--scroll-progress", progress.toFixed(4));
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    const source: EventTarget = target ? scroller : window;
    // Progress also changes when the content grows, for example as images load.
    const observer = new ResizeObserver(schedule);
    observer.observe(scroller);
    for (const child of scroller.children) observer.observe(child);
    source.addEventListener("scroll", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      source.removeEventListener("scroll", schedule);
    };
  }, [markRef, target, variant]);
}

/**
 * Shows how far down the page, or a scroll container, the reader is.
 *
 * The bar sits at the top of the viewport; with a `target` it sits at the top
 * of the nearest positioned ancestor, so wrap the container in a `relative`
 * element. The ring takes children, such as a back-to-top button.
 *
 * For the page it is pure scroll-driven CSS, which works before hydration and
 * off the main thread. It is decorative and hidden from assistive tech, which
 * knows the scroll position already. It moves only with the reader's own
 * scrolling, so it stays on under reduced motion.
 */
const ScrollProgress = React.forwardRef<HTMLDivElement, ScrollProgressProps>(
  (
    {
      className,
      style,
      children,
      variant = "bar",
      target,
      thickness = 3,
      size = 44,
      color = "var(--primary)",
      ...props
    },
    ref
  ) => {
    const markRef = React.useRef<HTMLElement | SVGElement>(null);
    const setMark = (node: HTMLElement | SVGElement | null) => {
      markRef.current = node;
    };
    useScrollDriver(markRef, target, variant);
    // The shorthand in the class would reset the timeline, so it goes inline.
    const timeline = target ? undefined : { animationTimeline: "scroll(root block)" };

    if (variant === "bar") {
      return (
        <div
          ref={ref}
          aria-hidden="true"
          data-slot="scroll-progress"
          data-variant="bar"
          className={cn(
            "pointer-events-none inset-x-0 top-0 z-50",
            target ? "absolute" : "fixed",
            className
          )}
          style={{ height: thickness, ...style }}
          {...props}
        >
          <div
            ref={setMark}
            data-slot="scroll-progress-indicator"
            className={cn(
              "size-full origin-left rtl:origin-right",
              !target &&
                "supports-[animation-timeline:scroll()]:animate-[scroll-progress-bar_linear_both]"
            )}
            style={{
              background: color,
              transform: "scaleX(var(--scroll-progress, 0))",
              ...timeline,
            }}
          />
        </div>
      );
    }

    const circle = {
      cx: size / 2,
      cy: size / 2,
      r: Math.max((size - thickness) / 2, 0),
      fill: "none",
      strokeWidth: thickness,
    };
    return (
      <div
        ref={ref}
        data-slot="scroll-progress"
        data-variant="ring"
        className={cn("relative inline-grid shrink-0 place-items-center rounded-full", className)}
        style={{ width: size, height: size, ...style }}
        {...props}
      >
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90 pointer-events-none absolute inset-0 size-full"
        >
          <circle {...circle} className="stroke-border" />
          <circle
            {...circle}
            ref={setMark}
            data-slot="scroll-progress-indicator"
            pathLength={100}
            strokeLinecap="round"
            strokeDasharray="100 200"
            className={cn(
              !target &&
                "supports-[animation-timeline:scroll()]:animate-[scroll-progress-ring_linear_both]"
            )}
            style={{
              stroke: color,
              strokeDashoffset: "calc(101 - var(--scroll-progress, 0) * 101)",
              ...timeline,
            }}
          />
        </svg>
        {children}
      </div>
    );
  }
);
ScrollProgress.displayName = "ScrollProgress";

export { ScrollProgress };
