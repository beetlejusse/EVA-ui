"use client";

import { ArrowDown01Icon, File02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as React from "react";

import { CopyButton } from "@/components/ui/copy-button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------------ *
 * Highlighting
 *
 * A small tokenizer for the languages of a web project. It reads patterns,
 * not grammar: good enough to color a snippet, with no dependency to ship.
 * For anything more, pass ready-made `html` from a highlighter such as Shiki.
 * ------------------------------------------------------------------------ */

type TokenType =
  | "text"
  | "comment"
  | "string"
  | "keyword"
  | "number"
  | "function"
  | "tag"
  | "attribute"
  | "punctuation";

interface Token {
  type: TokenType;
  text: string;
}

/**
 * Chart colors pulled halfway toward the text color, which keeps every one of
 * them above a contrast of 4.5 on the card, in the light and the dark theme.
 */
const tokenColors: Record<Exclude<TokenType, "text">, string> = {
  comment: "text-[color-mix(in_oklab,var(--muted-foreground)_80%,var(--foreground))] italic",
  string: "text-[color-mix(in_oklab,var(--chart-2)_55%,var(--foreground))]",
  keyword: "text-[color-mix(in_oklab,var(--chart-1)_55%,var(--foreground))]",
  number: "text-[color-mix(in_oklab,var(--chart-3)_55%,var(--foreground))]",
  function: "text-[color-mix(in_oklab,var(--chart-4)_55%,var(--foreground))]",
  tag: "text-[color-mix(in_oklab,var(--chart-5)_55%,var(--foreground))]",
  attribute: "text-[color-mix(in_oklab,var(--chart-3)_55%,var(--foreground))]",
  punctuation: "text-[color-mix(in_oklab,var(--muted-foreground)_80%,var(--foreground))]",
};

/** Matches only at the position it is asked about. `\x60` stands for a backtick. */
const at = (source: string) => new RegExp(source, "y");

const space = at(String.raw`\s+`);
const quoted = at(String.raw`"(?:\\[\s\S]|[^"\\\n])*"?|'(?:\\[\s\S]|[^'\\\n])*'?`);
const slashComment = at(String.raw`//[^\n]*|/\*[\s\S]*?(?:\*/|$)`);
const starComment = at(String.raw`/\*[\s\S]*?(?:\*/|$)`);

const script = {
  number: at(
    String.raw`(?:0[xXbBoO][\da-fA-F_]+|(?:\d[\d_]*\.?[\d_]*|\.\d[\d_]*)(?:[eE][+-]?\d+)?)n?`
  ),
  word: at(String.raw`[A-Za-z_$][\w$]*`),
  regex: at(String.raw`/(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\[\n])+/[a-z]*`),
  template: at(String.raw`(?:\\[\s\S]|\$(?!\{)|[^\\$\x60])+`),
  call: at(String.raw`\s*(?:<[^<>()]*>)?\(`),
  operand: at(String.raw`\s+[\w$"'{[*(]`),
  key: at(String.raw`\??:`),
  tagStart: at(String.raw`</?(?=[A-Za-z>])`),
  generic: at(String.raw`<\w+\s*(?:,|extends\b)`),
  name: at(String.raw`[\w$.:-]+`),
  children: at(String.raw`[^<{]+`),
  arrow: at(String.raw`=>`),
  typeStart: at(String.raw`<(?=[\w{(["'])`),
};

const keywords = new Set(
  "async await break case catch class const continue debugger default delete do else enum export extends finally for function if implements import in instanceof interface let new return super switch this throw try typeof var void while with yield".split(
    " "
  )
);
/** Keywords that are also common names: they need something to apply to. */
const softKeywords = new Set(
  "abstract as asserts declare from get infer is keyof namespace of override private protected public readonly satisfies set static type".split(
    " "
  )
);
const constants = new Set("true false null undefined NaN Infinity".split(" "));
const primitives = new Set(
  "any bigint boolean never number object string symbol unknown void".split(" ")
);
/** Keywords after which a value has ended, so a slash means division. */
const values = new Set(["this", "super"]);

/** A cursor over the source that collects tokens as it moves. */
class Reader {
  readonly source: string;
  readonly tokens: Token[] = [];
  position = 0;

  constructor(source: string) {
    this.source = source;
  }

  get done() {
    return this.position >= this.source.length;
  }

  get char() {
    return this.source.charAt(this.position);
  }

  peek(pattern: RegExp, offset = 0) {
    pattern.lastIndex = this.position + offset;
    return pattern.exec(this.source)?.[0] ?? "";
  }

  emit(type: TokenType, text: string) {
    this.tokens.push({ type, text });
    this.position += text.length;
  }

  /** Takes the pattern as one token, if it is next. */
  take(type: TokenType, pattern: RegExp) {
    const text = this.peek(pattern);
    if (text) this.emit(type, text);
    return text;
  }

  /** Hands a stretch of the source to another tokenizer. */
  embed(end: number, tokenize: (source: string) => Token[]) {
    const inner = this.source.slice(this.position, end);
    this.tokens.push(...tokenize(inner));
    this.position = end;
  }
}

function tokenizeScript(source: string, jsx: boolean): Token[] {
  const reader = new Reader(source);
  // The last thing that was not a space or a comment. After a value, a slash
  // divides and an angle bracket compares; anywhere else they open a regular
  // expression or an element.
  let previous = "";
  let afterValue = false;
  // How deep in type arguments, where the names of primitive types are types.
  let typeDepth = 0;
  const note = (text: string, value: boolean) => {
    previous = text;
    afterValue = value;
  };

  const template = () => {
    reader.emit("string", "`");
    while (!reader.done) {
      if (reader.take("string", script.template)) continue;
      if (reader.char === "$") {
        reader.emit("punctuation", "${");
        code(true);
        if (!reader.done) reader.emit("punctuation", "}");
      } else {
        reader.emit("string", "`");
        break;
      }
    }
    note("string", true);
  };

  const element = () => {
    const bracket = reader.take("punctuation", script.tagStart);
    reader.take("tag", script.name);
    while (!reader.done) {
      if (reader.take("text", space) || reader.take("comment", slashComment)) continue;
      if (reader.take("string", quoted) || reader.take("attribute", script.name)) continue;
      if (reader.char === "{") {
        reader.emit("punctuation", "{");
        code(true);
        if (!reader.done) reader.emit("punctuation", "}");
      } else if (reader.char === ">") {
        reader.emit("punctuation", ">");
        if (bracket === "<") children();
        return;
      } else if (reader.source.startsWith("/>", reader.position)) {
        reader.emit("punctuation", "/>");
        return;
      } else reader.emit("punctuation", reader.char);
    }
  };

  const children = () => {
    while (!reader.done) {
      if (reader.take("text", script.children)) continue;
      if (reader.char === "{") {
        reader.emit("punctuation", "{");
        code(true);
        if (!reader.done) reader.emit("punctuation", "}");
      } else if (reader.source.startsWith("</", reader.position)) {
        element();
        return;
      } else if (reader.peek(script.tagStart)) element();
      else reader.emit("text", reader.char);
    }
  };

  const word = (text: string) => {
    const called = reader.peek(script.call, text.length) !== "";
    const key = /^[{,]$/.test(previous) && reader.peek(script.key, text.length) !== "";
    if (previous === "." || key) reader.emit(called ? "function" : "text", text);
    else if (constants.has(text)) reader.emit("number", text);
    else if (
      keywords.has(text) ||
      (softKeywords.has(text) && reader.peek(script.operand, text.length) !== "" && !called)
    ) {
      reader.emit("keyword", text);
      note(text, values.has(text));
      return;
    } else if (primitives.has(text) && (typeDepth > 0 || /^(?:[:|&<]|as|is)$/.test(previous))) {
      reader.emit("keyword", text);
    } else reader.emit(called ? "function" : "text", text);
    note(text, true);
  };

  /** Reads code to the end, or to the brace that closes what it is nested in. */
  function code(nested: boolean) {
    let depth = 0;
    note("", false);
    while (!reader.done) {
      if (reader.take("text", space) || reader.take("comment", slashComment)) continue;
      if (reader.char === "`") {
        template();
        continue;
      }
      if (reader.take("string", quoted)) {
        note("string", true);
        continue;
      }
      const name = reader.peek(script.word);
      if (name) {
        word(name);
        continue;
      }
      if (/[\d.]/.test(reader.char) && reader.peek(script.number)) {
        // A lone dot is punctuation; a dot before a digit starts a number.
        reader.take("number", script.number);
        note("number", true);
        continue;
      }
      if (!afterValue && reader.char === "/" && reader.take("string", script.regex)) {
        note("string", true);
        continue;
      }
      if (
        jsx &&
        // Nothing compares to an element, so one can follow another.
        (!afterValue || previous === "element") &&
        reader.peek(script.tagStart) === "<" &&
        !reader.peek(script.generic)
      ) {
        element();
        note("element", true);
        continue;
      }
      const { char } = reader;
      if (char === "}" && depth === 0 && nested) return;
      if (char === "{") depth += 1;
      if (char === "}") depth -= 1;
      if (afterValue && reader.peek(script.typeStart)) typeDepth += 1;
      else if (char === ">" && previous !== "=" && typeDepth > 0) typeDepth -= 1;
      else if (char === ";") typeDepth = 0;
      const symbol = reader.peek(script.arrow) || char;
      reader.emit("punctuation", symbol);
      note(symbol, symbol === ")" || symbol === "]" || symbol === "}");
    }
  }

  code(false);
  return reader.tokens;
}

const json = {
  key: at(String.raw`"(?:\\.|[^"\\\n])*"(?=\s*:)`),
  constant: at(String.raw`-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null`),
};

function tokenizeJson(source: string): Token[] {
  const reader = new Reader(source);
  while (!reader.done) {
    if (reader.take("text", space) || reader.take("comment", slashComment)) continue;
    if (reader.take("attribute", json.key) || reader.take("string", quoted)) continue;
    if (reader.take("number", json.constant)) continue;
    reader.emit("punctuation", reader.char);
  }
  return reader.tokens;
}

const styles = {
  /** Up to the brace or semicolon that ends a statement, past any inside quotes or brackets. */
  statement: at(String.raw`(?:/\*[\s\S]*?\*/|"[^"]*"|'[^']*'|\((?:[^()]|\([^()]*\))*\)|[^{};])+`),
  rule: at(String.raw`@[\w-]+`),
  property: at(String.raw`[\w-]+(?=\s*:)`),
  selector: at(String.raw`[.#&*]?[\w-]+|[&*]`),
  pseudo: at(String.raw`::?[\w-]+`),
  number: at(String.raw`#[\da-fA-F]{3,8}\b|[+-]?(?:\d*\.)?\d+(?:%|[a-zA-Z]+)?`),
  variable: at(String.raw`--[\w-]+`),
  call: at(String.raw`[\w-]+(?=\()`),
  flag: at(String.raw`![\w-]+`),
  word: at(String.raw`[\w-]+`),
};

function tokenizeStyles(source: string): Token[] {
  const reader = new Reader(source);
  while (!reader.done) {
    if (reader.take("text", space) || reader.take("comment", starComment)) continue;
    const statement = reader.peek(styles.statement);
    if (!statement) {
      reader.emit("punctuation", reader.char);
      continue;
    }
    const end = reader.position + statement.length;
    const rule = reader.take("keyword", styles.rule);
    const selector = !rule && source.charAt(end) === "{";
    if (!rule && !selector) reader.take("attribute", styles.property);
    while (reader.position < end) {
      if (reader.take("text", space) || reader.take("comment", starComment)) continue;
      if (reader.take("string", quoted)) continue;
      if (selector) {
        if (reader.take("tag", styles.selector) || reader.take("keyword", styles.pseudo)) continue;
      } else {
        if (reader.take("attribute", styles.variable) || reader.take("number", styles.number)) {
          continue;
        }
        if (reader.take("function", styles.call) || reader.take("keyword", styles.flag)) continue;
        if (reader.take("text", styles.word)) continue;
      }
      reader.emit("punctuation", reader.char);
    }
  }
  return reader.tokens;
}

const markup = {
  comment: at(String.raw`<!--[\s\S]*?(?:-->|$)|<![^>]*>?`),
  open: at(String.raw`</?(?=[A-Za-z])`),
  name: at(String.raw`[\w:.@-]+`),
  quoted: at(String.raw`"[^"]*"?|'[^']*'?`),
  entity: at(String.raw`&#?\w+;`),
  text: at(String.raw`[^<&]+`),
};

function tokenizeMarkup(source: string): Token[] {
  const reader = new Reader(source);
  while (!reader.done) {
    if (reader.take("comment", markup.comment) || reader.take("number", markup.entity)) continue;
    if (reader.take("text", markup.text)) continue;
    const open = reader.take("punctuation", markup.open);
    if (!open) {
      reader.emit("text", reader.char);
      continue;
    }
    const name = reader.take("tag", markup.name).toLowerCase();
    while (!reader.done && reader.char !== ">") {
      if (reader.take("text", space) || reader.take("string", markup.quoted)) continue;
      if (reader.take("attribute", markup.name)) continue;
      reader.emit("punctuation", reader.char);
    }
    if (!reader.done) reader.emit("punctuation", ">");
    if (open === "<" && (name === "script" || name === "style")) {
      const close = source.indexOf(`</${name}`, reader.position);
      reader.embed(close === -1 ? source.length : close, (inner) =>
        name === "style" ? tokenizeStyles(inner) : tokenizeScript(inner, false)
      );
    }
  }
  return reader.tokens;
}

const shell = {
  blank: at(String.raw`[^\S\n]+`),
  comment: at(String.raw`#[^\n]*`),
  quoted: at(String.raw`"(?:\\[\s\S]|[^"\\])*"?|'[^']*'?`),
  variable: at(String.raw`\$(?:\{[^}]*\}|[\w@#?*!]+)`),
  flag: at(String.raw`--?[A-Za-z][\w-]*`),
  operator: at(String.raw`\$\(|\\\n|[|&;<>()\x60]+|\\.|\$`),
  word: at(String.raw`[^\s"'$|&;<>()\\\x60]+`),
};
const shellKeywords = new Set(
  "if then else elif fi for while until do done case esac in function export local return set unset source".split(
    " "
  )
);

function tokenizeShell(source: string): Token[] {
  const reader = new Reader(source);
  // The first word of a command is the program; the rest are its arguments.
  let command = true;
  let boundary = true;
  while (!reader.done) {
    if (reader.char === "\n") {
      reader.emit("text", "\n");
      command = true;
      boundary = true;
      continue;
    }
    if (reader.take("text", shell.blank)) {
      boundary = true;
      continue;
    }
    if (boundary && reader.take("comment", shell.comment)) continue;
    if (boundary && reader.take("attribute", shell.flag)) {
      boundary = false;
      continue;
    }
    if (reader.take("string", shell.quoted) || reader.take("attribute", shell.variable)) {
      command = false;
      boundary = false;
      continue;
    }
    const symbol = reader.take("punctuation", shell.operator);
    if (symbol) {
      // A prompt, a pipe, or a new list: another program follows.
      if (/^(?:\$\(?|[|&;(]+)$/.test(symbol)) command = true;
      boundary = true;
      continue;
    }
    const word = reader.peek(shell.word) || reader.char;
    if (shellKeywords.has(word) && boundary) reader.emit("keyword", word);
    else {
      const assignment = command && word.includes("=");
      reader.emit(assignment ? "attribute" : command && boundary ? "function" : "text", word);
      if (!assignment) command = false;
    }
    boundary = false;
  }
  return reader.tokens;
}

export type CodeLanguage = "ts" | "tsx" | "js" | "jsx" | "json" | "css" | "html" | "bash" | "text";

const extensions: Record<string, CodeLanguage> = {
  ts: "ts",
  mts: "ts",
  tsx: "tsx",
  js: "js",
  mjs: "js",
  cjs: "js",
  jsx: "jsx",
  json: "json",
  css: "css",
  html: "html",
  svg: "html",
  sh: "bash",
  bash: "bash",
  zsh: "bash",
  txt: "text",
};

function tokenize(code: string, language: CodeLanguage): Token[] {
  if (language === "ts") return tokenizeScript(code, false);
  if (language === "tsx" || language === "jsx" || language === "js") {
    return tokenizeScript(code, true);
  }
  if (language === "json") return tokenizeJson(code);
  if (language === "css") return tokenizeStyles(code);
  if (language === "html") return tokenizeMarkup(code);
  if (language === "bash") return tokenizeShell(code);
  return [{ type: "text", text: code }];
}

/** Cuts tokens at line ends, and joins neighbors that look the same. */
function tokenLines(tokens: Token[]): Token[][] {
  let line: Token[] = [];
  const lines = [line];
  for (const { type, text } of tokens) {
    text.split("\n").forEach((part, i) => {
      if (i > 0) {
        line = [];
        lines.push(line);
      }
      if (part === "") return;
      const last = line.at(-1);
      if (last && (last.type === type || part.trim() === "")) last.text += part;
      else line.push({ type, text: part });
    });
  }
  return lines;
}

/**
 * The lines of ready-made markup. Highlighters close every tag on the line
 * that opened it, so cutting at line ends is safe.
 */
function markupLines(html: string) {
  const inner = html.match(/<code[^>]*>([\s\S]*)<\/code>/)?.[1] ?? html;
  return inner.replace(/\n$/, "").split("\n");
}

/* ------------------------------------------------------------------------ *
 * Lines
 * ------------------------------------------------------------------------ */

/** Line numbers, counted from 1: `[3, 7]`, or with ranges `"3, 7-9"`. */
export type CodeLines = number[] | string;

function lineSet(lines: CodeLines | undefined) {
  const set = new Set<number>();
  const parts = typeof lines === "string" ? lines.split(",") : (lines ?? []);
  for (const part of parts) {
    const [from = 0, to = from] = String(part).split("-").map(Number);
    for (let line = from; line <= to; line++) set.add(line);
  }
  return set;
}

export interface CodeBlockFile {
  /** The code as plain text. It is what gets copied, also when `html` is set. */
  code: string;
  /** Shown in the header. Its extension sets the language; without a name it is tsx. */
  filename?: string;
  /** What to highlight the code as. Overrides the extension. */
  language?: CodeLanguage;
  /**
   * Ready-made highlighted markup, for example from Shiki. It is inserted as
   * it is, without sanitizing: only pass the output of a highlighter that
   * escapes the code it is given, never markup that came from a person.
   */
  html?: string;
  /** Lines to call out: `[3, 7]` or `"3, 7-9"`. */
  highlightLines?: CodeLines;
  /** Lines marked as added, with a plus sign. */
  addedLines?: CodeLines;
  /** Lines marked as removed, with a minus sign. They are left out of the copy. */
  removedLines?: CodeLines;
}

interface CodeDisplay {
  /** Number the lines. The numbers are never part of a selection or a copy. */
  lineNumbers?: boolean;
  /** Fold longer code after this many lines, with a button to show the rest. */
  maxLines?: number;
}

/** Drops the line breaks a template literal leaves at its ends. */
const trim = (code: string) => code.replace(/^\n+/, "").replace(/\s+$/, "");

function copyText({ code, removedLines }: CodeBlockFile) {
  const removed = lineSet(removedLines);
  return trim(code)
    .split("\n")
    .filter((_, i) => !removed.has(i + 1))
    .join("\n");
}

/** True while the content is wider than its scroll container. */
function useOverflow(ref: React.RefObject<HTMLElement | null>) {
  const [overflowing, setOverflowing] = React.useState(false);
  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new ResizeObserver(() =>
      setOverflowing(node.scrollWidth > node.clientWidth + 1)
    );
    observer.observe(node);
    if (node.firstElementChild) observer.observe(node.firstElementChild);
    return () => observer.disconnect();
  }, [ref]);
  return overflowing;
}

const lineStates = {
  plain: "",
  highlighted:
    "[--line-tint:color-mix(in_oklab,var(--primary)_8%,transparent)] shadow-[inset_2px_0_0_var(--primary)] before:text-foreground before:shadow-[inset_2px_0_0_var(--primary)]",
  added:
    "[--line-tint:color-mix(in_oklab,var(--color-emerald-500)_10%,transparent)] before:text-emerald-700 dark:before:text-emerald-400",
  removed:
    "[--line-tint:color-mix(in_oklab,var(--destructive)_10%,transparent)] before:text-destructive",
};

const lineElements = { plain: "span", highlighted: "mark", added: "ins", removed: "del" } as const;

/** What a file is, going by its extension. Plain text when that says nothing. */
function languageOf(filename: string | undefined): CodeLanguage {
  if (filename === undefined) return "tsx";
  return extensions[filename.split(".").at(-1)?.toLowerCase() ?? ""] ?? "text";
}

function CodeBody({
  code,
  filename,
  language = languageOf(filename),
  html,
  highlightLines,
  addedLines,
  removedLines,
  lineNumbers = false,
  maxLines,
}: CodeBlockFile & CodeDisplay) {
  const scroller = React.useRef<HTMLDivElement>(null);
  const overflowing = useOverflow(scroller);
  const id = React.useId();
  const [expanded, setExpanded] = React.useState(false);

  const lines = React.useMemo<(Token[] | string)[]>(
    () => (html === undefined ? tokenLines(tokenize(trim(code), language)) : markupLines(html)),
    [code, language, html]
  );

  const highlighted = lineSet(highlightLines);
  const added = lineSet(addedLines);
  const removed = lineSet(removedLines);
  const signs = added.size + removed.size > 0;
  const gutter = lineNumbers || signs;
  const digits = String(lines.length).length;

  const foldable = maxLines !== undefined && lines.length > maxLines;
  const folded = foldable && !expanded;

  const toggle = () => {
    setExpanded(!expanded);
    // Folding a long block would leave the reader far below it.
    const top = scroller.current?.parentElement?.getBoundingClientRect().top ?? 0;
    if (expanded && top < 0) scroller.current?.parentElement?.scrollIntoView({ block: "start" });
  };

  return (
    <>
      <div
        ref={scroller}
        id={id}
        // Code reads left to right in every language.
        dir="ltr"
        data-slot="code-block-scroller"
        // Scrolling by keyboard needs focus, so it is a Tab stop while it scrolls.
        {...(overflowing
          ? { tabIndex: 0, role: "region", "aria-label": filename ?? "Code" }
          : null)}
        className={cn(
          "overflow-x-auto overflow-y-hidden outline-none [scrollbar-color:var(--border)_transparent] [scrollbar-width:thin]",
          foldable &&
            "transition-[max-height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          folded && "[mask-image:linear-gradient(black_calc(100%-4.5rem),transparent)]"
        )}
        // Every line is 1.5rem high, with 0.75rem of padding at either end.
        style={
          foldable
            ? { maxHeight: `${(folded ? maxLines : lines.length) * 1.5 + 1.5}rem` }
            : undefined
        }
      >
        <pre
          className={cn(
            "w-max min-w-full py-3 font-mono text-[0.8125rem] leading-6 [tab-size:2]",
            html !== undefined && "shiki"
          )}
        >
          <code className="grid [--line-tint:transparent]">
            {lines.map((line, i) => {
              const number = i + 1;
              const state = added.has(number)
                ? "added"
                : removed.has(number)
                  ? "removed"
                  : highlighted.has(number)
                    ? "highlighted"
                    : "plain";
              const Line = lineElements[state];
              const sign = state === "added" ? "+" : state === "removed" ? "-" : " ";
              const label = [
                lineNumbers ? String(number).padStart(digits) : "",
                signs ? sign : "",
              ].join(lineNumbers && signs ? " " : "");
              const shared = {
                "data-slot": "code-block-line",
                "data-state": state,
                // The gutter is generated content: never selected, never copied.
                "data-gutter": gutter ? label : undefined,
                className: cn(
                  "block bg-(--line-tint) pe-4 text-inherit no-underline",
                  gutter
                    ? "before:sticky before:left-0 before:me-1 before:inline-block before:select-none before:whitespace-pre before:bg-(--code-ground) before:bg-[linear-gradient(var(--line-tint),var(--line-tint))] before:px-4 before:text-muted-foreground before:content-[attr(data-gutter)]"
                    : "ps-4",
                  lineStates[state]
                ),
              };
              return typeof line === "string" ? (
                <Line
                  // biome-ignore lint/suspicious/noArrayIndexKey: lines have no identity beyond their number
                  key={i}
                  {...shared}
                  // Only ever the `html` prop. Code highlighted here is rendered as
                  // text in elements, which React escapes.
                  // biome-ignore lint/security/noDangerouslySetInnerHtml: the `html` prop is documented to take trusted highlighter output
                  dangerouslySetInnerHTML={{ __html: `${line}\n` }}
                />
              ) : (
                // biome-ignore lint/suspicious/noArrayIndexKey: lines have no identity beyond their number
                <Line key={i} {...shared}>
                  {line.map(({ type, text }, j) =>
                    type === "text" ? (
                      text
                    ) : (
                      // biome-ignore lint/suspicious/noArrayIndexKey: tokens never reorder within a line
                      <span key={j} className={tokenColors[type]}>
                        {text}
                      </span>
                    )
                  )}
                  {"\n"}
                </Line>
              );
            })}
          </code>
        </pre>
      </div>
      {foldable ? (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={toggle}
          data-slot="code-block-fold"
          className="flex h-9 w-full items-center justify-center gap-1.5 rounded-b-[calc(var(--radius)-1px)] border-t font-medium text-muted-foreground text-xs outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset"
        >
          {expanded ? "Show less" : `Show all ${lines.length} lines`}
          <HugeiconsIcon
            icon={ArrowDown01Icon}
            strokeWidth={2}
            aria-hidden="true"
            className={cn(
              "size-3.5 transition-transform duration-300 motion-reduce:transition-none",
              expanded && "rotate-180"
            )}
          />
        </button>
      ) : null}
    </>
  );
}

const surface = cn(
  "relative min-w-0 overflow-hidden rounded-lg border bg-(--code-ground) text-card-foreground text-sm [--code-ground:var(--card)]",
  // The scroller cannot show its own focus ring: the lines paint over it.
  "transition-[border-color,box-shadow] has-[[data-slot=code-block-scroller]:focus-visible]:border-ring has-[[data-slot=code-block-scroller]:focus-visible]:ring-[3px] has-[[data-slot=code-block-scroller]:focus-visible]:ring-ring/50"
);

export interface CodeBlockProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "children">,
    CodeBlockFile,
    CodeDisplay {}

/**
 * Code, with a header, a copy button, and colors that follow the theme.
 *
 * Highlights ts, tsx, js, jsx, json, css, html, and bash by itself, as plain
 * elements, so any input is safe. `html` takes the output of a full
 * highlighter instead, and has to be trusted. Lines can be numbered,
 * called out, or marked as added and removed, which is also exposed to
 * assistive tech. Copying yields plain code: no numbers, no signs, and none
 * of the removed lines.
 *
 * Long lines scroll sideways, by keyboard too. Set `--code-ground` to change
 * the background.
 */
const CodeBlock = React.forwardRef<HTMLElement, CodeBlockProps>(
  (
    {
      className,
      code,
      filename,
      language,
      html,
      highlightLines,
      addedLines,
      removedLines,
      lineNumbers,
      maxLines,
      ...props
    },
    ref
  ) => {
    const file = { code, filename, language, html, highlightLines, addedLines, removedLines };
    const copy = (position: string) => (
      <CopyButton
        value={() => copyText(file)}
        label={filename ? `Copy ${filename}` : "Copy the code"}
        className={cn("size-7 rounded-md text-muted-foreground", position)}
      />
    );

    return (
      <figure
        ref={ref}
        data-slot="code-block"
        aria-label={filename ?? "Code"}
        className={cn("group/code", surface, className)}
        {...props}
      >
        {filename ? (
          <div
            data-slot="code-block-header"
            className="flex h-10 items-center gap-2 border-b ps-4 pe-1.5 text-muted-foreground"
          >
            <HugeiconsIcon
              icon={File02Icon}
              strokeWidth={1.75}
              aria-hidden="true"
              className="size-4 shrink-0"
            />
            <span className="min-w-0 truncate font-mono text-xs">{filename}</span>
            {copy("ms-auto")}
          </div>
        ) : (
          copy(
            "absolute end-2 top-2 z-10 bg-(--code-ground) focus-visible:opacity-100 pointer-fine:opacity-0 pointer-fine:group-hover/code:opacity-100"
          )
        )}
        <CodeBody {...file} lineNumbers={lineNumbers} maxLines={maxLines} />
      </figure>
    );
  }
);
CodeBlock.displayName = "CodeBlock";

export interface CodeBlockTabsProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "dir" | "defaultValue">,
    CodeDisplay {
  /** The files, each with its own language and marked lines. */
  files: (CodeBlockFile & { filename: string })[];
  /** Name of the file shown first. The first one by default. */
  defaultFile?: string;
  /** Accessible name of the list of files. */
  label?: string;
}

/**
 * Several files in one code block, switched by tabs. Each file takes the same
 * options as a `CodeBlock`, and the copy button copies the one on screen.
 */
const CodeBlockTabs = React.forwardRef<HTMLDivElement, CodeBlockTabsProps>(
  ({ className, files, defaultFile, label = "Files", lineNumbers, maxLines, ...props }, ref) => {
    const [active, setActive] = React.useState(defaultFile ?? files[0]?.filename ?? "");
    const current = files.find((file) => file.filename === active);

    return (
      <Tabs
        ref={ref}
        data-slot="code-block-tabs"
        value={active}
        onValueChange={setActive}
        className={cn("gap-0", surface, className)}
        {...props}
      >
        <div
          data-slot="code-block-header"
          className="flex h-10 items-center gap-2 border-b ps-1.5 pe-1.5 text-muted-foreground"
        >
          <TabsList
            variant="line"
            aria-label={label}
            className="h-10 min-w-0 flex-1 gap-0 data-[orientation=horizontal]:shadow-none"
          >
            {files.map((file) => (
              <TabsTrigger
                key={file.filename}
                value={file.filename}
                className="group-data-[variant=line]/tabs-list:h-10 px-2.5 font-mono font-normal text-xs"
              >
                {file.filename}
              </TabsTrigger>
            ))}
          </TabsList>
          {current ? (
            <CopyButton
              value={() => copyText(current)}
              label={`Copy ${current.filename}`}
              className="size-7 rounded-md text-muted-foreground"
            />
          ) : null}
        </div>
        {files.map((file) => (
          // Not a Tab stop: the code inside is one whenever it scrolls.
          <TabsContent key={file.filename} value={file.filename} tabIndex={-1}>
            <CodeBody {...file} lineNumbers={lineNumbers} maxLines={maxLines} />
          </TabsContent>
        ))}
      </Tabs>
    );
  }
);
CodeBlockTabs.displayName = "CodeBlockTabs";

export { CodeBlock, CodeBlockTabs };
