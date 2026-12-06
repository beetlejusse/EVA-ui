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
 *  3. the shared demo module has the hero demo and one demo per example, and
 *  4. every demo server-renders without throwing or logging a React error.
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
    const issues = checkSources(entry, options);
    if (!entry.hidden) {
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
