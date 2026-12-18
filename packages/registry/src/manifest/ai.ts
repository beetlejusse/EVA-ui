import { HUGEICONS_DEPS, type RegistryEntry, uiItem } from "./define";

/**
 * The pieces of a chat interface: composer, starter prompts, messages, the
 * scrolling conversation, reasoning traces, and tool calls. Presentational
 * and provider-agnostic: everything comes in through props.
 */
export const aiEntries: RegistryEntry[] = [
  {
    category: "ai",
    isNew: true,
    featured: true,
    item: uiItem({
      name: "prompt-input",
      title: "Prompt Input",
      description:
        "The composer of a chat: a field that grows with its content, slots for attachments and actions, and a send button that becomes a stop button while the assistant answers.",
      dependencies: [...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/button", "@evaui/utils"],
    }),
    props: [
      {
        name: "value / defaultValue / onValueChange",
        type: "string / string / (value: string) => void",
        default: '– / "" / –',
        description: "The text, controlled or not.",
      },
      {
        name: "onSubmit",
        type: "(value: string) => void",
        description:
          "Called with the text when it is sent: Enter, the button, or a submit from code.",
      },
      {
        name: "status",
        type: '"idle" | "submitted" | "streaming"',
        default: '"idle"',
        description:
          "What the assistant is doing. Nothing can be sent until it is idle again, but the draft stays editable.",
      },
      {
        name: "onStop",
        type: "() => void",
        description: "Called by the stop button, which replaces send while the assistant is busy.",
      },
      {
        name: "layout",
        type: '"stacked" | "inline"',
        default: '"stacked"',
        description: "Put the actions on their own row under the text, or beside it.",
      },
      {
        name: "clearOnSubmit / allowEmpty / disabled",
        type: "boolean",
        default: "true / false / false",
        description:
          "Empty the field after sending; allow sending without text, for example with attachments; turn off the text and every control inside.",
      },
      {
        name: "minRows / maxRows",
        type: "number",
        default: "1 / 8",
        description:
          "PromptInputTextarea: the lines it starts with, and grows to before scrolling.",
      },
      {
        name: "submitOnEnter",
        type: "boolean",
        default: "true",
        description:
          "PromptInputTextarea: when off, Enter breaks the line and Ctrl or Cmd with Enter sends.",
      },
      {
        name: "side",
        type: '"start" | "end"',
        default: '"end"',
        description: "PromptInputActions: which end of the composer the group sits at.",
      },
      {
        name: "label / stopLabel",
        type: "string",
        default: '"Send message" / "Stop response"',
        description: "PromptInputSubmit: accessible names. Children replace the arrow.",
      },
      {
        name: "name / meta / media / onRemove",
        type: "string / ReactNode / ReactNode / () => void",
        description:
          "PromptInputAttachment: file name, second line, icon or thumbnail, and an optional remove button. Put them in PromptInputAttachments.",
      },
    ],
    examples: [
      {
        name: "prompt-input-inline",
        title: "On one line",
        description:
          "Actions sit beside the text, and stay next to the last line as the message grows.",
        code: `<PromptInput layout="inline" status={status} onSubmit={send} onStop={stop}>
  <PromptInputActions side="start">
    <Button variant="ghost" size="icon" aria-label="Attach files">
      <PlusIcon />
    </Button>
  </PromptInputActions>
  <PromptInputTextarea placeholder="Ask a follow-up" maxRows={6} />
  <PromptInputActions side="end">
    <PromptInputSubmit />
  </PromptInputActions>
</PromptInput>`,
      },
      {
        name: "prompt-input-status",
        title: "Sending and stopping",
        description:
          "Send the message to see the three states. The ring turns until the answer starts; the square stops it.",
        code: `const [status, setStatus] = React.useState<PromptInputStatus>("idle");

<PromptInput
  value={draft}
  onValueChange={setDraft}
  status={status}
  onSubmit={(text) => {
    setStatus("submitted");
    ask(text, {
      onFirstToken: () => setStatus("streaming"),
      onFinish: () => setStatus("idle"),
    });
  }}
  onStop={() => {
    abort();
    setStatus("idle");
  }}
>
  <PromptInputTextarea minRows={2} placeholder="Describe the problem" />
  <PromptInputActions>
    <PromptInputSubmit />
  </PromptInputActions>
</PromptInput>`,
      },
    ],
  },
  {
    category: "ai",
    isNew: true,
    item: uiItem({
      name: "prompt-suggestions",
      title: "Prompt Suggestions",
      description:
        "Starter prompts as chips that wrap, as one scrolling row with edges that fade only where there is more, or as a list with titles and hints. They enter one after another.",
      dependencies: [...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/utils"],
      css: {
        "@keyframes prompt-suggestions-enter": {
          from: { opacity: 0, transform: "translateY(0.5rem)" },
        },
        "@keyframes prompt-suggestions-appear": {
          from: { opacity: 0 },
        },
        "@keyframes prompt-suggestions-fade": {
          from: {
            "mask-position":
              "calc(var(--suggestions-fade) * -1) 0, calc(var(--suggestions-fade) * -1) 0",
          },
          "15%, 85%": {
            "mask-position": "0 0, calc(var(--suggestions-fade) * -1) 0",
          },
          to: { "mask-position": "0 0, 0 0" },
        },
      },
    }),
    props: [
      {
        name: "layout",
        type: '"wrap" | "scroll" | "list"',
        default: '"wrap"',
        description: "Chips that wrap, chips in one scrolling row, or a list of titles with hints.",
      },
      {
        name: "onSelect",
        type: "(prompt: string) => void",
        description: "Called with the prompt of the suggestion that was picked.",
      },
      {
        name: "stagger / delay",
        type: "number",
        default: "0.05 / 0",
        description: "Seconds between one suggestion and the next, and before the first.",
      },
      {
        name: "value",
        type: "string",
        description:
          "PromptSuggestion: the full prompt passed to onSelect. Defaults to the visible text.",
      },
      {
        name: "icon / hint",
        type: "ReactNode",
        description:
          "PromptSuggestion: an icon before the text, and a second line shown in the list layout.",
      },
      {
        name: "...props",
        type: "React.ButtonHTMLAttributes<HTMLButtonElement>",
        description: "PromptSuggestion is a native button; its attributes are forwarded.",
      },
    ],
    examples: [
      {
        name: "prompt-suggestions-list",
        title: "As a list",
        description:
          "Each row has a title and a hint. Pass the full prompt as the value, and the title can stay short.",
        code: `<PromptSuggestions layout="list" aria-label="Tasks" onSelect={send}>
  <PromptSuggestion
    icon={<FileIcon />}
    hint="From the 23 pull requests merged since 2.3"
    value="Write the release notes for 2.4 from the merged pull requests."
  >
    Draft the release notes
  </PromptSuggestion>
  <PromptSuggestion
    icon={<TestTubeIcon />}
    hint="It failed in 4 of the last 20 runs"
    value="Find out why cart.test.ts is flaky and open a pull request with a fix."
  >
    Fix the flaky cart test
  </PromptSuggestion>
</PromptSuggestions>`,
      },
      {
        name: "prompt-suggestions-scroll",
        title: "In one row",
        description:
          "Scroll it, or move through it with Tab. The edges fade only on the side where there is more.",
        code: `<PromptSuggestions layout="scroll" aria-label="Follow-up questions" onSelect={setDraft}>
  {questions.map((question) => (
    <PromptSuggestion key={question}>{question}</PromptSuggestion>
  ))}
</PromptSuggestions>`,
      },
    ],
  },
  {
    category: "ai",
    isNew: true,
    featured: true,
    item: uiItem({
      name: "chat-message",
      title: "Chat Message",
      description:
        "One turn of a conversation: a bubble for the user, open text for the assistant, a centered note for the system. Styles paragraphs, lists, code, and tables without a typography plugin, and shows a caret after the last word while it streams.",
      registryDependencies: ["@evaui/utils"],
      css: {
        "@keyframes chat-message-caret": {
          from: { opacity: 1 },
          to: { opacity: 0.2 },
        },
      },
    }),
    props: [
      {
        name: "from",
        type: '"user" | "assistant" | "system"',
        required: true,
        description: "ChatMessage: who wrote it. Decides the alignment and the surface.",
      },
      {
        name: "streaming",
        type: "boolean",
        default: "false",
        description:
          "ChatMessage: the text is still arriving. A caret follows the last word, and the actions stay hidden until it is done.",
      },
      {
        name: "label",
        type: "string",
        default: '"You said:" / "Assistant said:"',
        description:
          "ChatMessage: says who wrote it to screen readers, which cannot see the alignment.",
      },
      {
        name: "reveal",
        type: '"hover" | "always"',
        default: '"hover"',
        description:
          "ChatMessageActions: appear on hover and keyboard focus, or stay visible. Touch screens always show them.",
      },
      {
        name: "children",
        type: "ReactNode",
        description:
          "ChatMessageContent: plain text, inline elements, or rendered Markdown. Line breaks in plain text are kept.",
      },
      {
        name: "...props",
        type: "React.HTMLAttributes<HTMLDivElement>",
        description: "Every part forwards native attributes and its ref.",
      },
    ],
    examples: [
      {
        name: "chat-message-streaming",
        title: "While it streams",
        description:
          "Set streaming until the answer is complete. The caret finds the end of the text in any markup, including lists.",
        code: `<ChatMessage from="assistant" streaming={status === "streaming"}>
  <ChatMessageAvatar>
    <SparklesIcon />
  </ChatMessageAvatar>
  <ChatMessageMeta>
    <span className="font-medium text-foreground">Eva</span>
    just now
  </ChatMessageMeta>
  <ChatMessageContent>
    <Markdown>{text}</Markdown>
  </ChatMessageContent>
  <ChatMessageActions reveal="always">
    <Button variant="ghost" size="icon" aria-label="Copy" className="size-7">
      <CopyIcon />
    </Button>
  </ChatMessageActions>
</ChatMessage>`,
      },
      {
        name: "chat-message-markdown",
        title: "Rendered Markdown",
        description:
          "The content styles the elements a Markdown renderer returns. Its rules are weaker than any class, so your own components keep their look.",
        code: `<ChatMessage from="assistant">
  <ChatMessageContent>
    <h3>Three days in Lisbon</h3>
    <p>Nine people, arriving on Wednesday evening.</p>
    <table>{days}</table>
    <blockquote>The ferry runs every 20 minutes until 01:30.</blockquote>
    <pre>
      <code>{command}</code>
    </pre>
  </ChatMessageContent>
</ChatMessage>`,
      },
    ],
  },
  {
    category: "ai",
    isNew: true,
    item: uiItem({
      name: "chat-container",
      title: "Chat Container",
      description:
        "The scrolling part of a chat. It follows new content while the reader is at the end, lets go the moment they scroll up, and offers a button to jump back.",
      dependencies: [...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/button", "@evaui/utils"],
    }),
    props: [
      {
        name: "streaming",
        type: "boolean",
        default: "false",
        description:
          "ChatContainer: a reply is being written. Screen readers then hear it once, when it is complete, instead of every fragment.",
      },
      {
        name: "ref",
        type: "React.Ref<HTMLDivElement>",
        description:
          "ChatContainer: the element that scrolls. Scrolling it to the end from your own code resumes the following.",
      },
      {
        name: "className",
        type: "string",
        description:
          "ChatContainer needs a height, or min-h-0 flex-1 in a flex column. ChatContainerContent takes the padding and the gap between messages.",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "ChatContainerScrollButton: replaces the arrow.",
      },
      {
        name: "useChatContainer()",
        type: "{ away: boolean; scrollToEnd: () => void }",
        description:
          "Hook for your own controls inside the container: whether the reader is away from the end, and a way back.",
      },
      {
        name: "...props",
        type: "React.HTMLAttributes<HTMLDivElement>",
        description:
          'ChatContainer is a log named "Conversation"; pass an aria-label to rename it. Every part forwards native attributes.',
      },
    ],
    examples: [
      {
        name: "chat-container-composer",
        title: "With a composer",
        description:
          "The container takes the space the composer leaves. Sending a message scrolls to the end, wherever the reader was.",
        code: `const container = React.useRef<HTMLDivElement>(null);

<div className="flex h-dvh flex-col">
  <ChatContainer ref={container} streaming={streaming} className="min-h-0 flex-1">
    <ChatContainerContent>
      {messages.map((message) => (
        <ChatMessage key={message.id} from={message.role}>
          <ChatMessageContent>{message.text}</ChatMessageContent>
        </ChatMessage>
      ))}
    </ChatContainerContent>
    <ChatContainerScrollButton />
  </ChatContainer>
  <PromptInput
    layout="inline"
    onSubmit={(text) => {
      send(text);
      container.current?.scrollTo({ top: container.current.scrollHeight });
    }}
  >
    <PromptInputTextarea placeholder="Reply" />
    <PromptInputActions>
      <PromptInputSubmit />
    </PromptInputActions>
  </PromptInput>
</div>`,
      },
    ],
  },
  {
    category: "ai",
    isNew: true,
    item: uiItem({
      name: "reasoning",
      title: "Reasoning",
      description:
        "A thinking trace that opens while it is written and folds itself away once there is an answer, unless the reader decided otherwise. The label shimmers, then says how long it took.",
      dependencies: [...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/text-shimmer", "@evaui/utils"],
    }),
    props: [
      {
        name: "streaming",
        type: "boolean",
        default: "false",
        description:
          "The trace is still being written. It opens when this starts and closes after it ends.",
      },
      {
        name: "duration",
        type: "number",
        description:
          "Seconds spent thinking, for the label. When left out, the time between start and end is measured.",
      },
      {
        name: "open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        default: "– / streaming / –",
        description:
          "Controlled or not. The callback also runs when the trace opens or closes by itself.",
      },
      {
        name: "closeDelay",
        type: "number",
        default: "1",
        description: "Seconds the trace stays visible after it ends.",
      },
      {
        name: "icon",
        type: "ReactNode",
        description: "ReasoningTrigger: replaces the icon. Pass null for none.",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "ReasoningTrigger: replaces the wording of the label.",
      },
    ],
    examples: [
      {
        name: "reasoning-history",
        title: "From the history",
        description:
          "Finished traces start closed. The label is built from the duration, and does without it when there is none.",
        code: `<Reasoning duration={12}>
  <ReasoningTrigger />
  <ReasoningContent>{message.reasoning}</ReasoningContent>
</Reasoning>

<Reasoning duration={84} defaultOpen>
  <ReasoningTrigger />
  <ReasoningContent>{message.reasoning}</ReasoningContent>
</Reasoning>`,
      },
      {
        name: "reasoning-steps",
        title: "Your own label",
        description: "Name what was done instead of how long it took, and list the steps.",
        code: `<Reasoning defaultOpen>
  <ReasoningTrigger icon={<RouteIcon />}>
    Compared three ways to get to Porto
  </ReasoningTrigger>
  <ReasoningContent>
    <ol>
      <li>The train takes 2 h 50 and leaves every hour.</li>
      <li>Driving is 20 minutes faster, but parking costs more than the fuel.</li>
      <li>Flying is slower than both once the airport is counted.</li>
    </ol>
  </ReasoningContent>
</Reasoning>`,
      },
    ],
  },
  {
    category: "ai",
    isNew: true,
    featured: true,
    item: uiItem({
      name: "tool-call",
      title: "Tool Call",
      description:
        "What the assistant asked a tool and what it got back. One line with a summary and the status, which opens into the input and output, and can ask for approval before the tool runs.",
      dependencies: [...HUGEICONS_DEPS],
      registryDependencies: ["@evaui/button", "@evaui/utils"],
    }),
    props: [
      {
        name: "name",
        type: "string",
        required: true,
        description: "Name of the tool, as the assistant calls it.",
      },
      {
        name: "status",
        type: '"pending" | "running" | "success" | "error"',
        required: true,
        description: "Where the call is. Shown with an icon and in words.",
      },
      {
        name: "input / output / error",
        type: "unknown",
        description:
          "What the tool was asked, what it returned, and what went wrong. Objects are printed as JSON; strings and React elements are shown as they are.",
      },
      {
        name: "summary",
        type: "ReactNode",
        description:
          "One line about the call. Defaults to the arguments, or to the error when it failed.",
      },
      {
        name: "duration",
        type: "number",
        description: "Seconds the call took, shown once it has finished.",
      },
      {
        name: "icon",
        type: "ReactNode",
        description: "Icon of the tool. Defaults to a wrench.",
      },
      {
        name: "onApprove / onDeny",
        type: "() => void",
        description: "Ask the reader before a pending call runs. Either one adds the footer.",
      },
      {
        name: "question",
        type: "ReactNode",
        default: '"Allow this call?"',
        description: "What the footer asks. Say what will happen.",
      },
      {
        name: "open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        description: "Controlled or not. Calls that need approval start open, others closed.",
      },
      {
        name: "labels",
        type: "Partial<ToolCallLabels>",
        description:
          "Wording of the four states, the sections, and the buttons, for other languages.",
      },
    ],
    examples: [
      {
        name: "tool-call-approval",
        title: "Asking first",
        description:
          "Pass onApprove or onDeny to a pending call. It starts open, so the reader sees what they agree to.",
        code: `<ToolCall
  name="send_email"
  status={call.status}
  summary="42 customers"
  input={call.input}
  output={call.output}
  question="Email 42 customers about their delivery?"
  onApprove={() => approve(call.id)}
  onDeny={() => deny(call.id)}
/>`,
      },
      {
        name: "tool-call-states",
        title: "Four states",
        description:
          "A failed call shows its error in the summary, so nobody has to open it to see what happened.",
        code: `<ToolCall name="query_orders" status="pending" input={input} />
<ToolCall name="query_orders" status="running" input={input} />
<ToolCall name="query_orders" status="success" input={input} output={rows} duration={1.24} />
<ToolCall
  name="query_orders"
  status="error"
  input={input}
  error="The query took longer than 30 seconds. Narrow the dates and try again."
  duration={30}
/>`,
      },
      {
        name: "tool-call-output",
        title: "Rendered output",
        description: "Pass elements instead of data when there is a better way to show the result.",
        code: `<ToolCall
  name="search_trains"
  status="success"
  summary="Lisbon to Porto, Friday"
  output={<TrainList trains={trains} />}
  duration={0.86}
  defaultOpen
/>`,
      },
    ],
  },
];
