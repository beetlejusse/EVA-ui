import "server-only";

import { codeToHtml } from "shiki";
export type HighlightLang = "tsx" | "jsx" | "ts" | "js" | "bash" | "json" | "css";

/**
 * Highlighted HTML, keyed by language and source text, so each distinct
 * snippet is tokenized once per server process. In development every request
 * re-renders the page, which made revisiting a component re-highlight all of
 * its source; an edited source is simply a new key.
 */
const cache = new Map<string, Promise<string>>();

export function highlight(code: string, lang: HighlightLang = "tsx"): Promise<string> {
  const key = `${lang}:${code}`;
  let html = cache.get(key);
  if (!html) {
    html = codeToHtml(code, { lang, theme: "one-dark-pro" });
    // A failed highlight must not be cached, or it could never be retried.
    html.catch(() => cache.delete(key));
    cache.set(key, html);
  }
  return html;
}
