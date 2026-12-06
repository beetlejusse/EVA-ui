import { describe, expect, it } from "bun:test";
import { join } from "node:path";

import { registry } from "@evaui/registry/registry";
import ts from "typescript";

import { buildRegistry } from "./lib";

describe("buildRegistry", () => {
  const result = buildRegistry();

  it("builds every manifest item with inlined content", () => {
    const names = result.builtItems.map((i) => i.name);
    expect(names).toContain("utils");
    expect(names).toContain("button");
    expect(names).toContain("shimmer-button");
    for (const item of result.builtItems) {
      for (const file of item.files) {
        expect(file.content.length).toBeGreaterThan(0);
      }
    }
  });

  it("emits a valid registry index with a homepage", () => {
    expect(result.registry.name).toBe("evaui");
    expect(result.registry.homepage).toMatch(/^https?:\/\//);

    // The index lists every manifest item, once, in manifest order.
    const indexed = result.registry.items?.map((item) => item.name) ?? [];
    expect(indexed).toEqual(registry.map((entry) => entry.item.name));
    expect(new Set(indexed).size).toBe(indexed.length);
    expect(result.builtItems.map((item) => item.name)).toEqual(indexed);
  });

  it("preserves the namespaced registryDependencies chain (proves resolution)", () => {
    const shimmer = result.builtItems.find((i) => i.name === "shimmer-button");
    const button = result.builtItems.find((i) => i.name === "button");
    expect(shimmer?.registryDependencies).toEqual(["@evaui/button"]);
    expect(button?.registryDependencies).toEqual(["@evaui/utils"]);
  });

  it("inlines the shimmer button's cssVars and css", () => {
    const shimmer = result.builtItems.find((i) => i.name === "shimmer-button");
    expect(shimmer?.cssVars?.theme?.["shimmer-color"]).toBeDefined();
    expect(shimmer?.css?.["@keyframes shimmer-sweep"]).toBeDefined();
  });

  it("ships the keyframes the marquee's animation classes reference", () => {
    const marquee = result.builtItems.find((i) => i.name === "marquee");
    const source = marquee?.files[0]?.content ?? "";
    for (const name of ["marquee", "marquee-vertical"]) {
      expect(marquee?.css?.[`@keyframes ${name}`]).toBeDefined();
      expect(source).toContain(`animate-[${name}_`);
    }
  });

  it("ships source that is still valid TSX after comment stripping", () => {
    // The comment stripper is a small lexer, not a parser. If it ever mangles
    // a file, consumers would receive broken code: catch that here.
    const broken: string[] = [];
    for (const item of result.builtItems) {
      for (const file of item.files) {
        const { diagnostics = [] } = ts.transpileModule(file.content, {
          fileName: file.path,
          reportDiagnostics: true,
          compilerOptions: { jsx: ts.JsxEmit.Preserve, target: ts.ScriptTarget.ESNext },
        });
        for (const diagnostic of diagnostics) {
          const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, " ");
          broken.push(`${item.name} (${file.path}): ${message}`);
        }
      }
    }
    expect(broken).toEqual([]);
  });

  it("every custom animation a component references ships with its keyframes", () => {
    // `animate-[name_…]` only works if the consumer's CSS defines `name`; the
    // item's `css` field is how those keyframes reach their project.
    // Tailwind and tw-animate-css (part of every shadcn setup) provide these.
    const provided = new Set([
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
    const missing: string[] = [];
    for (const item of result.builtItems) {
      const source = item.files.map((file) => file.content).join("\n");
      for (const match of source.matchAll(/animate-\[([a-zA-Z][\w-]*)_/g)) {
        const name = match[1];
        if (!name || provided.has(name)) continue;
        if (!item.css?.[`@keyframes ${name}`]) missing.push(`${item.name}: @keyframes ${name}`);
      }
    }
    expect(missing).toEqual([]);
  });
});

describe("registry consistency", () => {
  it("passes the deep checks: dependencies match imports, demos exist and server-render", () => {
    // Runs as a subprocess so the demo modules resolve their `@/…` aliases
    // against the registry package (see check-cli.ts).
    const run = Bun.spawnSync([process.execPath, join(import.meta.dir, "check-cli.ts")], {
      stdout: "pipe",
      stderr: "pipe",
    });
    const output = `${run.stdout.toString()}${run.stderr.toString()}`.trim();
    expect({ exitCode: run.exitCode, output: run.exitCode === 0 ? "" : output }).toEqual({
      exitCode: 0,
      output: "",
    });
  }, 180_000);
});
