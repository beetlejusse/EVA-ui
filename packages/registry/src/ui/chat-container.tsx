"use client";

import { ArrowDown02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** How fast the view catches up with new content: the share of the distance per second. */
const CATCH_UP = 12;
/** Scrolling down to within this many pixels of the end counts as being back. */
const NEAR = 24;
/** Further than this from the end, the jump button appears. */
const AWAY = 48;

interface ChatContainerContextValue {
  /** The newest content is out of sight, because the reader scrolled up. */
  away: boolean;
  /** Go to the newest content and follow it again. */
  scrollToEnd: () => void;
  viewportRef: React.RefObject<HTMLDivElement | null>;
  /** Ref callback for the element that grows; `ChatContainerContent` attaches it. */
  contentRef: (node: HTMLElement | null) => void;
}

const ChatContainerContext = React.createContext<ChatContainerContextValue | null>(null);

/**
 * Read whether the reader is `away` from the newest content, and get
 * `scrollToEnd()`, to build your own controls inside a `ChatContainer`.
 */
function useChatContainer() {
  const context = React.useContext(ChatContainerContext);
  if (!context) {
    throw new Error("useChatContainer must be used within a <ChatContainer />");
  }
  return context;
}

/**
 * Keep the end of `content` in view for as long as the reader stays there.
 *
 * The scroll position is the only input: moving up stops the following on the
 * spot, coming back to the end resumes it, whether by wheel, touch, keyboard,
 * scrollbar, or script. New lines glide in instead of jumping, unless the
 * reader prefers reduced motion.
 */
function useFollowEnd(
  viewportRef: React.RefObject<HTMLDivElement | null>,
  content: HTMLElement | null
) {
  const [away, setAway] = React.useState(false);
  const jump = React.useRef<() => void>(() => undefined);

  React.useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || !content) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const measureEnd = () => Math.max(0, viewport.scrollHeight - viewport.clientHeight);

    let following = true;
    // What the last write or scroll event left behind.
    let top = 0;
    let end = 0;
    let height = viewport.clientHeight;
    // The glide: the running frame, its last time, and a sub-pixel position.
    let frame = 0;
    let time = 0;
    let position = 0;

    const write = (next: number) => {
      viewport.scrollTo({ top: next, behavior: "instant" });
      top = viewport.scrollTop;
    };

    const halt = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const glide = (now: number) => {
      const dt = time === 0 ? 1 / 60 : Math.min((now - time) / 1000, 0.1);
      time = now;
      end = measureEnd();
      position = Math.max(position, viewport.scrollTop);
      position += (end - position) * (1 - Math.exp(-dt * CATCH_UP));
      const arrived = end - position < 0.5;
      write(arrived ? end : position);
      frame = arrived ? 0 : requestAnimationFrame(glide);
    };

    const follow = (instant: boolean) => {
      end = measureEnd();
      if (instant || reduced.matches) {
        halt();
        write(end);
      } else if (frame === 0 && end - viewport.scrollTop > 0.5) {
        // However far it is, the glide covers one screen at most.
        position = end - viewport.clientHeight;
        time = 0;
        frame = requestAnimationFrame(glide);
      }
    };

    const onScroll = () => {
      const nextEnd = measureEnd();
      // Safari scrolls past the end and bounces back, which is not scrolling up.
      const nextTop = Math.min(viewport.scrollTop, nextEnd);
      const distance = nextEnd - nextTop;
      if (nextTop < top - 1 && nextEnd >= end) {
        following = false;
        halt();
      } else if (distance <= 1 || (nextTop > top && distance <= NEAR)) {
        following = true;
      }
      top = nextTop;
      end = nextEnd;
      setAway(!following && distance > AWAY);
    };

    const observer = new ResizeObserver(() => {
      const resized = viewport.clientHeight !== height;
      height = viewport.clientHeight;
      // When the view itself changes size, such as above a growing composer,
      // the end has to stay put from one frame to the next.
      if (following) follow(resized);
      else setAway(measureEnd() - viewport.scrollTop > AWAY);
    });

    jump.current = () => {
      following = true;
      setAway(false);
      follow(false);
    };

    follow(true);
    observer.observe(viewport);
    observer.observe(content);
    viewport.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      halt();
      observer.disconnect();
      viewport.removeEventListener("scroll", onScroll);
    };
  }, [viewportRef, content]);

  const scrollToEnd = React.useCallback(() => jump.current(), []);
  return { away, scrollToEnd };
}

