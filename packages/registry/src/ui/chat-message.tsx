import * as React from "react";

import { cn } from "@/lib/utils";

/** Who wrote a message. */
export type ChatMessageAuthor = "user" | "assistant" | "system";

const authorLabels: Record<ChatMessageAuthor, string | undefined> = {
  user: "You said:",
  assistant: "Assistant said:",
  system: undefined,
};

const authorClasses: Record<ChatMessageAuthor, string> = {
  user: "grid justify-items-end has-data-[slot=chat-message-avatar]:grid-cols-[minmax(0,1fr)_auto]",
  assistant:
    "grid grid-cols-[minmax(0,1fr)] has-data-[slot=chat-message-avatar]:grid-cols-[auto_minmax(0,1fr)]",
  system:
    "flex items-center justify-center before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border",
};

export interface ChatMessageProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Who wrote it. Decides the alignment and the surface. */
  from: ChatMessageAuthor;
  /** The text is still arriving: a caret follows the last word, and the actions wait. */
  streaming?: boolean;
  /** Says who wrote it to assistive tech, which cannot see the alignment. */
  label?: string;
}

/**
 * One turn of a conversation: the user in a compact bubble, the assistant as
 * open text, the system as a centered note between two hairlines.
 *
 * Compose it from an avatar, content, meta, and actions, in any order; the
 * avatar takes a column of its own and everything else stacks beside it. Put
 * reasoning traces and tool calls directly in the message, next to the
 * content rather than inside it. Markup and CSS only, so it renders in server
 * components.
 */
const ChatMessage = React.forwardRef<HTMLDivElement, ChatMessageProps>(
  ({ className, children, from, streaming = false, label = authorLabels[from], ...props }, ref) => (
    <div
      ref={ref}
      data-slot="chat-message"
      data-from={from}
      data-streaming={streaming ? "" : undefined}
      className={cn(
        "group/message relative w-full min-w-0 gap-x-3 text-sm leading-6",
        authorClasses[from],
        className
      )}
      {...props}
    >
      {label ? <span className="sr-only">{label}</span> : null}
      {children}
    </div>
  )
);
ChatMessage.displayName = "ChatMessage";

/**
 * A picture, initials, or an icon, level with the first line of text. Hidden
 * from assistive tech, because the message already says who wrote it.
 */
const ChatMessageAvatar = React.forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      aria-hidden="true"
      data-slot="chat-message-avatar"
      className={cn(
        // Spans more rows than a message has parts, so it never pushes them apart.
        "-mt-0.5 col-start-1 row-[1/span_8] grid size-7 select-none place-items-center self-start overflow-hidden rounded-full border bg-background font-medium text-[0.6875rem] text-muted-foreground",
        "group-data-[from=user]/message:col-start-2 group-data-[from=user]/message:mt-2",
        "[&_img]:size-full [&_img]:object-cover [&_svg:not([class*='size-'])]:size-3.5 [&_svg]:shrink-0",
        className
      )}
      {...props}
    />
  )
);
ChatMessageAvatar.displayName = "ChatMessageAvatar";

/** Elements that flow with text. Content made only of these becomes one paragraph. */
const INLINE_TAGS = new Set(
  "a abbr b br code del em i kbd mark q s small span strong sub sup time u".split(" ")
);

function isInline(children: React.ReactNode) {
  return React.Children.toArray(children).every((child) =>
    React.isValidElement(child)
      ? typeof child.type === "string" && INLINE_TAGS.has(child.type)
      : typeof child === "string" || typeof child === "number"
  );
}

/**
 * Enough typography for what assistants write, so no plugin is needed. The
 * `:where()` keeps it weaker than any class: components placed in the content
 * look the way they were built.
 */
const typography = [
  "[:where(&>*+*)]:mt-3 [:where(&_li+li)]:mt-1.5 [:where(&_li>*+*)]:mt-1.5",
  "[:where(&_:is(ul,ol))]:ps-5 [:where(&_ol)]:list-decimal [:where(&_ul)]:list-disc [:where(&_li)]:ps-1 [:where(&_li)]:marker:text-muted-foreground",
  "[:where(&_:is(h1,h2,h3,h4))]:font-semibold [:where(&>:is(h1,h2,h3,h4):not(:first-child))]:mt-6 [:where(&_:is(h1,h2))]:text-base",
  "[:where(&_a)]:font-medium [:where(&_a)]:underline [:where(&_a)]:decoration-foreground/30 [:where(&_a)]:underline-offset-4 [:where(&_a)]:transition-colors [:where(&_a:hover)]:decoration-foreground",
  "[:where(&_:not(pre)>code)]:rounded-sm [:where(&_:not(pre)>code)]:bg-foreground/8 [:where(&_:not(pre)>code)]:px-1.5 [:where(&_:not(pre)>code)]:py-0.5 [:where(&_code)]:font-mono [:where(&_:not(pre)>code)]:text-[0.875em]",
  "[:where(&_pre)]:overflow-x-auto [:where(&_pre)]:rounded-lg [:where(&_pre)]:border [:where(&_pre)]:bg-muted/50 [:where(&_pre)]:p-4 [:where(&_pre)]:text-[0.8125rem] [:where(&_pre)]:leading-relaxed",
  // Code reads from left to right, also on a page that does not.
  "[:where(&_:is(pre,code))]:[direction:ltr] [:where(&_code)]:[unicode-bidi:isolate] [:where(&_pre)]:text-left",
  "[:where(&_blockquote)]:border-s-2 [:where(&_blockquote)]:ps-4 [:where(&_blockquote)]:text-muted-foreground",
  "[:where(&_table)]:w-full [:where(&_:is(th,td))]:border-b [:where(&_:is(th,td))]:py-2 [:where(&_:is(th,td))]:pe-4 [:where(&_th)]:text-start [:where(&_th)]:font-medium",
];

