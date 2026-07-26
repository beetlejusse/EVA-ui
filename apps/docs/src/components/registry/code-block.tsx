import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";

interface CodeBlockProps {
  code: string;
  language?: string;
  /** Optional filename shown in the header bar. */
  filename?: string;
  className?: string;
}

/**
 * A styled code surface with a copy button. Highlighting is intentionally
 * omitted to keep the build hermetic (no Shiki/WASM); the monospace + token
 * colors read cleanly in both themes.
 */
export function CodeBlock({ code, language = "tsx", filename, className }: CodeBlockProps) {
  return (
    <figure
      className={cn(
        "group relative my-4 overflow-hidden rounded-xl border border-border bg-[oklch(0.16_0_0)] text-[oklch(0.92_0_0)]",
        className
      )}
    >
      <figcaption className="flex items-center justify-between border-b border-white/10 px-4 py-2">
        <span className="font-mono text-xs text-white/50">{filename ?? language}</span>
        <CopyButton
          value={code}
          className="border-white/10 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white"
        />
      </figcaption>
      <div className="overflow-x-auto">
        <pre className="px-4 py-4 text-[0.8125rem] leading-relaxed">
          <code className="font-mono">{code}</code>
        </pre>
      </div>
    </figure>
  );
}
