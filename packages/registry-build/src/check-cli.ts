#!/usr/bin/env bun
/**
 * `bun run check` — deep consistency checks for the registry (see ./check.ts).
 *
 *   bun src/check-cli.ts                       # the whole registry
 *   bun src/check-cli.ts --manifest core       # every entry in manifest/core.ts
 *   bun src/check-cli.ts --manifest core dialog popover
 *
 * `--manifest` checks one manifest module in isolation, whether or not it is
 * wired into the registry yet, which is how a new batch of components gets
 * verified before it lands.
 */
import { dirname, join, relative } from "node:path";
import { pathToFileURL } from "node:url";

import { type RegistryEntry, registry } from "@evaui/registry/registry";
import { builtRegistryItemSchema } from "@evaui/schema";

import { checkEntries, formatReport } from "./check";
import { resolveSourceDir } from "./lib";

/** Components whose demos live in the apps rather than in the shared demo modules. */
const APP_LEVEL_DEMOS = new Set([
  "button",
  "shimmer-button",
  "navbar",
  "sidebar",
  "sidebar-v2",
  "marquee",
]);

const sourceDir = resolveSourceDir();
const registryRoot = dirname(sourceDir);

// Bun resolves the `@/…` import aliases from the tsconfig of the working
// directory, and the demo modules rely on the registry package's aliases.
// Re-run from there when started anywhere else.
if (relative(process.cwd(), registryRoot) !== "" && !process.env.EVAUI_CHECK_CHILD) {
  const child = Bun.spawnSync([process.execPath, import.meta.path, ...process.argv.slice(2)], {
    cwd: registryRoot,
    env: { ...process.env, EVAUI_CHECK_CHILD: "1" },
    stdout: "inherit",
    stderr: "inherit",
  });
  process.exit(child.exitCode ?? 1);
}

function add(report: Map<string, string[]>, name: string, issue: string) {
  report.set(name, [...(report.get(name) ?? []), issue]);
}

async function loadManifest(file: string): Promise<RegistryEntry[]> {
  const modulePath = join(sourceDir, "manifest", `${file}.ts`);
  const exported = (await import(pathToFileURL(modulePath).href)) as Record<string, unknown>;
  return Object.values(exported)
    .filter((value): value is RegistryEntry[] => Array.isArray(value))
    .flat();
}

const args = process.argv.slice(2);
const manifestFlag = args.indexOf("--manifest");
const manifestFile = manifestFlag === -1 ? undefined : args[manifestFlag + 1];
const only = manifestFlag === -1 ? args : args.slice(manifestFlag + 2);

if (manifestFlag !== -1 && !manifestFile) {
  console.error("usage: bun src/check-cli.ts [--manifest <file>] [component…]");
  process.exit(1);
}

const pool = manifestFile ? await loadManifest(manifestFile) : registry;
const batch = pool.filter((entry) => only.length === 0 || only.includes(entry.item.name));

if (batch.length === 0) {
  console.error("✗ no matching registry entries");
  process.exit(1);
}

// A manifest module may not be wired into the registry yet: resolve registry
// dependencies against the union of both.
const batchNames = new Set(pool.map((entry) => entry.item.name));
const universe = [...registry.filter((entry) => !batchNames.has(entry.item.name)), ...pool];

const report = await checkEntries(batch, {
  sourceDir,
  universe,
  appLevelDemos: APP_LEVEL_DEMOS,
  render: true,
});

// The shape the build emits must also satisfy the shadcn schema.
for (const entry of batch) {
  const files = (entry.item.files ?? []).map((file) => ({ ...file, content: "x", target: "" }));
  const parsed = builtRegistryItemSchema.safeParse({ ...entry.item, files });
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      add(report, entry.item.name, `schema: ${issue.path.join(".") || "(root)"}: ${issue.message}`);
    }
  }
}

// Whole-registry run: names must be unique, and the lazy demo index must
// cover exactly the components whose demos are shared.
if (!manifestFile && only.length === 0) {
  const seen = new Set<string>();
  for (const entry of registry) {
    if (seen.has(entry.item.name)) add(report, entry.item.name, "duplicate registry item name");
    seen.add(entry.item.name);
  }

  const indexUrl = pathToFileURL(join(sourceDir, "demos", "index.ts")).href;
  const { demoLoaders } = (await import(indexUrl)) as { demoLoaders: Record<string, unknown> };
  const shared = registry.filter((entry) => !entry.hidden && !APP_LEVEL_DEMOS.has(entry.item.name));
  for (const entry of shared) {
    if (!(entry.item.name in demoLoaders)) {
      add(report, entry.item.name, "has no loader in demos/index.ts");
    }
  }
  const sharedNames = new Set(shared.map((entry) => entry.item.name));
  for (const name of Object.keys(demoLoaders)) {
    if (!sharedNames.has(name))
      add(report, name, "demos/index.ts has a loader for an unknown item");
  }
}

if (report.size > 0) {
  console.error(`\n✗ ${report.size} of ${batch.length} entries have issues\n`);
  console.error(formatReport(report));
  process.exit(1);
}

console.log(
  `✓ ${batch.length} entries clean (${batch.map((entry) => entry.item.name).join(", ")})`
);
