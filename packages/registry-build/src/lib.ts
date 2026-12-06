import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { getRegistryItems, registry } from "@evaui/registry/registry";
import {
  type BuiltRegistryItem,
  REGISTRY_SCHEMA_URL,
  type Registry,
  builtRegistryItemSchema,
  parseRegistry,
  registrySchema,
} from "@evaui/schema";
import { ZodError } from "zod";

import { stripComments } from "./strip-comments";

export interface BuildResult {
  sourceDir: string;
  outDir: string;
  registry: Registry;
  builtItems: BuiltRegistryItem[];
}

export function resolveSourceDir(): string {
  const manifestUrl = import.meta.resolve("@evaui/registry/registry");
  return dirname(fileURLToPath(manifestUrl));
}

export function resolveOutDir(): string {
  const here = dirname(fileURLToPath(import.meta.url));
  return resolve(here, "../../../apps/web/public/r");
}

function formatZodError(name: string, error: ZodError): string {
  const lines = error.issues.map((i) => `    • ${i.path.join(".") || "(root)"}: ${i.message}`);
  return `Schema violation in "${name}":\n${lines.join("\n")}`;
}

export function buildRegistry(options?: {
  sourceDir?: string;
  outDir?: string;
  homepage?: string;
}): BuildResult {
  const sourceDir = options?.sourceDir ?? resolveSourceDir();
  const outDir = options?.outDir ?? resolveOutDir();
  const homepage = options?.homepage ?? process.env.NEXT_PUBLIC_SITE_URL ?? "https://evaui.dev";

  const builtItems: BuiltRegistryItem[] = [];

  for (const item of getRegistryItems()) {
    const files = (item.files ?? []).map((file) => {
      const absolute = join(sourceDir, file.path);
      if (!existsSync(absolute)) {
        throw new Error(
          `Registry item "${item.name}" references a missing source file: ${file.path}\n  (looked in ${sourceDir})`
        );
      }
      // Ship comment-free source — end users copy this verbatim.
      const content = stripComments(readFileSync(absolute, "utf8"));
      return { ...file, content, target: file.target ?? "" };
    });

    const candidate = { ...item, files };

    try {
      builtItems.push(builtRegistryItemSchema.parse(candidate));
    } catch (error) {
      if (error instanceof ZodError) {
        throw new Error(formatZodError(item.name, error));
      }
      throw error;
    }
  }

  // The served index. Uses the *source* items (files without inlined content),
  // exactly as shadcn's registry.json is authored.
  const registryDoc: Registry = parseRegistry({
    $schema: REGISTRY_SCHEMA_URL,
    name: "evaui",
    homepage,
    items: registry.map((e) => e.item),
  });

  // Re-validate the root document explicitly (defensive; parseRegistry already did).
  registrySchema.parse(registryDoc);

  return { sourceDir, outDir, registry: registryDoc, builtItems };
}
