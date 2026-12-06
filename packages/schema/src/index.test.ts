import { describe, expect, it } from "bun:test";
import {
  REGISTRY_ITEM_SCHEMA_URL,
  REGISTRY_SCHEMA_URL,
  builtRegistryItemSchema,
  registryItemSchema,
  registrySchema,
} from "./index";

describe("registryItemSchema", () => {
  const valid = {
    $schema: REGISTRY_ITEM_SCHEMA_URL,
    name: "button",
    type: "registry:ui",
    title: "Button",
    description: "A button.",
    dependencies: ["class-variance-authority"],
    registryDependencies: ["@evaui/utils"],
    files: [{ path: "ui/button.tsx", type: "registry:ui", target: "" }],
  } as const;

  it("accepts a well-formed UI item", () => {
    expect(() => registryItemSchema.parse(valid)).not.toThrow();
  });

  it("rejects an unknown/typo'd top-level key (the silent-failure mode)", () => {
    expect(() => registryItemSchema.parse({ ...valid, registryDeps: [] })).toThrow();
  });

  it("rejects an invalid type", () => {
    expect(() => registryItemSchema.parse({ ...valid, type: "registry:widget" })).toThrow();
  });

  it("rejects a non-kebab-case name", () => {
    expect(() => registryItemSchema.parse({ ...valid, name: "MyButton" })).toThrow();
  });

  it("requires `target` for registry:page files", () => {
    expect(() =>
      registryItemSchema.parse({
        name: "dashboard",
        type: "registry:page",
        files: [{ path: "app/dashboard/page.tsx", type: "registry:page" }],
      })
    ).toThrow();
  });
});

describe("builtRegistryItemSchema", () => {
  it("requires inlined content on every served file", () => {
    expect(() =>
      builtRegistryItemSchema.parse({
        name: "button",
        type: "registry:ui",
        files: [{ path: "ui/button.tsx", type: "registry:ui", target: "" }],
      })
    ).toThrow();

    expect(() =>
      builtRegistryItemSchema.parse({
        name: "button",
        type: "registry:ui",
        files: [{ path: "ui/button.tsx", type: "registry:ui", target: "", content: "export {}" }],
      })
    ).not.toThrow();
  });
});

describe("registrySchema", () => {
  it("accepts a registry with items", () => {
    expect(() =>
      registrySchema.parse({
        $schema: REGISTRY_SCHEMA_URL,
        name: "evaui",
        homepage: "https://evaui.dev",
        items: [{ name: "button", type: "registry:ui" }],
      })
    ).not.toThrow();
  });

  it("rejects a registry with neither items nor include", () => {
    expect(() => registrySchema.parse({ name: "evaui", homepage: "https://evaui.dev" })).toThrow();
  });
});
