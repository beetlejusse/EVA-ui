import "server-only";

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { type BuiltRegistryItem, builtRegistryItemSchema } from "@evaui/schema";

/**
 * Read a *built* registry item (with inlined file content) from the emitted
 * JSON under public/r. This is how per-component pages show the real source at
 * build time — the exact bytes a consumer would receive. The emit step
 * (`prebuild`) always runs before `next build`, so the file is present.
 */
export function getBuiltRegistryItem(name: string): BuiltRegistryItem | null {
  try {
    const file = join(process.cwd(), "public", "r", `${name}.json`);
    const raw = JSON.parse(readFileSync(file, "utf8"));
    return builtRegistryItemSchema.parse(raw);
  } catch {
    return null;
  }
}

/** The primary source file's content for a component (first file). */
export function getPrimarySource(name: string): { path: string; content: string } | null {
  const item = getBuiltRegistryItem(name);
  const file = item?.files[0];
  if (!file) return null;
  return { path: file.path, content: file.content };
}
