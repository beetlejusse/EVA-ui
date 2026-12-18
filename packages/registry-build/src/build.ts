#!/usr/bin/env bun
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { buildRegistry } from "./lib";
import { STYLES_FILE, writeStyles } from "./styles";

function main() {
  const started = performance.now();
  const outOverride = process.env.EVAUI_REGISTRY_OUT
    ? resolve(process.cwd(), process.env.EVAUI_REGISTRY_OUT)
    : undefined;
  const { outDir, registry, builtItems, sourceDir } = buildRegistry({ outDir: outOverride });

  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });

  writeFileSync(join(outDir, "registry.json"), `${JSON.stringify(registry, null, 2)}\n`, "utf8");

  for (const item of builtItems) {
    writeFileSync(join(outDir, `${item.name}.json`), `${JSON.stringify(item, null, 2)}\n`, "utf8");
  }

  // The same CSS a consumer gets on install, for our own apps to import.
  const stylesChanged = writeStyles(sourceDir, registry.items ?? []);

  const ms = (performance.now() - started).toFixed(0);
  console.log(`✓ registry built in ${ms}ms`);
  console.log(`  source: ${sourceDir}`);
  console.log(`  output: ${outDir}`);
  console.log(`  styles: ${STYLES_FILE} ${stylesChanged ? "updated" : "unchanged"}`);
  console.log(`  items:  registry.json + ${builtItems.map((i) => `${i.name}.json`).join(", ")}`);
}

try {
  main();
} catch (error) {
  console.error("\n✗ registry build failed\n");
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
