import { REGISTRY_ITEM_SCHEMA_URL, type RegistryItem, type RegistryItemFile } from "@evaui/schema";

/** A single documented prop, rendered into the per-component API table. */
export interface PropDef {
  name: string;
  type: string;
  default?: string;
  required?: boolean;
  description: string;
}

/**
 * A usage example. `name` maps to a demo component registered in the docs/app
 * demo index; `code` is the snippet shown beneath the live preview.
 */
export interface ExampleDef {
  name: string;
  title: string;
  description?: string;
  code: string;
}

/**
 * What an entry is, and therefore where the site lists it:
 *
 * - `component`: a building block, documented at `/components/<name>`.
 * - `block`: a page section assembled from components, at `/blocks`.
 * - `template`: a whole page, usually several files, at `/templates/<name>`.
 */
export type EntryKind = "component" | "block" | "template";

/**
 * A registry entry = the shadcn-spec `item` (the only thing emitted to JSON)
 * plus evaui docs metadata (never emitted). One manifest drives the build
 * pipeline, the component gallery, and the per-component pages.
 */
export interface RegistryEntry {
  item: RegistryItem;
  category: string;
  /** Defaults to `component`. */
  kind?: EntryKind;
  featured?: boolean;
  hidden?: boolean;
  /** Recently added: the catalog navigation marks it as new. */
  isNew?: boolean;
  /**
   * How the docs frame the live previews. `flush` drops the stage's padding
   * and texture so the demo fills it edge to edge (backgrounds, for example).
   */
  stage?: "flush";
  props?: PropDef[];
  examples?: ExampleDef[];
}

/** npm packages every component that renders a HugeIcons glyph depends on. */
export const HUGEICONS_DEPS = ["@hugeicons/react", "@hugeicons/core-free-icons"];

export const withSchema = (item: Omit<RegistryItem, "$schema">): RegistryItem => ({
  $schema: REGISTRY_ITEM_SCHEMA_URL,
  ...item,
});

type ItemFields = Omit<RegistryItem, "$schema" | "type" | "files">;

/**
 * Shorthand for the common case: a `registry:ui` item whose single source file
 * lives at `ui/<name>.tsx`. Pass `files` to override (multi-file items).
 */
export const uiItem = (item: ItemFields & Pick<Partial<RegistryItem>, "files">): RegistryItem =>
  withSchema({
    type: "registry:ui",
    files: [{ path: `ui/${item.name}.tsx`, type: "registry:ui" }],
    ...item,
  });

/**
 * A block: one page section in a single file at `blocks/<name>.tsx`, which
 * default-exports the section. Installs to `components/<name>.tsx`.
 */
export const blockItem = (item: ItemFields): RegistryItem =>
  withSchema({
    type: "registry:block",
    files: [{ path: `blocks/${item.name}.tsx`, type: "registry:component" }],
    ...item,
  });

/**
 * A template: a whole page under `templates/<name>/`.
 *
 * `page.tsx` is a thin route file that installs to `app/<route>/page.tsx` (the
 * CLI maps that to the right place for the Pages Router, React Router and
 * Laravel). Everything else is a `part`, installed together in
 * `components/<name>/` so a template never collides with existing files. Parts
 * import one another as `@/components/<name>/<part>`.
 */
export const templateItem = ({
  route,
  parts,
  ...item
}: ItemFields & { route: string; parts: string[] }): RegistryItem => {
  const page: RegistryItemFile = {
    path: `templates/${item.name}/page.tsx`,
    type: "registry:page",
    target: `app/${route}/page.tsx`,
  };
  return withSchema({
    type: "registry:block",
    files: [
      page,
      ...parts.map(
        (part): RegistryItemFile => ({
          path: `templates/${item.name}/${part}.tsx`,
          type: "registry:component",
          target: `@components/${item.name}/${part}.tsx`,
        })
      ),
    ],
    ...item,
  });
};
