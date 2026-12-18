"use client";

import { Slot } from "@radix-ui/react-slot";
import * as React from "react";

import { cn } from "@/lib/utils";

interface RevealOptions {
  /** Side it enters from. `start` and `end` follow the reading direction, `none` only fades. */
  from?: "bottom" | "top" | "start" | "end" | "none";
  /** How far it travels, in pixels. */
  distance?: number;
  /** Blur it starts with, in pixels. */
  blur?: number;
  /** Size it starts at. 1 is full size. */
  scale?: number;
  /** Seconds it takes to enter. */
  duration?: number;
  /** Seconds to wait once it is in view. */
  delay?: number;
  /** Enter once and stay. When false, it resets off screen and enters again on every visit. */
  once?: boolean;
  /** Render as the child element (Radix `Slot`) instead of a `<div>`. */
  asChild?: boolean;
}

export interface RevealProps extends React.HTMLAttributes<HTMLDivElement>, RevealOptions {}

export interface RevealGroupProps extends React.HTMLAttributes<HTMLDivElement>, RevealOptions {
  /** Seconds between one child and the next. */
  stagger?: number;
}

/** Whether the surrounding group has been seen, or null outside a group. */
const RevealGroupContext = React.createContext<boolean | null>(null);

/** Content enters once it is clear of the bottom 12% of the viewport. */
const LINE = "0px 0px -12% 0px";

function useInView(ref: React.RefObject<HTMLElement | null>, once: boolean, enabled: boolean) {
  const [inView, setInView] = React.useState(false);

  React.useEffect(() => {
    const node = ref.current;
    if (!node || !enabled) return;

    let resting: ReturnType<typeof setTimeout> | undefined;
    const enter = () => {
      clearTimeout(resting);
      setInView(true);
      if (once) stop();
    };

    // `scrollMargin` applies the same line inside nested scroll areas.
    const line = new IntersectionObserver(
      (entries) => {
        if (entries.at(-1)?.isIntersecting) enter();
      },
      { rootMargin: LINE, scrollMargin: LINE } as IntersectionObserverInit
    );
    // The last thing on a page may never get past the line: it enters after
    // resting in full view. Leaving the viewport is what arms it again.
    const edge = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        clearTimeout(resting);
        if (!entry?.isIntersecting) {
          if (!once) setInView(false);
        } else if (entry.intersectionRatio > 0.99) {
          resting = setTimeout(enter, 350);
        }
      },
      { threshold: [0, 1] }
    );
    const stop = () => {
      clearTimeout(resting);
      line.disconnect();
      edge.disconnect();
      node.removeEventListener("focusin", enter);
    };

    line.observe(node);
    edge.observe(node);
    // Keyboard focus must never land on something invisible.
    node.addEventListener("focusin", enter);
    return stop;
  }, [ref, once, enabled]);

  return inView;
}

function revealVars({
  from = "bottom",
  distance = 24,
  blur = 0,
  scale = 1,
  duration = 0.7,
  delay = 0,
}: RevealOptions) {
  const along = from === "start" ? -distance : from === "end" ? distance : 0;
  const down = from === "top" ? -distance : from === "bottom" ? distance : 0;
  return {
    "--reveal-x": `calc(var(--reveal-direction) * ${along}px)`,
    "--reveal-y": `${down}px`,
    "--reveal-scale": scale,
    "--reveal-filter": blur > 0 ? `blur(${blur}px)` : "none",
    "--reveal-duration": `${duration}s`,
    "--reveal-delay": `${delay}s`,
  } as React.CSSProperties;
}

// Waiting content is hidden only on a screen that runs scripts, so it is there
// on paper, without JavaScript, and in browsers that cannot tell.
const elementClasses = [
  "[--reveal-direction:1] rtl:[--reveal-direction:-1]",
  "[@media_screen_and_(scripting:enabled)]:data-[state=waiting]:opacity-0",
  "data-[state=revealed]:animate-[reveal_var(--reveal-duration)_cubic-bezier(0.22,1,0.36,1)_calc(var(--reveal-delay)+var(--reveal-index,0)*var(--reveal-stagger,0s))_backwards]",
  "motion-reduce:data-[state=revealed]:animate-[reveal-fade_var(--reveal-duration)_ease-out_var(--reveal-delay)_backwards]",
  "print:data-[state=revealed]:animate-none",
];