/** The finished reply as plain text, set once when `streaming` ends. */
function useReplyAnnouncement(content: HTMLElement | null, streaming: boolean) {
  const [reply, setReply] = React.useState("");
  const wasStreaming = React.useRef(streaming);

  React.useEffect(() => {
    if (streaming === wasStreaming.current) return;
    wasStreaming.current = streaming;
    const messages = content?.querySelectorAll<HTMLElement>('[data-slot="chat-message-content"]');
    const last = messages?.[messages.length - 1] ?? content?.lastElementChild;
    setReply(!streaming && last instanceof HTMLElement ? last.innerText : "");
  }, [content, streaming]);

  return reply;
}

export interface ChatContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * A reply is being written. Screen readers would otherwise announce every
   * fragment; with this set, the reply is announced once, when it is complete.
   */
  streaming?: boolean;
}

/**
 * The scrolling part of a chat. It opens at the newest message and follows
 * new content while the reader is at the end. Scrolling up stops it at once,
 * and returning to the end resumes it.
 *
 * Give it a height, or `min-h-0 flex-1` inside a flex column. The element is
 * a `log` named "Conversation" that can be scrolled from the keyboard, and
 * the `ref` points at it. Scrolling it to the end from your own code resumes
 * the following too.
 */
const ChatContainer = React.forwardRef<HTMLDivElement, ChatContainerProps>(
  ({ className, children, streaming = false, ...props }, ref) => {
    const viewportRef = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => viewportRef.current as HTMLDivElement);
    const [content, setContent] = React.useState<HTMLElement | null>(null);
    const { away, scrollToEnd } = useFollowEnd(viewportRef, content);
    const reply = useReplyAnnouncement(content, streaming);

    const context = React.useMemo(
      () => ({ away, scrollToEnd, viewportRef, contentRef: setContent }),
      [away, scrollToEnd]
    );

    return (
      <ChatContainerContext.Provider value={context}>
        <div
          ref={viewportRef}
          role="log"
          aria-label="Conversation"
          aria-live={streaming ? "off" : "polite"}
          aria-busy={streaming}
          // biome-ignore lint/a11y/noNoninteractiveTabindex: a scroll area without controls inside is only reachable this way
          tabIndex={0}
          data-slot="chat-container"
          className={cn(
            "focus-visible:-outline-offset-2 relative overflow-y-auto overscroll-contain outline-none focus-visible:outline-2 focus-visible:outline-ring/50",
            className
          )}
          {...props}
        >
          <p role="status" className="sr-only top-0">
            {reply}
          </p>
          {children}
        </div>
      </ChatContainerContext.Provider>
    );
  }
);
ChatContainer.displayName = "ChatContainer";

/** The column of messages. Its height is what the container follows. */
const ChatContainerContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const { contentRef } = useChatContainer();
    const setRefs = React.useCallback(
      (node: HTMLDivElement | null) => {
        contentRef(node);
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [contentRef, ref]
    );
    return (
      <div
        ref={setRefs}
        data-slot="chat-container-content"
        className={cn("flex flex-col gap-6 p-4", className)}
        {...props}
      />
    );
  }
);
ChatContainerContent.displayName = "ChatContainerContent";

/**
 * Floats over the end of the conversation and takes the reader back to the
 * newest message. It fades in when they are away from it. Put it after the
 * content; `children` replace the arrow.
 */
const ChatContainerScrollButton = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, children, onClick, ...props }, ref) => {
    const { away, scrollToEnd, viewportRef } = useChatContainer();
    return (
      <div className="pointer-events-none sticky bottom-4 z-10 flex h-0 items-end justify-center">
        <Button
          ref={ref}
          variant="outline"
          size="icon"
          aria-label={children ? undefined : "Jump to latest"}
          data-slot="chat-container-scroll-button"
          data-state={away ? "visible" : "hidden"}
          className={cn(
            "pointer-events-auto size-8 rounded-full text-muted-foreground shadow-md transition-[color,background-color,box-shadow,opacity,scale,visibility] duration-200 ease-out",
            !away && "invisible scale-75 opacity-0 motion-reduce:scale-100",
            className
          )}
          onClick={(event) => {
            onClick?.(event);
            if (event.defaultPrevented) return;
            scrollToEnd();
            // The button is about to disappear; keep the keyboard in the log.
            viewportRef.current?.focus({ preventScroll: true });
          }}
          {...props}
        >
          {children ?? <HugeiconsIcon icon={ArrowDown02Icon} strokeWidth={2} />}
        </Button>
      </div>
    );
  }
);
ChatContainerScrollButton.displayName = "ChatContainerScrollButton";

export { ChatContainer, ChatContainerContent, ChatContainerScrollButton, useChatContainer };
