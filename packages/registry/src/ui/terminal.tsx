"use client";

import * as React from "react";

import { CopyButton } from "@/components/ui/copy-button";
import { cn } from "@/lib/utils";

/** Seconds before the first keystroke of a command. */
const THINK = 0.5;
/** Seconds between the last keystroke and the first line of output. */
const RUN = 0.35;
/** Seconds between the lines of one output. */
const LINE = 0.07;
/** Seconds the finished session stays before it loops, and then takes to clear. */
const HOLD = 3.5;
const CLEAR = 0.3;

interface TerminalContextValue {
  /** The step being played. Earlier ones are finished, later ones are waiting. */
  cursor: number;
  playing: boolean;
  paused: boolean;
  speed: number;
  prompt: string;
  advance: (step: number) => void;
}

const TerminalContext = React.createContext<TerminalContextValue | null>(null);
const StepContext = React.createContext(0);

function useStep(part: string) {
  const terminal = React.useContext(TerminalContext);
  const step = React.useContext(StepContext);
  if (!terminal) throw new Error(`${part} must be used inside Terminal`);
  const { cursor } = terminal;
  const status = step < cursor ? "done" : step === cursor ? "active" : "waiting";
  return { ...terminal, step, status } as const;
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

/** True while the element is in view and its tab is the one on screen. */
function useOnStage(ref: React.RefObject<Element | null>) {
  const [onStage, setOnStage] = React.useState(false);
  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;
    let inView = false;
    const update = () => setOnStage(inView && !document.hidden);
    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries.at(-1)?.isIntersecting ?? false;
        update();
      },
      // A share of the element, not of the viewport: at the very end of a page
      // it could never scroll past a line drawn above the bottom edge.
      { threshold: 0.25 }
    );
    observer.observe(node);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [ref]);
  return onStage;
}

/** Children as a flat list: fragments opened, text between elements dropped. */
function flatten(children: React.ReactNode): React.ReactElement[] {
  return React.Children.toArray(children).flatMap((child) => {
    if (!React.isValidElement<{ children?: React.ReactNode }>(child)) return [];
    return child.type === React.Fragment ? flatten(child.props.children) : [child];
  });
}

/**
 * Text that has its place but is not there yet. Without scripting, and under
 * reduced motion before the script has run, it simply shows.
 */
const unseen = "opacity-0 noscript:opacity-100 motion-reduce:opacity-100";

/** A block cursor that takes no room, so the text around it never shifts. */
function Caret({ blink = false }: { blink?: boolean }) {
  return (
    <span aria-hidden="true" data-slot="terminal-caret" className="relative">
      <span
        className={cn(
          "absolute start-px top-[0.05em] h-[1.2em] w-[0.55em] rounded-[1px] bg-primary",
          // Six blinks, then it rests: nothing here moves forever.
          blink && "motion-safe:animate-[terminal-caret_1.1s_step-end_6]"
        )}
      />
    </span>
  );
}

export interface TerminalProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title" | "onCopy"> {
  /** Text in the title bar. Also names the terminal. */
  title?: string;
  /** Characters typed per second. */
  speed?: number;
  /** Start over after the last line. Offer `paused` along with it. */
  loop?: boolean;
  /** Hold the session where it is. */
  paused?: boolean;
  /** Add a button that copies the commands, and only the commands. */
  copy?: boolean;
  /** Printed before each command. */
  prompt?: string;
}

/**
 * A terminal window that plays a session: commands type themselves, and their
 * output follows line by line.
 *
 * Put `TerminalCommand` and `TerminalOutput` inside, in order. The session
 * starts when it scrolls into view and waits while it is off screen. All of
 * it is laid out from the start, so the window never grows, and screen
 * readers get the full transcript at once. Reduced motion shows the finished
 * session.
 *
 * It follows the theme; add the `dark` class to keep it dark on a light page.
 */
