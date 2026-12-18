import * as React from "react";

import { cn } from "@/lib/utils";

export interface CircularTextProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** The text on the ring. End it with a separator, such as a middle dot. */
  text: string;
  /** How many times the text goes around. Assistive tech still reads it once. */
  repeat?: number;
  /** Diameter in pixels. */
  size?: number;
  /** Seconds for one turn. */
  duration?: number;
  /** Turn counterclockwise. */
  reverse?: boolean;
  /** Stop where it is. */
  paused?: boolean;
  /** Stop while the pointer is over it, or while focus is inside it. */
  pauseOnHover?: boolean;
  /** What sits still in the middle: an icon, a number, a short word. */
  children?: React.ReactNode;
}

/** Rounded, so the server and every browser print the same number. */
const round = (value: number) => Number(value.toFixed(2));

/**
 * Text set around a circle and turning slowly, with a still center.
 *
 * The text is fitted to the circumference, so its end meets its start without a
 * gap or an overlap. The type size follows from the length of the text; a
 * `text-*` class on the component overrides it, and the spacing adapts. Padding
 * and a background turn it into a seal. Pure SVG and CSS, so it works in server
 * components.
 *
 * The ring is exposed as an image named by `text`, which also names a link or
 * button around it. It turns for as long as it is on the page: use
 * `pauseOnHover`, or `paused` with a control of your own, when it sits next to
 * something to read. Reduced motion keeps it still.
 */
const CircularText = React.forwardRef<HTMLSpanElement, CircularTextProps>(
  (
    {
      className,
      style,
      text,
      repeat = 1,
      size = 140,
      duration = 16,
      reverse = false,
      paused = false,
      pauseOnHover = false,
      children,
      ...props
    },
    ref
  ) => {
    const pathId = React.useId();

    // The closing space separates the end from the start. SVG drops ordinary
    // spaces at the end of a text, so they all become no-break ones.
    const turns = Math.max(1, Math.round(repeat));
    const ring = `${text.trim()} `.repeat(turns).replaceAll(" ", "\u00a0");

    // Letters stand outward from their baseline by about 0.8em, and one takes
    // about 0.72em of it. Solved for the type size that fills the circle.
    const fitted = (Math.PI * size) / (Array.from(ring).length * 0.72 + Math.PI * 1.6);
    const fontSize = round(Math.min(fitted, size * 0.13));
    const radius = round(size / 2 - fontSize * 0.8);
    const center = size / 2;

    return (
      <span
        ref={ref}
        data-slot="circular-text"
        className={cn(
          "group/circular-text inline-grid shrink-0 grid-cols-[100%] grid-rows-[100%] place-items-center text-(length:--circular-text-size)",
          className
        )}
        style={
          {
            "--circular-text-size": `${fontSize}px`,
            "--circular-text-duration": `${duration}s`,
            width: size,
            height: size,
            ...style,
          } as React.CSSProperties
        }
        {...props}
      >
        <svg
          role="img"
          aria-label={text.trim()}
          viewBox={`0 0 ${size} ${size}`}
          className={cn(
            "pointer-events-none col-start-1 row-start-1 size-full select-none overflow-visible fill-current [direction:ltr]",
            "animate-[spin_var(--circular-text-duration)_linear_infinite] motion-reduce:animate-none",
            reverse && "[animation-direction:reverse]",
            pauseOnHover &&
              "group-focus-within/circular-text:[animation-play-state:paused] group-hover/circular-text:[animation-play-state:paused]",
            paused && "[animation-play-state:paused]"
          )}
        >
          <path
            id={pathId}
            fill="none"
            d={`M${center} ${center - radius}a${radius} ${radius} 0 0 1 0 ${radius * 2}a${radius} ${radius} 0 0 1 0 ${-radius * 2}`}
          />
          <text>
            <textPath
              href={`#${pathId}`}
              textLength={round(2 * Math.PI * radius)}
              lengthAdjust="spacing"
            >
              {/* Fitting spaces out every character but the last. A last one without any
                  width makes sure that the closing space gets its share too. */}
              {`${ring}\u200b`}
            </textPath>
          </text>
        </svg>
        {children ? <span className="col-start-1 row-start-1">{children}</span> : null}
      </span>
    );
  }
);
CircularText.displayName = "CircularText";

export { CircularText };