/** The same rules, one level down. A `Reveal` in a group brings its own. */
const childClasses = [
  "[--reveal-direction:1] rtl:[--reveal-direction:-1]",
  "[@media_screen_and_(scripting:enabled)]:data-[state=waiting]:[&>:not([data-slot=reveal])]:opacity-0",
  "data-[state=revealed]:[&>:not([data-slot=reveal])]:animate-[reveal_var(--reveal-duration)_cubic-bezier(0.22,1,0.36,1)_calc(var(--reveal-delay)+var(--reveal-index,0)*var(--reveal-stagger,0s))_backwards]",
  "motion-reduce:data-[state=revealed]:[&>:not([data-slot=reveal])]:animate-[reveal-fade_var(--reveal-duration)_ease-out_var(--reveal-delay)_backwards]",
  "print:data-[state=revealed]:[&>:not([data-slot=reveal])]:animate-none",
];

/**
 * Content that enters when it scrolls into view.
 *
 * Wraps its children in a `<div>`, or animates the child itself with
 * `asChild`. The content is always in the document and the accessibility
 * tree: it is visible in print and without JavaScript, and reveals itself at
 * once when keyboard focus lands inside it. Under reduced motion it fades in
 * place. It waits for the page to hydrate, so leave the first screen alone.
 */
const Reveal = React.forwardRef<HTMLDivElement, RevealProps>(
  (
    {
      className,
      style,
      from,
      distance,
      blur,
      scale,
      duration,
      delay,
      once = true,
      asChild = false,
      ...props
    },
    ref
  ) => {
    const hostRef = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => hostRef.current as HTMLDivElement);
    const groupInView = React.useContext(RevealGroupContext);
    const inView = useInView(hostRef, once, groupInView === null);
    const Comp = asChild ? Slot : "div";

    return (
      <Comp
        ref={hostRef}
        data-slot="reveal"
        data-state={(groupInView ?? inView) ? "revealed" : "waiting"}
        className={cn(elementClasses, className)}
        style={{ ...revealVars({ from, distance, blur, scale, duration, delay }), ...style }}
        {...props}
      />
    );
  }
);
Reveal.displayName = "Reveal";

/**
 * Reveals its direct children one after another, from a single observer.
 *
 * Any element works as a child, with no wrapper around it, so grids and lists
 * keep their layout: use `asChild` to put the group on a `<ul>`. A `Reveal`
 * inside the group starts with it and keeps its own direction and timing.
 */
const RevealGroup = React.forwardRef<HTMLDivElement, RevealGroupProps>(
  (
    {
      className,
      style,
      from,
      distance,
      blur,
      scale,
      duration,
      delay,
      stagger = 0.08,
      once = true,
      asChild = false,
      ...props
    },
    ref
  ) => {
    const hostRef = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => hostRef.current as HTMLDivElement);
    const inView = useInView(hostRef, once, true);
    const numbered = React.useRef(new WeakSet<Element>());

    // Children are numbered in the DOM, so they need no special props. Ones
    // added later start again from zero instead of joining the end of the line.
    React.useLayoutEffect(() => {
      const fresh = Array.from(hostRef.current?.children ?? []).filter(
        (child) => !numbered.current.has(child)
      );
      fresh.forEach((child, index) => {
        numbered.current.add(child);
        (child as HTMLElement).style.setProperty("--reveal-index", String(index));
      });
    });

    const Comp = asChild ? Slot : "div";

    return (
      <RevealGroupContext.Provider value={inView}>
        <Comp
          ref={hostRef}
          data-slot="reveal-group"
          data-state={inView ? "revealed" : "waiting"}
          className={cn(childClasses, className)}
          style={
            {
              ...revealVars({ from, distance, blur, scale, duration, delay }),
              "--reveal-stagger": `${stagger}s`,
              ...style,
            } as React.CSSProperties
          }
          {...props}
        />
      </RevealGroupContext.Provider>
    );
  }
);
RevealGroup.displayName = "RevealGroup";

export { Reveal, RevealGroup };