const Terminal = React.forwardRef<HTMLDivElement, TerminalProps>(
  (
    {
      className,
      children,
      title = "Terminal",
      speed = 28,
      loop = false,
      paused = false,
      copy = false,
      prompt = "$",
      ...props
    },
    ref
  ) => {
    const rootRef = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);
    const reduced = usePrefersReducedMotion();
    const playing = useOnStage(rootRef) && !paused && !reduced;

    const steps = flatten(children);
    const count = steps.length;
    const [played, setPlayed] = React.useState(0);
    const [round, setRound] = React.useState(0);
    const [clearing, setClearing] = React.useState(false);
    const cursor = reduced ? count : played;
    const finished = cursor >= count;

    const advance = React.useCallback(
      (step: number) => setPlayed((current) => (current === step ? current + 1 : current)),
      []
    );

    React.useEffect(() => {
      if (!loop || !playing || !finished) return;
      const timer = setTimeout(
        () => {
          if (clearing) {
            setPlayed(0);
            setRound((value) => value + 1);
          }
          setClearing(!clearing);
        },
        (clearing ? CLEAR : HOLD) * 1000
      );
      return () => clearTimeout(timer);
    }, [loop, playing, finished, clearing]);

    const context = React.useMemo(
      () => ({ cursor, playing, paused, speed, prompt, advance }),
      [cursor, playing, paused, speed, prompt, advance]
    );

    const commands = () =>
      Array.from(
        rootRef.current?.querySelectorAll<HTMLElement>("[data-command]") ?? [],
        (node) => node.dataset.command
      ).join("\n");

    return (
      <div
        ref={rootRef}
        role="group"
        aria-label={title}
        data-slot="terminal"
        data-state={finished ? "finished" : "playing"}
        className={cn(
          "w-full min-w-0 overflow-hidden rounded-xl border bg-card text-card-foreground shadow-lg",
          className
        )}
        {...props}
      >
        <div
          data-slot="terminal-header"
          className="grid h-10 grid-cols-[1fr_auto_1fr] items-center gap-3 border-b ps-4 pe-1.5"
        >
          <span aria-hidden="true" className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-muted-foreground/25" />
            <span className="size-2.5 rounded-full bg-muted-foreground/25" />
            <span className="size-2.5 rounded-full bg-muted-foreground/25" />
          </span>
          <span aria-hidden="true" className="truncate font-medium text-muted-foreground text-xs">
            {title}
          </span>
          {copy ? (
            <span className="justify-self-end">
              <CopyButton
                value={commands}
                label="Copy the commands"
                className="size-7 text-muted-foreground"
              />
            </span>
          ) : null}
        </div>
        <div
          // Commands read left to right in every language.
          dir="ltr"
          data-slot="terminal-body"
          className={cn(
            "break-words p-4 font-mono text-[0.8125rem] leading-6 transition-opacity duration-300 sm:p-5",
            clearing && "opacity-0"
          )}
        >
          <TerminalContext.Provider value={context}>
            {/* A new round mounts new lines, so each starts from nothing. */}
            <React.Fragment key={round}>
              {steps.map((child, step) => (
                <StepContext.Provider key={child.key} value={step}>
                  {child}
                </StepContext.Provider>
              ))}
            </React.Fragment>
          </TerminalContext.Provider>
          <div aria-hidden="true" className={cn("whitespace-pre", !finished && unseen)}>
            <span className="text-primary">{prompt}</span> {finished ? <Caret blink /> : null}
          </div>
        </div>
      </div>
    );
  }
);
Terminal.displayName = "Terminal";

export interface TerminalCommandProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** The command, as plain text. */
  children: string | string[];
  /** Printed before this command, in place of the prompt of the terminal. */
  prompt?: string;
}

/** A command that types itself when its turn comes. */
const TerminalCommand = React.forwardRef<HTMLDivElement, TerminalCommandProps>(
  ({ className, children, prompt: ownPrompt, ...props }, ref) => {
    const { step, status, playing, speed, prompt, advance } = useStep("TerminalCommand");
    const text = Array.isArray(children) ? children.join("") : children;
    const letters = Array.from(text);
    const [typed, setTyped] = React.useState(0);
    const shown = status === "done" ? letters.length : typed;

    const next = letters[typed];
    React.useEffect(() => {
      if (status !== "active" || !playing) return;
      // Hands are uneven: every key takes a little more or less time, and the
      // start of a new word takes longer. A fixed pattern, not a random one.
      const rhythm = (0.7 + ((typed * 7) % 5) * 0.15) * (next === " " ? 1.8 : 1);
      const wait = next === undefined ? RUN : typed === 0 ? THINK : rhythm / speed;
      const timer = setTimeout(() => {
        if (next === undefined) advance(step);
        else setTyped(typed + 1);
      }, wait * 1000);
      return () => clearTimeout(timer);
    }, [status, playing, typed, next, speed, step, advance]);

    return (
      <div
        ref={ref}
        data-slot="terminal-command"
        data-state={status}
        data-command={text}
        className={cn("whitespace-pre-wrap", className)}
        {...props}
      >
        <span className="sr-only">{text}</span>
        <span aria-hidden="true" className={cn(status === "waiting" && unseen)}>
          <span className="select-none text-primary">{ownPrompt ?? prompt}</span>{" "}
          <span>{letters.slice(0, shown).join("")}</span>
          {status === "active" ? <Caret /> : null}
          {/* The rest holds its place, so lines wrap where they will end up. */}
          <span className={unseen}>{letters.slice(shown).join("")}</span>
        </span>
      </div>
    );
  }
);
TerminalCommand.displayName = "TerminalCommand";

export interface TerminalOutputProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Text or elements. A string with line breaks appears line by line. */
  children: React.ReactNode;
  /** Seconds before it appears. Use more where the program would be working. */
  delay?: number;
}

/** What a command prints. Muted; color it through `className`. */
const TerminalOutput = React.forwardRef<HTMLDivElement, TerminalOutputProps>(
  ({ className, children, delay = 0.12, ...props }, ref) => {
    const { step, status, playing, advance } = useStep("TerminalOutput");
    const lines = typeof children === "string" ? children.split("\n") : [children];
    const [printing, setPrinting] = React.useState(false);
    const last = lines.length - 1;

    React.useEffect(() => {
      if (status !== "active" || !playing) return;
      const timer = setTimeout(
        () => {
          if (printing || last === 0) advance(step);
          else setPrinting(true);
        },
        (printing ? last * LINE : delay) * 1000
      );
      return () => clearTimeout(timer);
    }, [status, playing, printing, last, delay, step, advance]);

    const visible = printing || status === "done";
    return (
      <div
        ref={ref}
        data-slot="terminal-output"
        data-state={status}
        className={cn("whitespace-pre-wrap text-muted-foreground", className)}
        {...props}
      >
        {lines.map((line, i) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: printed lines never reorder
            key={i}
            className={cn("min-h-6 transition-opacity duration-100", !visible && unseen)}
            style={{ transitionDelay: visible && last > 0 ? `${i * LINE}s` : undefined }}
          >
            {line}
          </div>
        ))}
      </div>
    );
  }
);
TerminalOutput.displayName = "TerminalOutput";

export { Terminal, TerminalCommand, TerminalOutput };
