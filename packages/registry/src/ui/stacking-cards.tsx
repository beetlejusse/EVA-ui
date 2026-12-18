import * as React from "react";

import { cn } from "@/lib/utils";

export interface StackingCardsProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Where the first card sticks, in pixels from the top of the scroll area. Clear a fixed header with it. */
  top?: number;
  /** How much of each card stays in sight above the next one, in pixels. */
  peek?: number;
  /** How much a card shrinks for every card on top of it. 0 keeps them all the same size. */
  scale?: number;
  /** Space between the cards before they stack, in pixels. */
  gap?: number;
}

export type StackingCardProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * Full-width cards that stick and pile up as the page scrolls, each shrinking
 * and dimming a little under the next.
 *
 * Pure CSS: sticky positioning does the stacking, a view timeline does the
 * shrinking, and the page keeps its native scrolling. It needs no setup in
 * the scroll container, but every element between the two must leave
 * `overflow` alone, as with any sticky element. Keep the cards shorter than
 * the viewport and give them an opaque background.
 *
 * Without support for view timelines, and under reduced motion, the cards
 * stack at full size. A card that receives keyboard focus comes to the front.
 */
const StackingCards = React.forwardRef<HTMLDivElement, StackingCardsProps>(
  ({ className, style, children, top = 24, peek = 14, scale = 0.04, gap = 24, ...props }, ref) => {
    const cards = React.Children.toArray(children);
    return (
      <div
        ref={ref}
        data-slot="stacking-cards"
        className={cn("relative flex flex-col", className)}
        style={
          {
            viewTimelineName: "--stacking-cards",
            "--stacking-top": `${top}px`,
            "--stacking-peek": `${peek}px`,
            "--stacking-scale": scale,
            "--stacking-gap": `${gap}px`,
            "--stacking-count": cards.length,
            ...style,
          } as React.CSSProperties
        }
        {...props}
      >
        {cards.map((card, index) =>
          React.isValidElement<{ style?: React.CSSProperties }>(card)
            ? React.cloneElement(card, {
                style: { "--stacking-index": index, ...card.props.style } as React.CSSProperties,
              })
            : card
        )}
      </div>
    );
  }
);
StackingCards.displayName = "StackingCards";

/**
 * One card of a `StackingCards`. A plain surface: put any layout inside, and
 * set its height with a class or let the content decide.
 */
const StackingCard = React.forwardRef<HTMLDivElement, StackingCardProps>(
  ({ className, style, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="stacking-card"
      className={cn(
        "sticky top-[calc(var(--stacking-top)+var(--stacking-index)*var(--stacking-peek))] shrink-0 origin-top rounded-2xl border bg-card text-card-foreground has-focus-visible:z-10",
        // How many cards are still to come on top of this one.
        "[--stacking-left:calc(var(--stacking-count)-var(--stacking-index)-1)]",
        // The bottom margin makes the whole pile leave together, instead of one
        // card at a time. The top margin of the next card takes it back, so the
        // space between two cards is always `gap`.
        "mb-[calc(var(--stacking-left)*var(--stacking-peek))] not-first:mt-[calc(var(--stacking-gap)-(var(--stacking-left)+1)*var(--stacking-peek))]",
        "[--stacking-shade:0.025] dark:[--stacking-shade:0.09]",
        "supports-[animation-timeline:view()]:animate-[stacking-cards_linear_both] motion-reduce:animate-none",
        className
      )}
      style={
        {
          // From the moment this card sticks until the last one has arrived.
          animationTimeline: "--stacking-cards",
          animationRange:
            "exit-crossing calc(var(--stacking-index) / var(--stacking-count) * 100%) exit-crossing calc((1 - 1 / var(--stacking-count)) * 100%)",
          ...style,
        } as React.CSSProperties
      }
      {...props}
    />
  )
);
StackingCard.displayName = "StackingCard";

export { StackingCard, StackingCards };
