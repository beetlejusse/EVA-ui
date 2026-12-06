import { z } from "zod";

/** Canonical `$schema` URLs published by shadcn. */
export const REGISTRY_SCHEMA_URL = "https://ui.shadcn.com/schema/registry.json";
export const REGISTRY_ITEM_SCHEMA_URL = "https://ui.shadcn.com/schema/registry-item.json";

export const registryItemTypeSchema = z.enum([
  "registry:base",
  "registry:block",
  "registry:component",
  "registry:font",
  "registry:lib",
  "registry:hook",
  "registry:ui",
  "registry:page",
  "registry:file",
  "registry:style",
  "registry:theme",
  "registry:item",
]);
export type RegistryItemType = z.infer<typeof registryItemTypeSchema>;

export const registryItemFileSchema = z
  .object({
    path: z.string().min(1, "file.path is required"),
    type: registryItemTypeSchema,
    target: z.string().optional(),
    content: z.string().optional(),
  })
  .strict()
  .refine((f) => !(f.type === "registry:page" || f.type === "registry:file") || !!f.target, {
    message: "`target` is required for registry:page and registry:file items",
    path: ["target"],
  });
export type RegistryItemFile = z.infer<typeof registryItemFileSchema>;

export const builtRegistryItemFileSchema = registryItemFileSchema.innerType().extend({
  content: z.string().min(1, "built file.content must be inlined"),
});
export type BuiltRegistryItemFile = z.infer<typeof builtRegistryItemFileSchema>;

export const cssVarsSchema = z
  .object({
    theme: z.record(z.string(), z.string()).optional(),
    light: z.record(z.string(), z.string()).optional(),
    dark: z.record(z.string(), z.string()).optional(),
  })
  .strict();
export type CssVars = z.infer<typeof cssVarsSchema>;

const cssDeclarations = z.record(z.string(), z.union([z.string(), z.number()]));
export const cssSchema = z.record(
  z.string(),
  z.union([z.string(), cssDeclarations, z.record(z.string(), cssDeclarations)])
);
export type Css = z.infer<typeof cssSchema>;

const baseItemShape = {
  $schema: z.string().url().optional(),
  name: z
    .string()
    .min(1)
    .regex(/^[a-z0-9]+(?:[-/][a-z0-9]+)*$/, "name must be kebab-case (namespaces allowed)"),
  type: registryItemTypeSchema,
  title: z.string().optional(),
  description: z.string().optional(),
  author: z.string().optional(),
  dependencies: z.array(z.string()).optional(),
  devDependencies: z.array(z.string()).optional(),
  registryDependencies: z.array(z.string()).optional(),
  tailwind: z.record(z.string(), z.unknown()).optional(),
  cssVars: cssVarsSchema.optional(),
  css: cssSchema.optional(),
  envVars: z.record(z.string(), z.string()).optional(),
  meta: z.record(z.string(), z.unknown()).optional(),
  docs: z.string().optional(),
  categories: z.array(z.string()).optional(),
};

export const registryItemSchema = z
  .object({
    ...baseItemShape,
    files: z.array(registryItemFileSchema).optional(),
  })
  .strict();
export type RegistryItem = z.infer<typeof registryItemSchema>;

export const builtRegistryItemSchema = z
  .object({
    ...baseItemShape,
    files: z
      .array(builtRegistryItemFileSchema)
      .min(1, "a served item must include at least one file"),
  })
  .strict();
export type BuiltRegistryItem = z.infer<typeof builtRegistryItemSchema>;

export const registrySchema = z
  .object({
    $schema: z.string().url().optional(),
    name: z.string().min(1),
    homepage: z.string().url(),
    items: z.array(registryItemSchema).optional(),
    include: z.array(z.string()).optional(),
  })
  .strict()
  .refine((r) => (r.items?.length ?? 0) > 0 || (r.include?.length ?? 0) > 0, {
    message: "registry.json must define at least one of `items` or `include`",
  });
export type Registry = z.infer<typeof registrySchema>;

export function parseRegistryItem(input: unknown): RegistryItem {
  return registryItemSchema.parse(input);
}
export function parseBuiltRegistryItem(input: unknown): BuiltRegistryItem {
  return builtRegistryItemSchema.parse(input);
}
export function parseRegistry(input: unknown): Registry {
  return registrySchema.parse(input);
}
