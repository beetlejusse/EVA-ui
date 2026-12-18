import * as React from "react";

import { cn } from "@/lib/utils";

export interface ScrollTextProps extends React.HTMLAttributes<HTMLElement> {
  /** Text, optionally with inline elements such as `<strong>`, `<em>` or links. */
  children: React.ReactNode;
  /** Element to render. */
  as?: "p" | "div" | "blockquote" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  /** Opacity of the words that have not been reached yet. */
  dim?: number;
  /**
   * When the first word starts and the last one is done, as shares of the
   * trip through the viewport: 0 is the top edge coming in at the bottom, 1 is
   * the bottom edge leaving at the top.
   */
  range?: readonly [start: number, end: number];
}

/** How many words are on their way from dim to full at any moment. */
const SOFTNESS = 4;

function countWords(node: React.ReactNode): number {
  let count = 0;
  for (const child of React.Children.toArray(node)) {
    if (typeof child === "string" || typeof child === "number") {
      count += String(child).split(/\s+/).filter(Boolean).length;
    } else if (React.isValidElement<{ children?: React.ReactNode }>(child)) {
      count += countWords(child.props.children);
    }
  }
  return count;
}

/** Rounded, so the server and every browser print the same number. */
const percent = (share: number) => `${Number((share * 100).toFixed(2))}%`;

/**
 * A paragraph that lights up word by word as it scrolls through the viewport,
 * at the reader's own pace and in both directions.
 *
 * Pure CSS: the paragraph is a named view timeline and each word fades over
 * its own stretch of it, so there are no scroll listeners and it works in
 * server components. It follows the nearest scrolling ancestor, whether that
 * is the page or a panel.
 *
 * Words stay ordinary text with their links and emphasis, read, selected and
 * wrapped as usual. Where scroll-driven animation is not supported, and under
 * reduced motion, the whole paragraph is simply at full strength.
 */
const ScrollText = React.forwardRef<HTMLElement, ScrollTextProps>(
  (
    { as: Comp = "p", className, style, children, dim = 0.2, range = [0.15, 0.55], ...props },
    ref
  ) => {
    const [start, end] = range;
    const count = countWords(children);
    // Words overlap, so the light moves as a soft front instead of in steps.
    const step = (end - start) / (count + SOFTNESS - 1);

    let index = 0;
    const word = (text: string, key: string) => {
      const from = start + step * index++;
      return (
        <span
          key={key}
          className="supports-[animation-timeline:view()]:animate-[scroll-text_1ms_linear_both] motion-reduce:animate-none"
          style={{
            animationTimeline: "--scroll-text",
            animationRange: `cover ${percent(from)} cover ${percent(from + step * SOFTNESS)}`,
          }}
        >
          {text}
        </span>
      );
    };

    const split = (node: React.ReactNode): React.ReactNode =>
      React.Children.map(node, (child, childIndex) => {
        if (typeof child === "string" || typeof child === "number") {
          // A word takes the space after it along, or the underline of a link
          // would show through between dim words.
          const parts = String(child).match(/\S+\s*|\s+/g) ?? [];
          return parts.map((part, partIndex) =>
            /\S/.test(part) ? word(part, `${childIndex}-${partIndex}`) : part
          );
        }
        if (React.isValidElement<{ children?: React.ReactNode }>(child) && child.props.children) {
          return React.cloneElement(child, undefined, split(child.props.children));
        }
        return child;
      });

    return (
      <Comp
        ref={ref as React.Ref<never>}
        data-slot="scroll-text"
        className={cn(className)}
        style={
          {
            viewTimelineName: "--scroll-text",
            "--scroll-text-dim": dim,
            ...style,
          } as React.CSSProperties
        }
        {...props}
      >
        {split(children)}
      </Comp>
    );
  }
);
ScrollText.displayName = "ScrollText";

export { ScrollText };
