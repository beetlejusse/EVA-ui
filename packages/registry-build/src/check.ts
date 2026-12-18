import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import type { RegistryEntry } from "@evaui/registry/registry";
import { type ComponentType, createElement } from "react";
import { renderToString } from "react-dom/server";
import ts from "typescript";

import { stripComments } from "./strip-comments";

/**
 * Deep consistency checks for registry entries: the things the schema cannot
 * see. For every entry this verifies that
 *
 *  1. each source file exists and is still valid TSX after comment stripping
 *     (the exact bytes a consumer receives),
 *  2. the manifest's `dependencies` / `registryDependencies` match what the
 *     source actually imports, so an install never misses a package,
 *  3. every custom animation it uses survives an install (see
 *     `checkAnimations`),
 *  4. the shared demo module has the hero demo and one demo per example, and
 *  5. every demo, block, and template server-renders without throwing or
 *     logging a React error.
 */

export interface CheckOptions {
  /** Absolute path of `packages/registry/src`. */
  sourceDir: string;
  /** Every known entry, used to resolve transitive registry dependencies. */
  universe: RegistryEntry[];
  /** Components whose demos live in the apps instead of the shared demo modules. */
  appLevelDemos?: ReadonlySet<string>;
  /** Server-render the demos (slower; needs a React runtime). */
  render?: boolean;
}

type DemoMap = Record<string, ComponentType>;

/** Imports that are provided by the consumer's project, never by the manifest. */
const PEER_PACKAGES = new Set(["react", "react-dom"]);

const NAMESPACE = "@evaui/";

/** `@scope/name/sub/path` → `@scope/name`; `name/sub` → `name`. */
function packageName(specifier: string): string {
  const parts = specifier.split("/");
  return specifier.startsWith("@") ? parts.slice(0, 2).join("/") : (parts[0] ?? specifier);
}

/** Every module specifier a source file imports or re-exports from. */
function importSpecifiers(fileName: string, content: string): string[] {
  const source = ts.createSourceFile(fileName, content, ts.ScriptTarget.ESNext, false);
  const specifiers: string[] = [];
  for (const statement of source.statements) {
    if (
      (ts.isImportDeclaration(statement) || ts.isExportDeclaration(statement)) &&
      statement.moduleSpecifier &&
      ts.isStringLiteral(statement.moduleSpecifier)
    ) {
      specifiers.push(statement.moduleSpecifier.text);
    }
  }
  return specifiers;
}

/** Syntax errors in a (comment-stripped) TSX source, formatted for humans. */
function syntaxErrors(fileName: string, content: string): string[] {
  const { diagnostics = [] } = ts.transpileModule(content, {
    fileName,
    reportDiagnostics: true,
    compilerOptions: {
      jsx: ts.JsxEmit.Preserve,
      target: ts.ScriptTarget.ESNext,
      module: ts.ModuleKind.ESNext,
    },
  });
  return diagnostics.map((diagnostic) => {
    const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, " ");
    if (diagnostic.file && diagnostic.start !== undefined) {
      const { line } = diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start);
      return `line ${line + 1}: ${message}`;
    }
    return message;
  });
}

/** Registry items reachable from `name` through `registryDependencies`. */
function transitiveRegistryDeps(name: string, universe: RegistryEntry[]): Set<string> {
  const byName = new Map(universe.map((entry) => [entry.item.name, entry]));
  const seen = new Set<string>();
  const queue = [name];
  while (queue.length > 0) {
    const current = queue.pop();
    if (current === undefined) break;
    for (const dep of byName.get(current)?.item.registryDependencies ?? []) {
      const depName = dep.startsWith(NAMESPACE) ? dep.slice(NAMESPACE.length) : dep;
      if (!seen.has(depName)) {
        seen.add(depName);
        queue.push(depName);
      }
    }
  }
  return seen;
}

