"use client";

import { ArrowLeft01Icon, ArrowRight01Icon, PauseIcon, PlayIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface CardStackProps<T = unknown>
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Data for the cards, drawn by `renderCard`. Or pass the cards as children. */
  items?: readonly T[];
  /** Draws one item. */
  renderCard?: (item: T, index: number) => React.ReactNode;
  /** How many cards are in sight, the top one included. */
  visible?: number;
  /** Put a thrown card back at the bottom of the deck. When false, the deck ends with its last card. */
  loop?: boolean;
  /** Called with the index of the new top card. */
  onChange?: (index: number) => void;
  /** Seconds each card stays on top before the next one comes up by itself. Waits during hover and focus. */
  autoPlay?: number;
  /** Hold the automatic advance. */
  paused?: boolean;
  /** Show previous and next buttons, plus play and pause with `autoPlay`. */
  controls?: boolean;
}

/** Where a card heads: a direction of length 1, and how far it turns on the way, in degrees. */
interface Heading {
  x: number;
  y: number;
  turn: number;
}

/** A card about to leave the top of the deck (`step` 1) or return to it (-1). */
interface Flight {
  card: number;
  step: 1 | -1;
  transform: string;
  opacity: string;
  heading: Heading;
}

interface Drag {
  id: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  /** Turns with the hand when held above the middle, against it when held below. */
  grip: 1 | -1;
  moving: boolean;
  trail: { at: number; x: number; y: number }[];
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

/** Whether the element is on screen, in a tab that is showing. */
function useOnScreen(ref: React.RefObject<Element | null>, enabled: boolean) {
  const [onScreen, setOnScreen] = React.useState(false);
  React.useEffect(() => {
    const node = ref.current;
    if (!node || !enabled) return;
    let intersecting = false;
    const update = () => setOnScreen(intersecting && document.visibilityState === "visible");
    const observer = new IntersectionObserver((entries) => {
      intersecting = entries.at(-1)?.isIntersecting ?? false;
      update();
    });
    observer.observe(node);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [ref, enabled]);
  return onScreen;
}

/** Arrow keys and drags belong to the control when the user is typing or picking a value. */
function isTextEntry(target: EventTarget) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || target.matches("input, textarea, select"))
  );
}

function flightKeyframes(flight: Flight, exit: string, top: number, loop: boolean): Keyframe[] {
  const { transform, opacity } = flight;
  if (flight.step === 1) {
    if (!loop) {
      return [
        { transform, opacity: 1, zIndex: top },
        { transform: exit, opacity: 0, zIndex: top },
      ];
    }
    // Out over the deck, then back under it. The last keyframe leaves out
    // `transform` and `opacity`, so the card lands wherever its styles put it.
    return [
      { transform, opacity: 1, zIndex: top, easing: "cubic-bezier(0.2,0.7,0.4,1)" },
      { transform: exit, zIndex: top, offset: 0.42 },
      { transform: exit, zIndex: 0, offset: 0.42, easing: "cubic-bezier(0.5,0,0.2,1)" },
      { opacity: 1, offset: 0.78 },
      { zIndex: 0 },
    ];
  }
  if (!loop) return [{ transform: exit, opacity: 0, easing: "cubic-bezier(0.22,1,0.36,1)" }, {}];
  return [
    { transform, opacity, zIndex: 0, easing: "cubic-bezier(0.4,0,0.4,1)" },
    { transform: exit, opacity: 1, zIndex: 0, offset: 0.42 },
    { transform: exit, zIndex: top, offset: 0.42, easing: "cubic-bezier(0.22,1,0.36,1)" },
    { zIndex: top },
  ];
}

