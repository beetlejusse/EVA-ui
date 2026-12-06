#!/usr/bin/env bun
/**
 * `bun run validate` — the CI registry-validation gate.
 *
 * Rebuilds every item in memory and asserts it conforms to the shadcn schema,
 * without writing anything. Runs independently of the emit step so CI can fail
 * fast on a malformed manifest.
 */

import { buildRegistry } from "./lib";

try {
  const { builtItems, registry } = buildRegistry();
  for (const item of builtItems) {
    for (const file of item.files) {
      if (!file.content?.trim()) {
        throw new Error(`Item "${item.name}" emitted an empty file: ${file.path}`);
      }
    }
  }
  console.log(
    `✓ registry valid — ${registry.items?.length ?? 0} items conform to the shadcn schema (${builtItems
      .map((i) => i.name)
      .join(", ")})`
  );
} catch (error) {
  console.error("\n✗ registry validation failed\n");
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