function checkSources(entry: RegistryEntry, options: CheckOptions): string[] {
  const { item } = entry;
  const issues: string[] = [];
  const npmImports = new Set<string>();
  const registryImports = new Set<string>();
  const own = ownModules(entry);
  const items = new Set(options.universe.map((e) => e.item.name));

  for (const file of item.files ?? []) {
    const absolute = join(options.sourceDir, file.path);
    if (!existsSync(absolute)) {
      issues.push(`missing source file ${file.path}`);
      continue;
    }
    const raw = readFileSync(absolute, "utf8");
    const stripped = stripComments(raw);

    for (const error of syntaxErrors(file.path, stripped)) {
      issues.push(`${file.path} does not parse after comment stripping (${error})`);
    }
    if (/^\s*["']use client["']/.test(raw) && !/^["']use client["']/.test(stripped)) {
      issues.push(`${file.path} lost its "use client" directive during comment stripping`);
    }

    for (const specifier of importSpecifiers(file.path, raw)) {
      if (specifier === "@/lib/utils") registryImports.add("utils");
      else if (specifier.startsWith("@/components/ui/")) {
        registryImports.add(specifier.slice("@/components/ui/".length));
      } else if (own.has(specifier)) {
        // Another file of the same template: installed together.
      } else if (
        specifier.startsWith("@/components/") &&
        items.has(specifier.slice("@/components/".length))
      ) {
        // A block: installs to components/<name>.tsx.
        registryImports.add(specifier.slice("@/components/".length));
      } else if (specifier.startsWith("@/") || specifier.startsWith(".")) {
        issues.push(
          `${file.path} imports "${specifier}", which a consumer's project will not have`
        );
      } else if (!PEER_PACKAGES.has(packageName(specifier))) {
        npmImports.add(packageName(specifier));
      }
    }
  }

  const declared = new Set(item.dependencies ?? []);
  for (const pkg of npmImports) {
    if (!declared.has(pkg)) issues.push(`imports "${pkg}" but does not list it in dependencies`);
  }
  for (const pkg of declared) {
    if (!npmImports.has(pkg)) issues.push(`lists "${pkg}" in dependencies but never imports it`);
  }

  const known = new Set(options.universe.map((e) => e.item.name));
  const direct = new Set(
    (item.registryDependencies ?? []).map((dep) =>
      dep.startsWith(NAMESPACE) ? dep.slice(NAMESPACE.length) : dep
    )
  );
  const reachable = transitiveRegistryDeps(item.name, options.universe);
  for (const dep of item.registryDependencies ?? []) {
    if (!dep.startsWith(NAMESPACE)) {
      issues.push(`registryDependencies entry "${dep}" must use the ${NAMESPACE} namespace`);
    } else if (!known.has(dep.slice(NAMESPACE.length))) {
      issues.push(`registryDependencies entry "${dep}" is not a registry item`);
    }
  }
  for (const name of registryImports) {
    if (name === item.name) continue;
    if (!reachable.has(name)) {
      issues.push(`imports @evaui/${name} but does not depend on it (registryDependencies)`);
    }
  }
  for (const name of direct) {
    if (!registryImports.has(name)) {
      issues.push(`lists @evaui/${name} in registryDependencies but never imports it`);
    }
  }

  return issues;
}

/**
 * Import specifiers that resolve to one of the item's own files after an
 * install: a template's parts land in `components/<template>/`.
 */
function ownModules(entry: RegistryEntry): Set<string> {
  const modules = new Set<string>();
  for (const file of entry.item.files ?? []) {
    const part = file.target?.match(/^@components\/(.+)\.tsx?$/)?.[1];
    if (part) modules.add(`@/components/${part}`);
  }
  return modules;
}

/** Keyframes every shadcn project already has (Tailwind and tw-animate-css). */
const PROVIDED_KEYFRAMES = new Set([
  "spin",
  "ping",
  "pulse",
  "bounce",
  "enter",
  "exit",
  "accordion-down",
  "accordion-up",
  "collapsible-down",
  "collapsible-up",
  "caret-blink",
]);

function declaredKeyframes(entry: RegistryEntry | undefined): string[] {
  return Object.keys(entry?.item.css ?? {})
    .filter((key) => key.startsWith("@keyframes "))
    .map((key) => key.slice("@keyframes ".length).trim());
}

/**
 * Custom animations must survive an install.
 *
 * The shadcn CLI writes an item's `@keyframes` inside `@theme inline`, and
 * Tailwind drops keyframes there unless an `animate-[name_…]` class refers to
 * them. An animation set through an inline style or `[animation-name:…]` would
 * work on our site and silently do nothing in a consumer's project.
 */
function checkAnimations(entry: RegistryEntry, options: CheckOptions): string[] {
  const issues: string[] = [];
  const used = new Set<string>();

  for (const file of entry.item.files ?? []) {
    const absolute = join(options.sourceDir, file.path);
    if (!existsSync(absolute)) continue;
    const source = stripComments(readFileSync(absolute, "utf8"));
    for (const match of source.matchAll(/animate-\[([a-zA-Z][a-zA-Z0-9-]*)_/g)) {
      if (match[1]) used.add(match[1]);
    }
    if (/\banimation(Name)?:\s*["'`]/.test(source) || /\[animation-name:/.test(source)) {
      issues.push(
        `${file.path} sets an animation outside an animate-[…] class, so its keyframes would be dropped on install`
      );
    }
  }

  const byName = new Map(options.universe.map((e) => [e.item.name, e]));
  const own = declaredKeyframes(entry);
  const available = new Set([...PROVIDED_KEYFRAMES, ...own]);
  for (const dep of transitiveRegistryDeps(entry.item.name, options.universe)) {
    for (const name of declaredKeyframes(byName.get(dep))) available.add(name);
  }

  for (const name of used) {
    if (!available.has(name)) issues.push(`uses @keyframes ${name} but the item does not ship it`);
  }
  if (!options.appLevelDemos?.has(entry.item.name)) {
    for (const name of own) {
      if (!used.has(name)) {
        issues.push(`ships @keyframes ${name} but no animate-[${name}_…] class uses it`);
      }
    }
  }
  return issues;
}

async function loadDemos(name: string, sourceDir: string): Promise<DemoMap | string> {
  const file = join(sourceDir, "demos", `${name}.tsx`);
  if (!existsSync(file)) return `missing demo module demos/${name}.tsx`;
  try {
    const mod = (await import(pathToFileURL(file).href)) as { default?: DemoMap };
    if (!mod.default || typeof mod.default !== "object") {
      return `demos/${name}.tsx must default-export a DemoMap`;
    }
    return mod.default;
  } catch (error) {
    return `demos/${name}.tsx failed to load: ${error instanceof Error ? error.message : error}`;
  }
}

/** Render a demo to HTML, returning anything React threw or logged as an error. */
function renderIssues(demoName: string, Demo: ComponentType): string[] {
  const issues: string[] = [];
  const originalError = console.error;
  console.error = (...args: unknown[]) => {
    issues.push(`demo "${demoName}" logged: ${args.map(String).join(" ").slice(0, 400)}`);
  };
  try {
    const html = renderToString(createElement(Demo));
    if (!html.trim()) issues.push(`demo "${demoName}" rendered nothing`);
  } catch (error) {
    issues.push(`demo "${demoName}" threw: ${error instanceof Error ? error.message : error}`);
  } finally {
    console.error = originalError;
  }
  return issues;
}

async function checkDemos(entry: RegistryEntry, options: CheckOptions): Promise<string[]> {
  const { name } = entry.item;
  const demos = await loadDemos(name, options.sourceDir);
  if (typeof demos === "string") return [demos];

  const issues: string[] = [];
  const expected = new Set([name, ...(entry.examples ?? []).map((example) => example.name)]);

  for (const demoName of expected) {
    if (typeof demos[demoName] !== "function" && typeof demos[demoName] !== "object") {
      issues.push(`no demo named "${demoName}" in demos/${name}.tsx`);
    }
  }
  for (const demoName of Object.keys(demos)) {
    if (!expected.has(demoName)) {
      issues.push(`demo "${demoName}" has no matching example in the manifest`);
    }
  }
  if (options.render) {
    for (const [demoName, Demo] of Object.entries(demos)) {
      issues.push(...renderIssues(demoName, Demo));
    }
  }
  return issues;
}

/** Blocks and templates: the section or page itself must server-render. */
async function checkPage(entry: RegistryEntry, options: CheckOptions): Promise<string[]> {
  const issues: string[] = [];
  const { item } = entry;
  if (!item.title) issues.push("missing title");
  if (!item.description) issues.push("missing description");

  const main = item.files?.[0];
  if (!main) return [...issues, "has no files"];
  if (entry.kind === "template" && main.type !== "registry:page") {
    issues.push("the first file of a template must be its page");
  }
  const file = join(options.sourceDir, main.path);
  if (!existsSync(file)) return issues;

  try {
    const mod = (await import(pathToFileURL(file).href)) as { default?: ComponentType };
    if (typeof mod.default !== "function")
      issues.push(`${main.path} must default-export a component`);
    else if (options.render) issues.push(...renderIssues(item.name, mod.default));
  } catch (error) {
    issues.push(`${main.path} failed to load: ${error instanceof Error ? error.message : error}`);
  }
  return issues;
}

/** Docs metadata every public component page relies on. */
function checkDocs(entry: RegistryEntry): string[] {
  const issues: string[] = [];
  const { item } = entry;
  if (!item.title) issues.push("missing title");
  if (!item.description) issues.push("missing description");
  if (!entry.props?.length) issues.push("documents no props");
  if (!entry.examples?.length) issues.push("has no examples");

  const seen = new Set<string>();
  for (const example of entry.examples ?? []) {
    if (seen.has(example.name)) issues.push(`duplicate example name "${example.name}"`);
    seen.add(example.name);
    if (example.name !== item.name && !example.name.startsWith(`${item.name}-`)) {
      issues.push(`example "${example.name}" must be named "${item.name}-<variant>"`);
    }
    if (!example.code.trim()) issues.push(`example "${example.name}" has no code`);
  }
  return issues;
}

/**
 * Run every check against `entries`. Resolves to a map of component name →
 * issues; a component with no issues is omitted, so an empty map means clean.
 */
export async function checkEntries(
  entries: RegistryEntry[],
  options: CheckOptions
): Promise<Map<string, string[]>> {
  const report = new Map<string, string[]>();

  for (const entry of entries) {
    const issues = [...checkSources(entry, options), ...checkAnimations(entry, options)];
    if (entry.kind === "block" || entry.kind === "template") {
      issues.push(...(await checkPage(entry, options)));
    } else if (!entry.hidden) {
      const appLevel = options.appLevelDemos?.has(entry.item.name) ?? false;
      if (!appLevel) {
        issues.push(...checkDocs(entry));
        issues.push(...(await checkDemos(entry, options)));
      }
    }
    if (issues.length > 0) report.set(entry.item.name, issues);
  }

  return report;
}

export function formatReport(report: Map<string, string[]>): string {
  return [...report.entries()]
    .map(([name, issues]) => `${name}\n${issues.map((issue) => `    • ${issue}`).join("\n")}`)
    .join("\n");
}