function CardStackRoot<T>(
  {
    className,
    items,
    renderCard,
    visible = 3,
    loop = true,
    onChange,
    autoPlay = 0,
    paused = false,
    controls = false,
    children,
    onKeyDown,
    onPointerEnter,
    onPointerLeave,
    onFocus,
    onBlur,
    ...props
  }: CardStackProps<T>,
  ref: React.ForwardedRef<HTMLDivElement>
) {
  const cards =
    items && renderCard
      ? items.map((item, index) => renderCard(item, index))
      : React.Children.toArray(children);
  const count = cards.length;

  const deckRef = React.useRef<HTMLDivElement>(null);
  const cardRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const [top, setTop] = React.useState(0);
  const [spoken, setSpoken] = React.useState("");
  const [held, setHeld] = React.useState(false);
  const [stopped, setStopped] = React.useState(false);
  const reduced = usePrefersReducedMotion();
  const onScreen = useOnScreen(deckRef, autoPlay > 0);

  const current = Math.max(0, Math.min(top, count - 1));
  const canGo = (step: 1 | -1) =>
    count > 1 && (loop || (current + step >= 0 && current + step < count));

  const flight = React.useRef<Flight | null>(null);
  const drag = React.useRef<Drag | null>(null);
  const dragged = React.useRef(false);
  const frame = React.useRef(0);

  const go = (step: 1 | -1, options: { heading?: Heading; silent?: boolean } = {}) => {
    const deck = deckRef.current;
    if (!deck || !canGo(step)) return;
    const next = (current + step + count) % count;
    const card = step === 1 ? current : next;
    const node = cardRefs.current[card];
    if (!node) return;

    const styles = getComputedStyle(node);
    const end = styles.direction === "rtl" ? -1 : 1;
    flight.current = {
      card,
      step,
      transform: styles.transform,
      opacity: styles.opacity,
      heading: options.heading ?? { x: end, y: 0, turn: end * 9 },
    };
    // The old top card turns inert: do not let it take the focus with it.
    if (cardRefs.current[current]?.contains(document.activeElement)) {
      deck.focus({ preventScroll: true });
    }
    setTop(next);
    if (!options.silent) setSpoken(`${next + 1} of ${count}`);
    onChange?.(next);
  };

  /** Drop everything the drag wrote, so the cards ease to where their styles put them. */
  const letGo = () => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    drag.current = null;
    const deck = deckRef.current;
    if (!deck) return;
    delete deck.dataset.dragging;
    deck.style.removeProperty("--card-stack-pull");
    for (const node of cardRefs.current) {
      node?.style.removeProperty("--drag-x");
      node?.style.removeProperty("--drag-y");
      node?.style.removeProperty("--drag-turn");
    }
  };

  // Once React has moved every card to its new depth, fly the one that changed ends.
  React.useLayoutEffect(() => {
    const leaving = flight.current;
    const node = leaving && cardRefs.current[leaving.card];
    if (!node) return;
    flight.current = null;
    letGo();
    for (const animation of node.getAnimations()) {
      if (animation.id === "card-stack") animation.cancel();
    }
    if (reduced) {
      const fade = [{ opacity: 1 }, { opacity: 0 }];
      if (leaving.step === -1) fade.reverse();
      node.animate(
        fade.map((keyframe) => ({ ...keyframe, zIndex: count + 1 })),
        { id: "card-stack", duration: 220, easing: "ease-out" }
      );
      return;
    }
    // Just far enough to clear the deck in that direction.
    const { x, y, turn } = leaving.heading;
    const reach = Math.min(
      (node.offsetWidth * 1.06) / Math.max(Math.abs(x), 0.01),
      (node.offsetHeight * 1.12) / Math.max(Math.abs(y), 0.01)
    );
    const exit = `translate(${x * reach}px, ${y * reach}px) rotate(${turn}deg) scale(0.96)`;
    node.animate(flightKeyframes(leaving, exit, count + 1, loop), {
      id: "card-stack",
      duration: loop ? 720 : 480,
      easing: "linear",
    });
  });

  const latest = React.useRef(go);
  React.useEffect(() => {
    latest.current = go;
  });
  const playing = autoPlay > 0 && !paused && !stopped && !reduced;
  const advancing = playing && onScreen && !held && canGo(1);
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new top card starts the wait over
  React.useEffect(() => {
    if (!advancing) return;
    const timer = setTimeout(() => latest.current(1, { silent: true }), autoPlay * 1000);
    return () => clearTimeout(timer);
  }, [advancing, autoPlay, current]);

  React.useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const paintDrag = () => {
    frame.current = 0;
    const deck = deckRef.current;
    const node = cardRefs.current[current];
    const hand = drag.current;
    if (!deck || !node || !hand) return;
    // A card that has nowhere to go gives a little, like an elastic.
    const give = canGo(1) ? 1 : 0.25;
    const x = hand.x * give;
    const y = hand.y * give;
    node.style.setProperty("--drag-x", `${x}px`);
    node.style.setProperty("--drag-y", `${y}px`);
    node.style.setProperty("--drag-turn", `${(x * 0.045 * hand.grip).toFixed(2)}deg`);
    // The cards behind come forward as the top one is pulled away.
    const pull = canGo(1) ? Math.min(1, Math.hypot(x, y) / (node.offsetWidth * 0.6)) : 0;
    deck.style.setProperty("--card-stack-pull", pull.toFixed(3));
  };

  const startDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || drag.current || count < 2 || isTextEntry(event.target)) return;
    const box = event.currentTarget.getBoundingClientRect();
    drag.current = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      x: 0,
      y: 0,
      grip: event.clientY > box.top + box.height / 2 ? -1 : 1,
      moving: false,
      trail: [],
    };
  };

  const moveDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const hand = drag.current;
    if (!hand || hand.id !== event.pointerId) return;
    hand.x = event.clientX - hand.startX;
    hand.y = event.clientY - hand.startY;
    if (!hand.moving) {
      // A few pixels of slack keep clicks on links and buttons clicks.
      if (Math.hypot(hand.x, hand.y) < 6) return;
      hand.moving = true;
      dragged.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      if (deckRef.current) deckRef.current.dataset.dragging = "";
    }
    hand.trail.push({ at: event.timeStamp, x: hand.x, y: hand.y });
    if (hand.trail.length > 12) hand.trail.shift();
    if (!frame.current) frame.current = requestAnimationFrame(paintDrag);
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const hand = drag.current;
    if (!hand || hand.id !== event.pointerId) return;
    // The click that follows a drag arrives right after this event, or never.
    setTimeout(() => {
      dragged.current = false;
    });
    if (!hand.moving || event.type === "pointercancel" || !canGo(1)) return letGo();

    // Where the hand was going, not only where it stopped: a quick flick counts.
    const recent = hand.trail.filter((point) => event.timeStamp - point.at < 90);
    const first = recent[0];
    const seconds = first ? Math.max(event.timeStamp - first.at, 8) / 1000 : 1;
    const x = hand.x + (first ? ((hand.x - first.x) / seconds) * 0.18 : 0);
    const y = hand.y + (first ? ((hand.y - first.y) / seconds) * 0.18 : 0);
    const distance = Math.hypot(x, y);
    const far = Math.min(130, event.currentTarget.offsetWidth * 0.32);
    if (distance < far || hand.x * x + hand.y * y < 0) return letGo();

    if (frame.current) {
      cancelAnimationFrame(frame.current);
      paintDrag();
    }
    const heading = { x: x / distance, y: y / distance, turn: (x / distance) * 14 * hand.grip };
    go(1, { heading });
  };

  const pauseWhile = (state: boolean) => {
    if (autoPlay > 0) setHeld(state);
  };

  const seen = Math.max(1, Math.min(visible, count));

  return (
    <div
      ref={ref}
      role="region"
      aria-roledescription="carousel"
      data-slot="card-stack"
      className={cn("w-full", className)}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
        if (isTextEntry(event.target)) return;
        const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
        if (event.key === (rtl ? "ArrowLeft" : "ArrowRight")) go(1);
        else if (event.key === (rtl ? "ArrowRight" : "ArrowLeft")) go(-1);
        else return;
        event.preventDefault();
      }}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (event.pointerType !== "touch") pauseWhile(true);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        pauseWhile(false);
      }}
      onFocus={(event) => {
        onFocus?.(event);
        if (event.target.matches(":focus-visible")) pauseWhile(true);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        if (!event.currentTarget.contains(event.relatedTarget)) pauseWhile(false);
      }}
      {...props}
    >
      <div
        ref={deckRef}
        data-slot="card-stack-deck"
        tabIndex={count > 1 ? 0 : undefined}
        className={cn(
          "group/deck relative isolate grid select-none rounded-xl [--card-stack-peek:14px]",
          "touch-pan-y touch-pinch-zoom pb-[calc(var(--card-stack-seen)*var(--card-stack-peek))]",
          "outline-2 outline-transparent outline-offset-6 focus-visible:outline-ring/60"
        )}
        style={{ "--card-stack-seen": seen - 1 } as React.CSSProperties}
        onClickCapture={(event) => {
          // Letting go of a card over a link is not a click.
          if (!dragged.current) return;
          event.preventDefault();
          event.stopPropagation();
        }}
        onDragStart={(event) => event.preventDefault()}
      >
        {cards.map((card, index) => {
          const offset = index - current;
          const depth = loop ? (offset + count) % count : offset;
          const isTop = depth === 0;
          return (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: a card is identified by its place in the deck
              key={index}
              ref={(node) => {
                cardRefs.current[index] = node;
              }}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${count}`}
              inert={!isTop}
              data-slot="card-stack-card"
              data-top={isTop ? "" : undefined}
              className={cn(
                "grid min-w-0 [grid-area:1/1]",
                // How far down the pile it lies. The top card never goes below zero.
                "[--sunk:max(0,var(--depth)-var(--card-stack-pull,0))]",
                "transform-[translate(var(--drag-x,0px),calc(var(--drag-y,0px)+var(--sunk)*(var(--card-stack-peek)+2.5%)))_rotate(var(--drag-turn,0deg))_scale(calc(1-var(--sunk)*0.05))]",
                "[--shade:0.035] not-data-top:[filter:brightness(calc(1-var(--sunk)*var(--shade)))] dark:[--shade:0.12]",
                "transition-[transform,opacity,filter] duration-500 ease-[linear(0,0.077,0.243,0.431,0.604,0.745,0.852,0.926,0.973,1.001,1.015,1.02,1.019,1.017,1.013,1.009,1.006,1.004,1)] motion-reduce:transition-none",
                "group-data-dragging/deck:transition-none",
                isTop && count > 1 && "cursor-grab group-data-dragging/deck:cursor-grabbing",
                (depth < 0 || depth >= seen) && "opacity-0"
              )}
              style={
                {
                  "--depth": Math.min(Math.max(depth, 0), seen),
                  zIndex: depth < 0 ? 0 : count - depth,
                } as React.CSSProperties
              }
              onPointerDown={isTop ? startDrag : undefined}
              onPointerMove={isTop ? moveDrag : undefined}
              onPointerUp={isTop ? endDrag : undefined}
              onPointerCancel={isTop ? endDrag : undefined}
            >
              {card}
            </div>
          );
        })}
      </div>
      {controls ? (
        <div
          data-slot="card-stack-controls"
          className="mt-6 flex items-center justify-center gap-2"
        >
          <Button
            variant="outline"
            size="icon"
            aria-label="Previous card"
            aria-disabled={canGo(-1) ? undefined : true}
            className="rounded-full aria-disabled:opacity-50"
            onClick={() => go(-1)}
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} className="rtl:rotate-180" />
          </Button>
          <span aria-hidden="true" className="min-w-14 text-center text-muted-foreground text-sm">
            <span className="text-foreground tabular-nums">{current + 1}</span>
            {" / "}
            <span className="tabular-nums">{count}</span>
          </span>
          {autoPlay > 0 && !paused && !reduced ? (
            <Button
              variant="ghost"
              size="icon"
              aria-label={playing ? "Pause" : "Play"}
              className="rounded-full"
              onClick={() => setStopped((value) => !value)}
            >
              <HugeiconsIcon icon={playing ? PauseIcon : PlayIcon} strokeWidth={2} />
            </Button>
          ) : null}
          <Button
            variant="outline"
            size="icon"
            aria-label="Next card"
            aria-disabled={canGo(1) ? undefined : true}
            className="rounded-full aria-disabled:opacity-50"
            onClick={() => go(1)}
          >
            <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} className="rtl:rotate-180" />
          </Button>
        </div>
      ) : null}
      <span role="status" className="sr-only">
        {spoken}
      </span>
    </div>
  );
}

/**
 * A deck of cards to throw through, one at a time.
 *
 * Drag the top card and let go, or flick it: it flies off the way it was
 * thrown and returns at the bottom of the deck. The arrow keys and the
 * optional buttons do the same. Every card is stretched to the height of the
 * tallest, and draws its own surface: pass `Card`s or any element.
 *
 * Follows the carousel pattern: give it an `aria-label`. Each card is a group
 * named by its position, cards under the top one are inert, and moving
 * through the deck announces the new position. `autoPlay` waits during hover
 * and keyboard focus, off screen, and in hidden tabs, and stays off under
 * reduced motion, where cards cross-fade instead of flying; pair it with
 * `controls` or `paused` so people can stop it.
 */
const CardStack = React.forwardRef(CardStackRoot) as (<T>(
  props: CardStackProps<T> & React.RefAttributes<HTMLDivElement>
) => React.ReactNode) & { displayName?: string };
CardStack.displayName = "CardStack";

export { CardStack };