/**
 * A soft caret that follows the last word. Every block that can end the text
 * carries one, switched off; while the message streams, the last selector
 * switches on the one at the very end, however deep the markup nests it.
 */
const caret = [
  "[&_:is(p,li,pre>code)]:after:ms-1 [&_:is(p,li,pre>code)]:after:[display:var(--caret,none)]",
  "[&_:is(p,li,pre>code)]:after:h-[1.05em] [&_:is(p,li,pre>code)]:after:w-[0.2em] [&_:is(p,li,pre>code)]:after:rounded-full [&_:is(p,li,pre>code)]:after:bg-primary [&_:is(p,li,pre>code)]:after:align-[-0.18em]",
  "[&_:is(p,li,pre>code)]:after:animate-[chat-message-caret_1.1s_ease-in-out_infinite_alternate] motion-reduce:[&_:is(p,li,pre>code)]:after:animate-none",
  "group-data-streaming/message:[&_:is(p,li,pre>code):last-child:not(:has(p,li,pre)):not([data-slot=chat-message-content]_:not(:last-child)_*)]:[--caret:inline-block]",
];

/**
 * What was said. Takes plain text, inline elements, or rendered Markdown:
 * paragraphs, lists, links, code, quotes, and tables come out with sensible
 * spacing. Line breaks in plain text are kept.
 */
const ChatMessageContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="chat-message-content"
      className={cn(
        "min-w-0 break-words",
        typography,
        caret,
        "group-data-[from=assistant]/message:w-full",
        "group-data-[from=user]/message:max-w-[85%] group-data-[from=user]/message:rounded-2xl group-data-[from=user]/message:rounded-ee-md group-data-[from=user]/message:bg-secondary group-data-[from=user]/message:px-4 group-data-[from=user]/message:py-2.5 group-data-[from=user]/message:text-secondary-foreground",
        "group-data-[from=system]/message:max-w-[75%] group-data-[from=system]/message:text-balance group-data-[from=system]/message:text-center group-data-[from=system]/message:text-muted-foreground group-data-[from=system]/message:text-xs",
        className
      )}
      {...props}
    >
      {isInline(children) ? <p className="whitespace-pre-wrap">{children}</p> : children}
    </div>
  )
);
ChatMessageContent.displayName = "ChatMessageContent";

/** A quiet line for the name, the time, or the model, above or below the content. */
const ChatMessageMeta = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="chat-message-meta"
      className={cn(
        "flex min-w-0 items-center gap-2 text-muted-foreground text-xs leading-6",
        className
      )}
      {...props}
    />
  )
);
ChatMessageMeta.displayName = "ChatMessageMeta";

export interface ChatMessageActionsProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Show the actions while the message is hovered or holds focus, or all the time. */
  reveal?: "hover" | "always";
}

/**
 * Buttons for the message, such as copy or retry. Their space is always
 * reserved, so nothing moves when they appear. On touch screens, where there
 * is no hover, they are always visible; from the keyboard, they appear as soon
 * as one has focus. They stay out of the way while the message streams.
 */
const ChatMessageActions = React.forwardRef<HTMLDivElement, ChatMessageActionsProps>(
  ({ className, reveal = "hover", ...props }, ref) => (
    <div
      ref={ref}
      data-slot="chat-message-actions"
      className={cn(
        "mt-1.5 flex items-center gap-0.5 text-muted-foreground transition-opacity duration-200 group-data-streaming/message:invisible",
        reveal === "hover" &&
          "opacity-0 group-focus-within/message:opacity-100 group-hover/message:opacity-100 [@media(hover:none)]:opacity-100",
        className
      )}
      {...props}
    />
  )
);
ChatMessageActions.displayName = "ChatMessageActions";

export { ChatMessage, ChatMessageActions, ChatMessageAvatar, ChatMessageContent, ChatMessageMeta };
