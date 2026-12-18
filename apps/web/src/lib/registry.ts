import "server-only";

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { type BuiltRegistryItem, builtRegistryItemSchema } from "@evaui/schema";
import ts from "typescript";

export function getBuiltRegistryItem(name: string): BuiltRegistryItem | null {
  try {
    const file = join(process.cwd(), "public", "r", `${name}.json`);
    const raw = JSON.parse(readFileSync(file, "utf8"));
    return builtRegistryItemSchema.parse(raw);
  } catch {
    return null;
  }
}

export function getPrimarySource(name: string): { path: string; content: string } | null {
  const item = getBuiltRegistryItem(name);
  const file = item?.files[0];
  if (!file) return null;
  return { path: file.path, content: file.content };
}

/** TypeScript → JavaScript results by source; see the cache in lib/highlight.ts. */
const jsCache = new Map<string, string>();

export function toJavaScript(code: string): string {
  const cached = jsCache.get(code);
  if (cached !== undefined) return cached;
  const js = transpileToJavaScript(code);
  jsCache.set(code, js);
  return js;
}

function transpileToJavaScript(code: string): string {
  const { outputText } = ts.transpileModule(code, {
    fileName: "component.tsx",
    compilerOptions: {
      jsx: ts.JsxEmit.Preserve,
      target: ts.ScriptTarget.ESNext,
      module: ts.ModuleKind.ESNext,
      verbatimModuleSyntax: false,
      removeComments: false,
    },
  });
  return (
    outputText
      .replace(/\n{3,}/g, "\n\n")
      .replace(/\s*$/, "\n")
  );
}
